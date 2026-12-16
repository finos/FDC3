/**
 * SPDX-License-Identifier: Apache-2.0
 * Copyright FINOS FDC3 contributors - see NOTICE file
 */
import { makeObservable, observable, action, runInAction, toJS } from 'mobx';
import {
  ContextType,
  IntentResolution,
  Fdc3Listener,
  AppMetadata,
  PrivateChannel,
  getWorkbenchAgent,
  supportsContextFreeIntents,
} from '../utility/Fdc3Api.js';
import { nanoid } from 'nanoid';
import { intentTypes } from '../fixtures/intentTypes.js';
import systemLogStore from './SystemLogStore.js';
import appChannelStore from './AppChannelStore.js';
import privateChannelStore from './PrivateChannelStore.js';
import { Channel, IntentResult } from '@finos/fdc3';
import { ContextMetadata } from '@finos/fdc3-standard';

type IntentItem = { title: string; value: string };

class IntentStore {
  intentsList: IntentItem[] = intentTypes;

  intentListeners: Fdc3Listener[] = [];

  constructor() {
    makeObservable(this, {
      intentsList: observable,
      intentListeners: observable,
      raiseIntent: action,
      addIntentListener: action,
      removeIntentListener: action,
      raiseIntentForContext: action,
    });
  }

  async addIntentListener(
    intent: string,
    context?: ContextType | null,
    resultContext?: ContextType | null,
    channelName?: string | null,
    isPrivate?: boolean,
    channelContexts?: Record<string, ContextType>,
    channelContextDelay?: Record<string, number>
  ) {
    try {
      const listenerId = nanoid();

      const agent = await getWorkbenchAgent();

      const handler = async (handlerContext: ContextType, metaData?: ContextMetadata): Promise<IntentResult> => {
        const currentListener = this.intentListeners.find(({ id }) => id === listenerId);
        let channel: Channel | undefined;

        //app channel
        if (channelName && !isPrivate) {
          channel = await appChannelStore.getOrCreateChannel(channelName);
        }

        //private channel
        if (isPrivate && !channelName) {
          channel = await privateChannelStore.createPrivateChannel();
          privateChannelStore.addChannelListener(<PrivateChannel>channel, 'all');

          privateChannelStore.onDisconnect(<PrivateChannel>channel);
          privateChannelStore.onUnsubscribe(<PrivateChannel>channel);
          privateChannelStore.onAddContextListener(<PrivateChannel>channel, channelContexts, channelContextDelay);
        }

        if (!isPrivate && channel) {
          if (channelContexts && Object.keys(channelContexts).length !== 0) {
            Object.keys(channelContexts).forEach(key => {
              const broadcast = setTimeout(async () => {
                appChannelStore.broadcast(<Channel>channel, channelContexts[key]);
                clearTimeout(broadcast);
              }, channelContextDelay?.[key] ?? 0);
            });
          } else {
            await channel.broadcast(handlerContext);
          }
        }

        runInAction(() => {
          if (currentListener) {
            currentListener.lastReceivedContext = handlerContext;
            currentListener.metaData = metaData;
          }
        });

        systemLogStore.addLog({
          name: 'receivedIntentListener',
          type: 'info',
          value: intent,
          variant: 'code',
          body: JSON.stringify(handlerContext, null, 4),
        });

        const result: IntentResult = channel || (resultContext ?? undefined);

        return result;
      };

      const intentListener =
        context == null
          ? await agent.addIntentListener(intent, handler)
          : await agent.addIntentListenerWithContext(intent, context.type, handler);

      runInAction(() => {
        systemLogStore.addLog({
          name: 'addIntentListener',
          type: 'success',
          value: intent,
          variant: 'text',
        });
        this.intentListeners.push({
          id: listenerId,
          type: context?.type != null ? `${intent} (${context.type})` : intent,
          listener: intentListener,
        });
      });
    } catch (e) {
      systemLogStore.addLog({
        name: 'addIntentListener',
        type: 'error',
        value: intent,
        variant: 'code',
        body: JSON.stringify(e, null, 4),
      });
    }
  }

  async removeIntentListener(id: string) {
    const listenerIndex = this.intentListeners.findIndex(listener => listener.id === id);

    if (listenerIndex !== -1) {
      try {
        (await this.intentListeners[listenerIndex].listener).unsubscribe();

        runInAction(() => {
          systemLogStore.addLog({
            name: 'removeIntentListener',
            type: 'success',
            value: this.intentListeners[listenerIndex].type,
            variant: 'text',
          });
          this.intentListeners.splice(listenerIndex, 1);
        });
      } catch (e) {
        systemLogStore.addLog({
          name: 'removeIntentListener',
          type: 'error',
          value: this.intentListeners[listenerIndex].type,
          variant: 'code',
          body: JSON.stringify(e, null, 4),
        });
      }
    }
  }

  async raiseIntent(intent: string, context: ContextType | undefined, app?: AppMetadata) {
    if (context === null) {
      systemLogStore.addLog({
        name: 'raiseIntent',
        type: 'error',
        value: intent,
      });
      return;
    }

    try {
      const agent = await getWorkbenchAgent();
      if (context === undefined && !supportsContextFreeIntents((await agent.getInfo()).fdc3Version)) {
        throw new Error('Raising an intent without a context requires FDC3 3.0 or later');
      }
      let resolution: IntentResolution;

      if (app) {
        resolution = await agent.raiseIntent(intent, toJS(context), app);
      } else if (context === undefined) {
        resolution = await agent.raiseIntent(intent);
      } else {
        resolution = await agent.raiseIntent(intent, toJS(context));
      }

      systemLogStore.addLog({
        name: 'raiseIntent',
        type: 'success',
        value: intent,
        variant: 'code',
        body: JSON.stringify(resolution, null, 4),
      });

      return resolution;
    } catch (e) {
      systemLogStore.addLog({
        name: 'raiseIntent',
        type: 'error',
        value: intent,
        variant: 'code',
        body: JSON.stringify(e, null, 4),
      });
    }
  }

  async raiseIntentForContext(context: ContextType, app?: AppMetadata) {
    const agent = await getWorkbenchAgent();

    if (!context) {
      systemLogStore.addLog({
        name: 'raiseIntentForContext',
        type: 'error',
      });
      return;
    }

    try {
      let resolution: IntentResolution;

      if (app) {
        resolution = await agent.raiseIntentForContext(toJS(context), app);
      } else {
        resolution = await agent.raiseIntentForContext(toJS(context));
      }
      systemLogStore.addLog({
        name: 'raiseIntentForContext',
        type: 'success',
      });

      return resolution;
    } catch (e) {
      console.log(e);
      systemLogStore.addLog({
        name: 'raiseIntentForContext',
        type: 'error',
      });
    }
  }
}

const intentStore = new IntentStore();

export default intentStore;
