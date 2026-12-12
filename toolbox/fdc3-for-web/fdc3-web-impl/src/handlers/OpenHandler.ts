import { MessageHandler } from '../BasicFDC3Server.js';
import { AppRegistration, InstanceID, ServerContext, State } from '../ServerContext.js';
import { Directory, DirectoryApp } from '../directory/DirectoryInterface.js';
import { ContextElement } from '@finos/fdc3-context';
import {
  OpenError,
  ResolveError,
  AppIdentifier,
  AppMetadata,
  ImplementationMetadata,
  CloseError,
  InstanceMetadata,
} from '@finos/fdc3-standard';
import { BrowserTypes } from '@finos/fdc3-schema';
import { errorResponse, FullAppIdentifier, successResponse } from './support.js';
import {
  AgentResponseMessage,
  AppRequestMessage,
  GetInfoRequest,
  isAddContextListenerRequest,
  isFindInstancesRequest,
  isGetAppMetadataRequest,
  isGetInfoRequest,
  isOpenRequest,
  isCloseRequest,
  isUpdateInstanceMetadataRequest,
  isWebConnectionProtocol4ValidateAppIdentity,
} from '@finos/fdc3-schema/dist/generated/api/BrowserTypes.js';
import { DetachedSignature } from '@finos/fdc3-schema/generated/bridging/BridgingTypes.js';

type BroadcastEvent = BrowserTypes.BroadcastEvent;
type AddContextListenerRequest = BrowserTypes.AddContextListenerRequest;
type FindInstancesRequest = BrowserTypes.FindInstancesRequest;
type GetAppMetadataRequest = BrowserTypes.GetAppMetadataRequest;
type OpenRequest = BrowserTypes.OpenRequest;
type CloseRequest = BrowserTypes.CloseRequest;
type UpdateInstanceMetadataRequest = BrowserTypes.UpdateInstanceMetadataRequest;
type WebConnectionProtocol4ValidateAppIdentity = BrowserTypes.WebConnectionProtocol4ValidateAppIdentity;
type WebConnectionProtocol5ValidateAppIdentityFailedResponse =
  BrowserTypes.WebConnectionProtocol5ValidateAppIdentityFailedResponse;
type WebConnectionProtocol5ValidateAppIdentitySuccessResponse =
  BrowserTypes.WebConnectionProtocol5ValidateAppIdentitySuccessResponse;

enum AppState {
  Opening,
  DeliveringContext,
  Done,
}

class PendingApp {
  private readonly sc: ServerContext<AppRegistration>;
  private readonly msg: OpenRequest;
  readonly context: ContextElement | undefined;
  readonly source: FullAppIdentifier;
  readonly appProvidedMetadata: { traceId?: string; signature?: DetachedSignature; custom?: Record<string, unknown> };
  state: AppState = AppState.Opening;
  private openedApp: AppIdentifier | undefined = undefined;

  constructor(
    sc: ServerContext<AppRegistration>,
    msg: OpenRequest,
    context: ContextElement | undefined,
    source: FullAppIdentifier,
    timeoutMs: number,
    appProvidedMetadata?: { traceId?: string; signature?: DetachedSignature; custom?: Record<string, unknown> }
  ) {
    this.context = context;
    this.source = source;
    this.sc = sc;
    this.msg = msg;
    this.appProvidedMetadata = appProvidedMetadata ?? {};

    setTimeout(() => {
      if (this.state != AppState.Done) {
        this.onError();
      }
    }, timeoutMs);
  }

  private onSuccess() {
    this.sc.setAppState(this.openedApp!.instanceId!, State.Connected);
    successResponse(
      this.sc,
      this.msg,
      this.source,
      {
        appIdentifier: {
          appId: this.openedApp!.appId,
          instanceId: this.openedApp!.instanceId,
        },
      },
      'openResponse'
    );
  }

  private onError() {
    const error = this.state == AppState.Opening ? OpenError.ApiTimeout : OpenError.AppTimeout;
    this.state = AppState.Done;
    errorResponse(this.sc, this.msg, this.source, error, 'openResponse');
  }

  setOpened(openedApp: AppIdentifier) {
    this.openedApp = openedApp;
    if (this.context) {
      this.state = AppState.DeliveringContext;
    } else {
      this.setDone();
    }
  }

  setDone() {
    this.state = AppState.Done;
    this.onSuccess();
  }
}

export class OpenHandler implements MessageHandler {
  private readonly directory: Directory;
  readonly pending: Map<InstanceID, PendingApp> = new Map();
  readonly timeoutMs: number;

  constructor(d: Directory, timeoutMs: number) {
    this.directory = d;
    this.timeoutMs = timeoutMs;
  }

  cleanup(/*instanceId: InstanceID, sc: ServerContext<AppRegistration>*/): void {
    //don't cleanup pending if the opening app closes as we should still deliver context
  }

  shutdown(): void {}

  async accept(
    msg: AppRequestMessage | WebConnectionProtocol4ValidateAppIdentity,
    sc: ServerContext<AppRegistration>,
    uuid: InstanceID
  ): Promise<void> {
    if (isWebConnectionProtocol4ValidateAppIdentity(msg)) {
      return this.handleValidate(msg as WebConnectionProtocol4ValidateAppIdentity, sc, uuid);
    } else if (isAddContextListenerRequest(msg)) {
      //handle context listener adds for pending applications (i.e. opened but awaiting context listener addition to deliver context)
      //  additional handling is performed in BroadcastHandler
      return this.handleAddContextListener(msg as AddContextListenerRequest, sc, uuid);
    } else {
      const from = sc.getInstanceDetails(uuid);
      if (from != null) {
        try {
          if (isOpenRequest(msg)) {
            return this.open(msg, sc, from);
          } else if (isFindInstancesRequest(msg)) {
            return this.findInstances(msg, sc, from);
          } else if (isGetAppMetadataRequest(msg)) {
            return this.getAppMetadata(msg, sc, from);
          } else if (isGetInfoRequest(msg)) {
            return this.getInfo(msg, sc, from);
          } else if (isCloseRequest(msg)) {
            return this.close(msg, sc, from);
          } else if (isUpdateInstanceMetadataRequest(msg)) {
            return this.updateInstanceMetadata(msg, sc, from);
          }
        } catch (e) {
          const responseType = msg.type.replace(new RegExp('Request$'), 'Response') as AgentResponseMessage['type'];
          errorResponse(sc, msg, from, (e as Error).message ?? e, responseType);
        }
      } else {
        console.warn('Received message from unknown source, ignoring', msg, uuid);
      }
    }
  }

  /**
   * This deals with sending pending context to listeners of newly-opened apps.
   */
  handleAddContextListener(
    arg0: AddContextListenerRequest,
    sc: ServerContext<AppRegistration>,
    from: InstanceID
  ): void {
    const pendingOpen = this.pending.get(from);
    if (pendingOpen != null) {
      const contextType = arg0.payload.contextType;
      if (pendingOpen.context && pendingOpen.state == AppState.DeliveringContext) {
        if (contextType == pendingOpen.context.type || contextType == undefined) {
          // ok, we can deliver to this listener
          const message: BroadcastEvent = {
            meta: {
              eventUuid: sc.createUUID(),
              timestamp: new Date(),
            },
            type: 'broadcastEvent',
            payload: {
              channelId: null,
              context: pendingOpen.context,
              metadata: {
                source: {
                  appId: pendingOpen.source.appId,
                  instanceId: pendingOpen.source.instanceId,
                },
                timestamp: new Date(),
                traceId: pendingOpen.appProvidedMetadata.traceId ?? sc.createUUID(),
                ...(pendingOpen.appProvidedMetadata.signature !== undefined && {
                  signature: pendingOpen.appProvidedMetadata.signature,
                }),
                ...(pendingOpen.appProvidedMetadata.custom !== undefined && {
                  custom: pendingOpen.appProvidedMetadata.custom,
                }),
              },
            },
          };

          pendingOpen.setDone();
          this.pending.delete(from);
          sc.post(message, from);
        }
      }
    }
  }

  filterPublicDetails(appD: DirectoryApp, appID: AppIdentifier, instanceMetadata?: InstanceMetadata): AppMetadata {
    return {
      appId: appD.appId,
      version: appD.version,
      title: appD.title,
      tooltip: appD.tooltip,
      description: appD.description,
      icons: appD.icons,
      screenshots: appD.screenshots,
      instanceId: appID.instanceId,
      ...(instanceMetadata && { instanceMetadata }),
    };
  }

  getAppMetadata(arg0: GetAppMetadataRequest, sc: ServerContext<AppRegistration>, from: FullAppIdentifier): void {
    const appID = arg0.payload.app;
    const details = this.directory.retrieveAppsById(appID.appId);
    if (details.length > 0) {
      let instanceMetadata: InstanceMetadata | undefined;
      if (appID.instanceId) {
        const registration = sc.getInstanceDetails(appID.instanceId);
        instanceMetadata = registration?.instanceMetadata;
      }
      successResponse(
        sc,
        arg0,
        from,
        {
          appMetadata: this.filterPublicDetails(details[0], appID, instanceMetadata),
        },
        'getAppMetadataResponse'
      );
    } else {
      errorResponse(sc, arg0, from, ResolveError.TargetAppUnavailable, 'getAppMetadataResponse');
    }
  }

  async findInstances(
    arg0: FindInstancesRequest,
    sc: ServerContext<AppRegistration>,
    from: FullAppIdentifier
  ): Promise<void> {
    const appId = arg0.payload.app.appId;
    const openApps = await sc.getConnectedApps();
    const matching = openApps
      .filter(a => a.appId == appId)
      .map(a => {
        const instanceMetadata = sc.getInstanceDetails(a.instanceId)?.instanceMetadata;
        return {
          appId: a.appId,
          instanceId: a.instanceId,
          ...(instanceMetadata && { instanceMetadata }),
        };
      });
    successResponse(
      sc,
      arg0,
      from,
      {
        appIdentifiers: matching,
      },
      'findInstancesResponse'
    );
  }

  async open(arg0: OpenRequest, sc: ServerContext<AppRegistration>, from: FullAppIdentifier): Promise<void> {
    const toOpen = arg0.payload.app;
    const context = arg0.payload.context;

    try {
      const reqMeta = arg0.payload.metadata ?? {};
      const uuid = await sc.open(toOpen.appId, from);
      this.pending.set(
        uuid,
        new PendingApp(sc, arg0, context, from, this.timeoutMs, {
          traceId: reqMeta.traceId,
          signature: reqMeta.signature,
          custom: reqMeta.custom,
        })
      );
    } catch (e) {
      errorResponse(sc, arg0, from, (e as Error).message ?? e, 'openResponse');
    }
  }

  async getInfo(arg0: GetInfoRequest, sc: ServerContext<AppRegistration>, from: FullAppIdentifier): Promise<void> {
    const implMetadata: ImplementationMetadata = this.getImplementationMetadata(sc, {
      appId: from.appId,
      instanceId: from.instanceId,
    });
    successResponse(
      sc,
      arg0,
      from,
      {
        implementationMetadata: implMetadata,
      },
      'getInfoResponse'
    );
  }

  async close(arg0: CloseRequest, sc: ServerContext<AppRegistration>, from: FullAppIdentifier): Promise<void> {
    if (!(await sc.isAppConnected(from.instanceId))) {
      errorResponse(sc, arg0, from, CloseError.ErrorOnClose, 'closeResponse');
      return;
    }

    try {
      await sc.close(from.instanceId);
    } catch (e) {
      errorResponse(sc, arg0, from, (e as Error).message ?? CloseError.ErrorOnClose, 'closeResponse');
    }
  }

  updateInstanceMetadata(
    request: UpdateInstanceMetadataRequest,
    serverContext: ServerContext<AppRegistration>,
    from: FullAppIdentifier
  ): void {
    const details = serverContext.getInstanceDetails(from.instanceId);
    if (details != null) {
      // merge the supplied fields into the stored metadata; a field set to null is cleared
      const merged: Record<string, unknown> = { ...details.instanceMetadata, ...request.payload.instanceMetadata };
      Object.keys(merged)
        .filter(key => merged[key] === null)
        .forEach(key => delete merged[key]);
      details.instanceMetadata = merged;
      serverContext.setInstanceDetails(from.instanceId, details);
      successResponse(serverContext, request, from, {}, 'updateInstanceMetadataResponse');
    } else {
      errorResponse(
        serverContext,
        request,
        from,
        ResolveError.TargetInstanceUnavailable,
        'updateInstanceMetadataResponse'
      );
    }
  }

  getImplementationMetadata(sc: ServerContext<AppRegistration>, appIdentity: AppIdentifier): ImplementationMetadata {
    let instanceMetadata: InstanceMetadata | undefined;
    if (appIdentity.instanceId != null) {
      instanceMetadata = sc.getInstanceDetails(appIdentity.instanceId)?.instanceMetadata;
    }
    const appMetadata = this.filterPublicDetails(
      this.directory.retrieveAppsById(appIdentity.appId)[0],
      appIdentity,
      instanceMetadata
    );
    return {
      provider: sc.provider(),
      providerVersion: sc.providerVersion(),
      fdc3Version: sc.fdc3Version(),
      optionalFeatures: {
        DesktopAgentBridging: false,
        UserChannelMembershipAPIs: true,
      },
      appMetadata: appMetadata,
    };
  }

  async handleValidate(
    arg0: WebConnectionProtocol4ValidateAppIdentity,
    sc: ServerContext<AppRegistration>,
    from: InstanceID
  ): Promise<void> {
    const responseMeta = {
      connectionAttemptUuid: arg0.meta.connectionAttemptUuid,
      timestamp: new Date(),
    };

    const returnError = () => {
      const msg: WebConnectionProtocol5ValidateAppIdentityFailedResponse = {
        meta: responseMeta,
        type: 'WCP5ValidateAppIdentityFailedResponse',
        payload: {
          message: 'App Instance not found',
        },
      };
      sc.post(msg, from);
    };

    const returnSuccess = (appId: string, instanceId: string) => {
      const implMetadata: ImplementationMetadata = this.getImplementationMetadata(sc, { appId, instanceId });
      const msg: WebConnectionProtocol5ValidateAppIdentitySuccessResponse = {
        meta: responseMeta,
        type: 'WCP5ValidateAppIdentityResponse',
        payload: {
          appId: appId,
          instanceId: instanceId,
          instanceUuid: from,
          implementationMetadata: implMetadata,
        },
      };
      sc.post(msg, instanceId);
    };

    if (arg0.payload.instanceUuid) {
      // existing app reconnecting
      console.debug('App attempting to reconnect:', arg0.payload.instanceUuid);
      const appIdentity = sc.getInstanceDetails(arg0.payload.instanceUuid);

      if (appIdentity != null) {
        // in this case, the app is reconnecting, so let's just re-assign the identity
        console.debug(
          `Reassigned existing identity, appId: `,
          appIdentity.appId,
          ', instanceId',
          arg0.payload.instanceUuid
        );
        sc.setInstanceDetails(from, appIdentity);
        sc.setAppState(from, State.Connected);
        return returnSuccess(appIdentity.appId, appIdentity.instanceId);
      } else {
        //we didn't find the identity, assign a new one
        console.debug('Existing identity not found for, assigning a new one: ', arg0.payload.instanceUuid);
      }
    }

    // we need to assign an identity to this app - this should have been generated when it was launched
    const appIdentity = sc.getInstanceDetails(from);
    if (appIdentity != null) {
      sc.setAppState(appIdentity.instanceId, State.Connected);
      returnSuccess(appIdentity.appId, appIdentity.instanceId);

      // make sure, if the opener is listening for this app to open, then it gets informed
      const pendingOpen = this.pending.get(from);
      if (pendingOpen != null) {
        if (pendingOpen.state == AppState.Opening) {
          pendingOpen.setOpened(appIdentity);
        }
      }
    } else {
      returnError();
    }
  }
}
