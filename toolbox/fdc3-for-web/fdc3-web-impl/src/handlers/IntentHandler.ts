import { MessageHandler } from '../BasicFDC3Server.js';
import { AppRegistration, InstanceID, ServerContext, State } from '../ServerContext.js';
import { Directory, DirectoryIntent } from '../directory/DirectoryInterface.js';
import { allowsSelfDelivery } from '../directory/BasicDirectory.js';
import { Context } from '@finos/fdc3-context';
import { AppIntent, ResolveError, AppIdentifier, AppProvidableContextMetadata } from '@finos/fdc3-standard';
import {
  errorResponse,
  errorResponseId,
  FullAppIdentifier,
  isFullAppIdentifier,
  successResponse,
  successResponseId,
} from './support.js';
import {
  IntentEvent,
  FindIntentsByContextRequest,
  FindIntentRequest,
  AddIntentListenerRequest,
  IntentListenerUnsubscribeRequest,
  RaiseIntentRequest,
  RaiseIntentForContextRequest,
  IntentResultRequest,
  AppRequestMessage,
  AgentResponseMessage,
} from '@finos/fdc3-schema/dist/generated/api/BrowserTypes.js';

type ListenerRegistration = {
  appId: string;
  instanceId: string;
  intentName: string;
  contextTypes?: string[];
  listenerUUID: string;
};

type IntentRequest = {
  intent: string;
  context: Context;
  requestUuid: string;
  from: FullAppIdentifier;
  type: 'raiseIntentResponse' | 'raiseIntentForContextResponse';
  appProvidedMetadata?: AppProvidableContextMetadata;
  /**
   * Caller's preference for how an instance of the target application is selected:
   * - `true`: a new instance MUST be launched even if existing instances are available;
   * - `false`: an existing instance MUST be used and a new instance MUST NOT be launched;
   * - `undefined`: the Desktop Agent applies its default resolution behavior.
   */
  newInstance?: boolean;
};

/**
 * Re-writes the request to forward it on to the target application
 */
async function forwardRequest(
  arg0: IntentRequest,
  to: FullAppIdentifier,
  sc: ServerContext<AppRegistration>,
  ih: IntentHandler
): Promise<void> {
  const appProvidedMeta = arg0.appProvidedMetadata ?? {};
  const out: IntentEvent = {
    type: 'intentEvent',
    payload: {
      context: arg0.context,
      intent: arg0.intent,
      metadata: {
        source: {
          appId: arg0.from.appId,
          instanceId: arg0.from.instanceId,
        },
        timestamp: new Date(),
        traceId: appProvidedMeta.traceId ?? sc.createUUID(),
        ...(appProvidedMeta.signature !== undefined && { signature: appProvidedMeta.signature }),
        ...(appProvidedMeta.antiReplay !== undefined && { antiReplay: appProvidedMeta.antiReplay }),
        ...(appProvidedMeta.custom !== undefined && { custom: appProvidedMeta.custom }),
      },
      raiseIntentRequestUuid: arg0.requestUuid,
    },
    meta: {
      eventUuid: sc.createUUID(),
      timestamp: new Date(),
    },
  };

  // register the resolution destination
  ih.pendingResolutions.set(arg0.requestUuid, arg0.from);
  await sc.post(out, to.instanceId);
  successResponseId(
    sc,
    arg0.requestUuid,
    arg0.from,
    {
      intentResolution: {
        intent: arg0.intent,
        source: { appId: to.appId, instanceId: to.instanceId }, //make sure we're not carrying any excess fields from internal state
      },
    },
    arg0.type
  );
}

/**
 * A pending intent is one for an app that hasn't registered it's intent listener yet.
 * (Possibly it is being opened)
 *
 * Pending intents wait for that registration and then message the app.
 */
class PendingIntent {
  complete: boolean = false;
  r: IntentRequest;
  appId: AppIdentifier;
  sc: ServerContext<AppRegistration>;
  ih: IntentHandler;
  /** An instance that may not accept this intent (the raising instance, unless it opted in via selfDelivery) */
  excludedInstanceId?: string;

  constructor(
    r: IntentRequest,
    sc: ServerContext<AppRegistration>,
    ih: IntentHandler,
    appId: AppIdentifier,
    excludedInstanceId?: string
  ) {
    this.r = r;
    this.appId = appId;
    this.sc = sc;
    this.ih = ih;
    this.excludedInstanceId = excludedInstanceId;

    // handle the timeout
    setTimeout(() => {
      if (!this.complete) {
        errorResponseId(sc, r.requestUuid, r.from, ResolveError.IntentDeliveryFailed, r.type);
        this.ih.pendingIntents.delete(this);
      }
    }, ih.timeoutMs);
  }

  async accept(arg0: ListenerRegistration): Promise<void> {
    if (
      arg0.appId == this.appId.appId &&
      arg0.intentName == this.r.intent &&
      (arg0.contextTypes == undefined || arg0.contextTypes.includes(this.r.context.type)) &&
      (arg0.instanceId == this.appId.instanceId || this.appId.instanceId == undefined) &&
      arg0.instanceId != this.excludedInstanceId
    ) {
      this.complete = true;
      this.ih.pendingIntents.delete(this);
      forwardRequest(this.r, { appId: arg0.appId, instanceId: arg0.instanceId }, this.sc, this.ih);
    }
  }
}

export class IntentHandler implements MessageHandler {
  private readonly directory: Directory;
  private registrations: ListenerRegistration[] = [];
  readonly pendingIntents: Set<PendingIntent> = new Set();
  readonly pendingResolutions: Map<string, FullAppIdentifier> = new Map();
  readonly timeoutMs: number;

  constructor(d: Directory, timeoutMs: number) {
    this.directory = d;
    this.timeoutMs = timeoutMs;
  }

  cleanup(instanceId: InstanceID /*, _sc: ServerContext<AppRegistration> */): void {
    this.registrations = this.registrations.filter(reg => reg.instanceId != instanceId);
    //don't clean up pendingIntents as some apps may load

    //cleanup pendingResolutions
    this.pendingResolutions.forEach((val, key) => {
      if (val.instanceId === instanceId) {
        this.pendingResolutions.delete(key);
      }
    });
  }

  shutdown(): void {}

  async narrowIntents(
    raiser: AppIdentifier,
    appIntents: AppIntent[],
    context: Context,
    sc: ServerContext<AppRegistration>
  ): Promise<AppIntent[]> {
    const out = await sc.narrowIntents(raiser, appIntents, context);
    return out;
  }

  async accept(msg: AppRequestMessage, sc: ServerContext<AppRegistration>, uuid: InstanceID): Promise<void> {
    const from = sc.getInstanceDetails(uuid);

    if (from == null) {
      // this handler only deals with connected apps
      return;
    }

    try {
      switch (msg.type as string) {
        // finding intents
        case 'findIntentsByContextRequest':
          return await this.findIntentsByContextRequest(msg as FindIntentsByContextRequest, sc, from);
        case 'findIntentRequest':
          return await this.findIntentRequest(msg as FindIntentRequest, sc, from);

        // listeners
        case 'addIntentListenerRequest':
          return await this.onAddIntentListener(msg as AddIntentListenerRequest, sc, from);
        case 'intentListenerUnsubscribeRequest':
          return await this.onUnsubscribe(msg as IntentListenerUnsubscribeRequest, sc, from);

        // raising intents and returning results
        case 'raiseIntentRequest':
          return await this.raiseIntentRequest(msg as RaiseIntentRequest, sc, from);
        case 'raiseIntentForContextRequest':
          return await this.raiseIntentForContextRequest(msg as RaiseIntentForContextRequest, sc, from);
        case 'intentResultRequest':
          return await this.intentResultRequest(msg as IntentResultRequest, sc, from);
      }
    } catch (e) {
      const responseType = msg.type.replace(new RegExp('Request$'), 'Response') as AgentResponseMessage['type'];
      errorResponse(sc, msg, from, (e as Error).message ?? e, responseType);
    }
  }

  /**
   * Called when target app handles an intent
   */
  intentResultRequest(
    arg0: IntentResultRequest,
    sc: ServerContext<AppRegistration>,
    from: FullAppIdentifier
  ): void | PromiseLike<void> {
    const requestId = arg0.payload.raiseIntentRequestUuid;
    const to = this.pendingResolutions.get(requestId);
    if (to) {
      // Merge app-provided metadata with DA-generated fields
      const appMeta = arg0.payload.metadata ?? {};
      const resultMetadata = {
        source: { appId: from.appId, instanceId: from.instanceId },
        timestamp: new Date(),
        traceId: appMeta.traceId ?? sc.createUUID(),
        ...(appMeta.signature !== undefined && { signature: appMeta.signature }),
        ...(appMeta.antiReplay !== undefined && { antiReplay: appMeta.antiReplay }),
        ...(appMeta.custom !== undefined && { custom: appMeta.custom }),
      };

      // post the result to the app that raised the intent
      //   if its still connected, otherwise do nothing
      successResponseId(
        sc,
        requestId,
        to,
        {
          intentResult: arg0.payload.intentResult,
          resultMetadata,
        },
        'raiseIntentResultResponse'
      );

      this.pendingResolutions.delete(requestId);
    }
    // respond to the app that handled the intent
    successResponse(sc, arg0, from, {}, 'intentResultResponse');
  }

  onUnsubscribe(
    arg0: IntentListenerUnsubscribeRequest,
    sc: ServerContext<AppRegistration>,
    from: FullAppIdentifier
  ): void {
    const id = arg0.payload.listenerUUID;
    const fi = this.registrations.findIndex(e => e.listenerUUID == id);
    if (fi > -1) {
      this.registrations.splice(fi, 1);
      successResponse(sc, arg0, from, {}, 'intentListenerUnsubscribeResponse');
    } else {
      errorResponse(sc, arg0, from, 'Non-Existent Listener', 'intentListenerUnsubscribeResponse');
    }
  }

  onAddIntentListener(
    arg0: AddIntentListenerRequest,
    sc: ServerContext<AppRegistration>,
    from: FullAppIdentifier
  ): void {
    const lr: ListenerRegistration = {
      appId: from.appId,
      instanceId: from.instanceId,
      intentName: arg0.payload.intent,
      contextTypes: arg0.payload.contextTypes,
      listenerUUID: sc.createUUID(),
    };

    this.registrations.push(lr);
    successResponse(
      sc,
      arg0,
      from,
      {
        listenerUUID: lr.listenerUUID,
      },
      'addIntentListenerResponse'
    );

    // see if this intent listener is the destination for any pending intents
    for (const x of this.pendingIntents) {
      x.accept(lr);
      if (x.complete) {
        this.pendingIntents.delete(x);
      }
    }
  }

  hasListener(instanceId: string, intentName: string, contextType?: string): boolean {
    return (
      this.registrations.find(
        r =>
          r.instanceId == instanceId &&
          r.intentName == intentName &&
          (contextType == undefined || r.contextTypes == null || r.contextTypes.includes(contextType))
      ) != null
    );
  }

  async startWithPendingIntent(
    arg0: IntentRequest,
    sc: ServerContext<AppRegistration>,
    target: AppIdentifier,
    excludedInstanceId?: string
  ): Promise<void> {
    // app exists but needs starting
    const pi = new PendingIntent(arg0, sc, this, target, excludedInstanceId);
    this.pendingIntents.add(pi);
    sc.open(target.appId, arg0.from).then(() => {
      return undefined;
    });
  }

  async raiseIntentRequestToSpecificInstance(
    arg0: IntentRequest[],
    sc: ServerContext<AppRegistration>,
    target: FullAppIdentifier
  ): Promise<void> {
    if (!(await sc.isAppConnected(target.instanceId))) {
      // instance doesn't exist
      return errorResponseId(
        sc,
        arg0[0].requestUuid,
        arg0[0].from,
        ResolveError.TargetInstanceUnavailable,
        arg0[0].type
      );
    }

    const requestsWithListeners = arg0.filter(r => this.hasListener(target.instanceId, r.intent, r.context.type));

    if (requestsWithListeners.length == 0) {
      this.createPendingIntentIfAllowed(arg0[0], sc, target);
    } else {
      // ok, deliver to the current running app.
      return forwardRequest(requestsWithListeners[0], target, sc, this);
    }
  }

  async createPendingIntentIfAllowed(ir: IntentRequest, sc: ServerContext<AppRegistration>, target: AppIdentifier) {
    // if this app declares that it supports the intent, we'll create a pending intent
    const matchingIntents: DirectoryIntent[] = this.directory.retrieveIntents(ir.context.type, ir.intent, undefined);
    const declared = matchingIntents.find(i => i.appId == target.appId);

    if (declared) {
      // maybe listener hasn't been registered yet - create a pending intent
      const pi = new PendingIntent(ir, sc, this, target);
      this.pendingIntents.add(pi);
    } else {
      errorResponseId(sc, ir.requestUuid, ir.from, ResolveError.NoAppsFound, ir.type);
    }
  }

  /**
   * Handles a raiseIntent (or raiseIntentForContext) request where the caller has set
   * `newInstance === false`, meaning a new instance MUST NOT be launched and an existing,
   * running instance of the target application MUST be used instead.
   *
   * If no running instance is available the request is rejected with `TargetInstanceUnavailable`.
   * If exactly one running instance is available the request is delivered to it. If more than one
   * is available the available instances are returned for resolution (e.g. via a resolver UI).
   */
  async raiseIntentToExistingInstanceOnly(
    arg0: IntentRequest[],
    sc: ServerContext<AppRegistration>,
    target: AppIdentifier
  ): Promise<void> {
    const runningInstances = await this.retrieveRunningInstances(target.appId, sc);

    if (runningInstances.length == 0) {
      // newInstance === false but there is no running instance to use
      return errorResponseId(
        sc,
        arg0[0].requestUuid,
        arg0[0].from,
        ResolveError.TargetInstanceUnavailable,
        arg0[0].type
      );
    }

    if (runningInstances.length == 1) {
      return this.raiseIntentRequestToSpecificInstance(arg0, sc, runningInstances[0]);
    }

    // More than one running instance - let the caller/resolver choose between existing instances only
    const instances: AppIdentifier[] = runningInstances.map(i => ({ appId: i.appId, instanceId: i.instanceId }));
    if (arg0[0].type == 'raiseIntentResponse') {
      return successResponseId(
        sc,
        arg0[0].requestUuid,
        arg0[0].from,
        {
          appIntent: {
            intent: { name: arg0[0].intent, displayName: arg0[0].intent },
            apps: instances,
          },
        },
        arg0[0].type
      );
    } else {
      const appIntents: AppIntent[] = arg0.map(ir => ({
        intent: { name: ir.intent, displayName: ir.intent },
        apps: instances,
      }));
      return successResponseId(sc, arg0[0].requestUuid, arg0[0].from, { appIntents }, arg0[0].type);
    }
  }

  async raiseIntentRequestToSpecificAppId(
    arg0: IntentRequest[],
    sc: ServerContext<AppRegistration>,
    target: AppIdentifier
  ): Promise<void> {
    const appRecords = this.directory.retrieveAppsById(target.appId);
    if (appRecords.length == 0) {
      return errorResponseId(sc, arg0[0].requestUuid, arg0[0].from, ResolveError.TargetAppUnavailable, arg0[0].type);
    }

    // If the caller explicitly requested that an existing instance be used, never launch a new one.
    if (arg0[0].newInstance === false) {
      return this.raiseIntentToExistingInstanceOnly(arg0, sc, target);
    }

    const convertDirectoryIntentsToAppIntents = (intents: DirectoryIntent[], appId: string): AppIntent[] => {
      // group by intent name
      const intentNames = new Set(intents.map(i => i.intentName));
      return Array.from(intentNames).map(intentName => {
        const intentsWithName = intents.filter(i => i.intentName === intentName);
        return {
          intent: { name: intentName, displayName: intentName },
          apps: intentsWithName.filter(i => i.appId === appId).map(i => ({ appId: i.appId })),
        };
      });
    };

    const intentsAllHaveApps = (appIntents: AppIntent[]): boolean => {
      return appIntents.every(ai => ai.apps.length > 0);
    };

    // in this version of the method, we always open an app as no
    // specific instance is specified.  But only if the app supports the intent.
    const context: Context = arg0[0].context;
    const matchingIntents: DirectoryIntent[] = this.directory.retrieveIntents(context.type, arg0[0].intent, undefined);
    const appIntents = convertDirectoryIntentsToAppIntents(matchingIntents, target.appId);

    if (appIntents.length == 0) {
      return errorResponseId(sc, arg0[0].requestUuid, arg0[0].from, ResolveError.NoAppsFound, arg0[0].type);
    }

    if (!intentsAllHaveApps(appIntents)) {
      return errorResponseId(sc, arg0[0].requestUuid, arg0[0].from, ResolveError.IntentDeliveryFailed, arg0[0].type);
    }

    const narrowedAppIntents = await this.narrowIntents(arg0[0].from, appIntents, context, sc);

    if (narrowedAppIntents.length == 1) {
      if (narrowedAppIntents[0].apps.length == 1) {
        // no running instance, single app
        const appRecords = this.directory.retrieveAppsById(target.appId);
        if (appRecords.length >= 1) {
          const ir: IntentRequest = {
            ...arg0[0],
            intent: narrowedAppIntents[0].intent.name,
          };
          return this.startWithPendingIntent(ir, sc, target);
        }
      }
    }
    // app doesn't exist
    return errorResponseId(sc, arg0[0].requestUuid, arg0[0].from, ResolveError.NoAppsFound, arg0[0].type);
  }

  oneAppOnly(appIntent: AppIntent): boolean {
    const apps = appIntent.apps.map(a => a.appId);
    const uniqueApps = apps.filter((v, i, a) => a.indexOf(v) === i).length;
    return uniqueApps == 1;
  }

  async raiseIntentToAnyApp(arg0: IntentRequest[], sc: ServerContext<AppRegistration>): Promise<void> {
    const connectedApps = await sc.getConnectedApps();
    const matchingIntents = arg0.flatMap(i => this.directory.retrieveIntents(i.context.type, i.intent, undefined));
    const matchingRegistrations = arg0.flatMap(i =>
      this.registrations.filter(
        r => r.intentName == i.intent && (r.contextTypes == null || r.contextTypes.includes(i.context.type))
      )
    ); // Get a list of intent listeners that match the intent and context type
    const uniqueIntentNames = [
      ...matchingIntents.map(i => i.intentName),
      ...matchingRegistrations.map(r => r.intentName),
    ].filter((v, i, a) => a.indexOf(v) === i);

    const allIntents = this.directory.retrieveAllIntents();

    // Unless the raising app opted in via interop.selfDelivery in its AppD record, its
    // own instance is not considered when resolving an untargeted intent that it raised.
    // Other instances of the same app remain eligible. Targeted raises are unaffected.
    const raiser = arg0[0].from;
    const raiserApp = this.directory.retrieveAppsById(raiser.appId)[0];

    const appIntents: AppIntent[] = uniqueIntentNames
      .map(i => {
        const directoryAppsWithIntent = matchingIntents.filter(mi => mi.intentName == i).map(mi => mi.appId);
        const runningDirectoryApps = connectedApps.filter(ca => directoryAppsWithIntent.includes(ca.appId));
        const appRegistrations = matchingRegistrations
          .filter(registration => registration.intentName === i) // filter registrations for the current intent
          .map(listener => ({ appId: listener.appId, instanceId: listener.instanceId, state: State.Connected }))
          .filter(appRegistration => allIntents.every(intent => intent.appId !== appRegistration.appId)); // filter out apps that have intents registered in the directory

        const selfDelivery = allowsSelfDelivery(raiserApp, 'intents', i);
        const runningApps: AppRegistration[] = [...runningDirectoryApps, ...appRegistrations].filter(
          app => selfDelivery || app.instanceId !== raiser.instanceId
        );

        return {
          intent: {
            name: i,
            displayName: i,
          },
          apps: [
            ...runningApps,
            ...directoryAppsWithIntent.map(d => {
              return { appId: d };
            }),
          ],
        };
      })
      // Drop any intent left with no resolvers (e.g. because the only handler was the
      // raising instance), so the caller receives NoAppsFound rather than an empty resolution.
      .filter(appIntent => appIntent.apps.length > 0);

    const narrowedAppIntents = await this.narrowIntents(arg0[0].from, appIntents, arg0[0].context, sc);

    if (narrowedAppIntents.length == 0) {
      // nothing can resolve the intent, fail
      return errorResponseId(sc, arg0[0].requestUuid, arg0[0].from, ResolveError.NoAppsFound, arg0[0].type);
    }

    if (narrowedAppIntents.length == 1) {
      const theAppIntent = narrowedAppIntents[0];
      if (this.oneAppOnly(theAppIntent)) {
        const instanceCount = theAppIntent.apps.filter(a => a.instanceId).length;
        const ir: IntentRequest = {
          ...arg0[0],
          intent: narrowedAppIntents[0].intent.name,
        };
        const newInstance = arg0[0].newInstance;
        const runningInstance = theAppIntent.apps.find(a => a.instanceId);
        // If a new instance of the raising app is launched, the raising instance must not accept the
        // pending intent itself (unless it opted in for this intent)
        const excludedInstanceId = allowsSelfDelivery(raiserApp, 'intents', ir.intent) ? undefined : raiser.instanceId;

        if (newInstance === true) {
          // Caller requested a new instance - always launch one, even if instances are running
          return this.startWithPendingIntent(ir, sc, { appId: theAppIntent.apps[0].appId }, excludedInstanceId);
        } else if (newInstance === false) {
          // Caller requires an existing instance - never launch a new one
          if (runningInstance && isFullAppIdentifier(runningInstance)) {
            return forwardRequest(ir, runningInstance, sc, this);
          }
          return errorResponseId(
            sc,
            arg0[0].requestUuid,
            arg0[0].from,
            ResolveError.TargetInstanceUnavailable,
            arg0[0].type
          );
        }

        // Default behavior (newInstance undefined)
        if (instanceCount == 1 && isFullAppIdentifier(theAppIntent.apps[0])) {
          // app is running
          return forwardRequest(ir, theAppIntent.apps[0], sc, this);
        } else if (instanceCount == 0) {
          return this.startWithPendingIntent(ir, sc, theAppIntent.apps[0], excludedInstanceId);
        }
      }
    }

    if (arg0[0].type == 'raiseIntentResponse') {
      // raise intent
      return successResponseId(
        sc,
        arg0[0].requestUuid,
        arg0[0].from,
        {
          appIntent: narrowedAppIntents[0],
        },
        arg0[0].type
      );
    } else {
      // raise intent for context
      return successResponseId(sc, arg0[0].requestUuid, arg0[0].from, { appIntents: narrowedAppIntents }, arg0[0].type);
    }
  }

  async raiseIntentRequest(
    arg0: RaiseIntentRequest,
    sc: ServerContext<AppRegistration>,
    from: FullAppIdentifier
  ): Promise<void> {
    const reqMeta = arg0.payload.metadata ?? {};
    const intentRequest: IntentRequest = {
      context: arg0.payload.context,
      from,
      intent: arg0.payload.intent,
      requestUuid: arg0.meta.requestUuid,
      type: 'raiseIntentResponse',
      newInstance: arg0.payload.newInstance,
      appProvidedMetadata: {
        traceId: reqMeta.traceId,
        signature: reqMeta.signature,
        antiReplay: reqMeta.antiReplay,
        custom: reqMeta.custom,
      },
    };

    const target = arg0.payload.app;
    if (target) {
      if (isFullAppIdentifier(target)) {
        return this.raiseIntentRequestToSpecificInstance([intentRequest], sc, target);
      } else if (target.appId) {
        return this.raiseIntentRequestToSpecificAppId([intentRequest], sc, target);
      } else {
        //invalid target
        console.warn('Received an invalid target argument for raiseIntent', target, arg0);
        return errorResponseId(
          sc,
          arg0.meta.requestUuid,
          from,
          ResolveError.TargetAppUnavailable,
          'raiseIntentResponse'
        );
      }
    } else {
      //No target
      return this.raiseIntentToAnyApp([intentRequest], sc);
    }
  }

  async raiseIntentForContextRequest(
    arg0: RaiseIntentForContextRequest,
    sc: ServerContext<AppRegistration>,
    from: FullAppIdentifier
  ): Promise<void> {
    // dealing with a specific instance of an app
    const mappedIntents = this.directory.retrieveIntents(arg0.payload.context.type, undefined, undefined);
    const uniqueIntentNames = mappedIntents.filter((v, i, a) => a.findIndex(v2 => v2.intentName == v.intentName) == i);
    const rifcMeta = arg0.payload.metadata ?? {};
    const possibleIntentRequests: IntentRequest[] = uniqueIntentNames.map(i => {
      return {
        context: arg0.payload.context,
        from,
        intent: i.intentName,
        requestUuid: arg0.meta.requestUuid,
        type: 'raiseIntentForContextResponse',
        newInstance: arg0.payload.newInstance,
        appProvidedMetadata: {
          traceId: rifcMeta.traceId,
          signature: rifcMeta.signature,
          antiReplay: rifcMeta.antiReplay,
          custom: rifcMeta.custom,
        },
      };
    });

    if (possibleIntentRequests.length == 0) {
      return errorResponseId(
        sc,
        arg0.meta.requestUuid,
        from,
        ResolveError.NoAppsFound,
        'raiseIntentForContextResponse'
      );
    }

    const target = arg0.payload.app;
    if (target) {
      if (isFullAppIdentifier(target)) {
        return this.raiseIntentRequestToSpecificInstance(possibleIntentRequests, sc, target);
      } else if (target.appId) {
        return this.raiseIntentRequestToSpecificAppId(possibleIntentRequests, sc, target);
      } else {
        //invalid target
        console.warn('Received an invalid target argument for raiseIntentForContext', target, arg0);
        return errorResponseId(
          sc,
          arg0.meta.requestUuid,
          from,
          ResolveError.TargetAppUnavailable,
          'raiseIntentForContextResponse'
        );
      }
    } else {
      //No target
      return this.raiseIntentToAnyApp(possibleIntentRequests, sc);
    }
  }

  async findIntentsByContextRequest(
    r: FindIntentsByContextRequest,
    sc: ServerContext<AppRegistration>,
    from: FullAppIdentifier
  ): Promise<void> {
    const { context, resultType } = r.payload;

    const apps1 = this.directory.retrieveIntents(context?.type, undefined, resultType);

    // fold apps so same intents aren't duplicated
    const apps2: AppIntent[] = [];
    //don't use foreach as the handling function is async and needs to process serially
    for (let index = 0; index < apps1.length; index++) {
      const a1 = apps1[index];
      const existing = apps2.find(a2 => a2.intent.name == a1.intentName);
      const runningInstances = await this.retrieveRunningInstances(a1.appId, sc);
      if (existing) {
        existing.apps.push({ appId: a1.appId });
        runningInstances.forEach(ri => existing.apps.push({ appId: a1.appId, instanceId: ri.instanceId }));
      } else {
        const appIntent: AppIntent = {
          intent: {
            name: a1.intentName,
            displayName: a1.displayName ?? a1.intentName,
          },
          apps: [
            {
              appId: a1.appId,
            },
          ],
        };
        runningInstances.forEach(ri => appIntent.apps.push({ appId: a1.appId, instanceId: ri.instanceId }));
        apps2.push(appIntent);
      }
    }

    successResponse(
      sc,
      r,
      from,
      {
        appIntents: apps2,
      },
      'findIntentsByContextResponse'
    );
  }

  async findIntentRequest(
    r: FindIntentRequest,
    sc: ServerContext<AppRegistration>,
    from: FullAppIdentifier
  ): Promise<void> {
    const { intent, context, resultType } = r.payload;

    // listeners for connected applications
    const apps2 = (await this.retrieveListeners(intent, sc)).map(lr => {
      return {
        appId: lr.appId,
        instanceId: lr.instanceId,
      };
    }) as AppIdentifier[];

    // directory entries
    const apps1 = this.directory.retrieveApps(context?.type, intent, resultType).map(a => {
      return {
        appId: a.appId,
      };
    });

    //combine the lists, no need to de-duplicate as we should return both a directory record with just appId + any instance with appId/instanceId
    const finalApps = [...apps1, ...apps2];

    // just need this for the (deprecated) display name
    const allMatchingIntents = this.directory.retrieveIntents(context?.type, intent, resultType);
    const displayName = allMatchingIntents.length > 0 ? allMatchingIntents[0].displayName : undefined;

    successResponse(
      sc,
      r,
      from,
      {
        appIntent: {
          intent: {
            name: intent,
            displayName,
          },
          apps: finalApps,
        },
      },
      'findIntentResponse'
    );
  }

  async retrieveListeners(
    intentName: string | undefined,
    sc: ServerContext<AppRegistration>
  ): Promise<ListenerRegistration[]> {
    const activeApps = await sc.getConnectedApps();
    const matching = this.registrations.filter(r => r.intentName == intentName);
    const active = matching.filter(r => activeApps.find(a => a.instanceId == r.instanceId));
    return active;
  }

  async retrieveRunningInstances(appId: string, sc: ServerContext<AppRegistration>) {
    const activeApps = await sc.getConnectedApps();
    const filteredApps = activeApps.filter(a => a.appId === appId);
    return filteredApps;
  }
}
