import {
  IntentHandler,
  IntentResult,
  IntentResolutionResult,
  AppIdentifier,
  AppProvidableContextMetadata,
  ContextWithMetadata,
  ResultError,
} from '@finos/fdc3-standard';
import { Context } from '@finos/fdc3-context';
import { Messaging } from '../Messaging.js';
import { AbstractListener } from './AbstractListener.js';
import {
  AddIntentListenerRequest,
  IntentEvent,
  IntentResultRequest,
  IntentResultResponse,
  //RaiseIntentResponse,
} from '@finos/fdc3-schema/dist/generated/api/BrowserTypes.js';
import { v4 } from 'uuid';
import { Logger } from '../util/Logger.js';

export class DefaultIntentListener extends AbstractListener<IntentHandler, AddIntentListenerRequest> {
  constructor(
    messaging: Messaging,
    readonly intent: string,
    readonly contextTypes: string[] | undefined,
    action: IntentHandler,
    messageExchangeTimeout: number,
    private readonly onUnsubscribe?: () => void
  ) {
    super(
      messaging,
      messageExchangeTimeout,
      { intent, contextTypes },
      action,
      'addIntentListenerRequest',
      'addIntentListenerResponse',
      'intentListenerUnsubscribeRequest',
      'intentListenerUnsubscribeResponse'
    );
  }

  override async unsubscribe(): Promise<void> {
    await super.unsubscribe();
    this.onUnsubscribe?.();
  }

  filter(m: IntentEvent): boolean {
    return (
      m.type == 'intentEvent' &&
      m.payload.intent == this.intent &&
      (this.contextTypes == null || this.contextTypes.includes(m.payload.context.type))
    );
  }

  action(m: IntentEvent): void {
    let done: Promise<IntentResult | ContextWithMetadata> | void;
    try {
      done = this.handler(m.payload.context, {
        source: m.payload.metadata?.source as AppIdentifier,
        timestamp: m.payload.metadata?.timestamp ?? m.meta.timestamp,
        traceId: m.payload.metadata?.traceId ?? v4(),
        signature: m.payload.metadata?.signature,
        custom: m.payload.metadata?.custom,
        antiReplay: m.payload.metadata?.antiReplay,
      });
    } catch (e) {
      Logger.error(`Intent handler for ${this.intent} threw an error`, e);
      this.sendIntentResult(m, { error: ResultError.IntentHandlerRejected });
      return;
    }

    this.handleIntentResult(done, m);
  }

  private sendIntentResult(
    m: IntentEvent,
    outcome: Pick<IntentResultRequest['payload'], 'intentResult' | 'metadata' | 'error'>
  ): Promise<IntentResultResponse> {
    const request: IntentResultRequest = {
      type: 'intentResultRequest',
      meta: {
        requestUuid: m.meta.eventUuid,
        timestamp: new Date(),
      },
      payload: {
        intentEventUuid: m.meta.eventUuid,
        raiseIntentRequestUuid: m.payload.raiseIntentRequestUuid,
        ...outcome,
      },
    };

    return this.messaging.exchange<IntentResultResponse>(request, 'intentResultResponse', this.messageExchangeTimeout);
  }

  private async handleIntentResult(done: unknown, m: IntentEvent) {
    if (done == null) {
      return this.sendIntentResult(m, { intentResult: {} });
    }
    if (typeof (done as Promise<unknown>).then !== 'function') {
      Logger.error(`Intent handler for ${this.intent} returned something other than a promise or void`, done);
      return this.sendIntentResult(m, { error: ResultError.NoResultReturned });
    }

    let raw: unknown;
    try {
      raw = await done;
    } catch (e) {
      Logger.error(`Intent handler for ${this.intent} rejected`, e);
      return this.sendIntentResult(m, { error: ResultError.IntentHandlerRejected });
    }

    const { result, appMetadata } = unwrapIntentResult(raw);
    const intentResult = convertIntentResult(result);
    if (intentResult == null) {
      Logger.error(`Intent handler for ${this.intent} resolved to an invalid result`, raw);
      return this.sendIntentResult(m, { error: ResultError.NoResultReturned });
    }
    return this.sendIntentResult(m, {
      intentResult,
      ...(appMetadata !== undefined && { metadata: appMetadata }),
    });
  }
}

function unwrapIntentResult(raw: unknown): {
  result: unknown;
  appMetadata: AppProvidableContextMetadata | undefined;
} {
  if (raw && typeof raw === 'object' && 'context' in raw && 'metadata' in raw && !('type' in raw) && !('id' in raw)) {
    // It's a ContextWithMetadata — unwrap it
    const cwm = raw as ContextWithMetadata;
    return { result: cwm.context, appMetadata: cwm.metadata };
  }
  return { result: raw, appMetadata: undefined };
}

/**
 * Converts a handler's result to its wire format, or returns undefined when the result is not
 * void, a Context or a Channel.
 */
function convertIntentResult(result: unknown): IntentResultRequest['payload']['intentResult'] {
  if (result == null) {
    return {}; // void result
  }
  if (typeof result !== 'object' || typeof (result as { type?: unknown }).type !== 'string') {
    return undefined;
  }
  const intentResult = result as Exclude<IntentResolutionResult, void>;
  switch (intentResult.type) {
    case 'user':
    case 'app':
    case 'private':
      // it's a channel
      return {
        channel: {
          type: intentResult.type,
          id: intentResult.id as string,
          displayMetadata: intentResult.displayMetadata,
        },
      };
    default:
      // it's a context
      return {
        context: intentResult as Context,
      };
  }
}
