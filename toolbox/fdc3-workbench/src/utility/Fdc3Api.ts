/**
 * SPDX-License-Identifier: Apache-2.0
 * Copyright FINOS FDC3 contributors - see NOTICE file
 */
import * as fdc3_2 from '@finos/fdc3';
import * as fdc3_1 from 'fdc3-1.2';

interface fdc3_1IntentResolution extends fdc3_1.IntentResolution {
  getResult?: () => Promise<fdc3_2.IntentResult>;
  resultContext?: fdc3_2.Context;
}
interface fdc3_2IntentResolution extends fdc3_2.IntentResolution {
  resultContext?: fdc3_2.Context;
}

interface fdc3_1ImplementationMetadata extends fdc3_1.ImplementationMetadata {
  appMetadata?: fdc3_2.AppMetadata;
}

interface fdc3_2ImplementationMetadata extends fdc3_2.ImplementationMetadata {
  appMetadata: fdc3_2.AppMetadata;
}

export type ContextType = {
  type: string;
  id?: {
    [key: string]: string;
  };
  name?: string;
  [x: string]: unknown;
};

export interface Fdc3Listener {
  id: string;
  channelId?: string;
  type: string | undefined;
  listener: fdc3_1.Listener | fdc3_2.Listener;
  lastReceivedContext?: ContextType | null;
  metaData?: fdc3_2.ContextMetadata;
}

export type IntentResolution = fdc3_1IntentResolution | fdc3_2IntentResolution;

export type TargetApp = fdc3_1.TargetApp;

export type ImplementationMetadata = fdc3_1ImplementationMetadata | fdc3_2ImplementationMetadata;

export type AppMetadata = fdc3_2.AppMetadata;
//  & {
// 	instanceId?: string;
// };

export type AppIntent = fdc3_1.AppIntent | fdc3_2.AppIntent;

export type Context = fdc3_1.Context | fdc3_2.Context;

// export type AppIdentifier = fdc3_1.AppMetadata | fdc3_2.AppIdentifier;

export type PrivateChannel = fdc3_2.PrivateChannel;

export type IntentTargetOption = {
  appId: string;
  metadata: AppMetadata;
  instances: fdc3_2.AppMetadata[];
  launchNew: boolean;
};

export type ContextTargetOption = { intent: string; targetOptions: IntentTargetOption[] };

export function getWorkbenchAgent(): Promise<fdc3_2.DesktopAgent> {
  return fdc3_2.getAgent({
    dontSetWindowFdc3: false,
  });
}

/**
 * The `newInstance` parameter of `raiseIntent`/`raiseIntentForContext` was
 * added in FDC3 3.0, so it should only be offered when the Desktop Agent
 * reports an FDC3 version of 3.0 or later.
 */
export async function agentSupportsNewInstance(): Promise<boolean> {
  try {
    const agent = await getWorkbenchAgent();
    const { fdc3Version } = await agent.getInfo();
    return parseInt(fdc3Version, 10) >= 3;
  } catch (e) {
    console.error('Failed to retrieve FDC3 implementation info', e);
    return false;
  }
}

export async function getTargetOptions(intent: string, context: ContextType): Promise<IntentTargetOption[]> {
  const agent = await getWorkbenchAgent();

  const appIntent = await agent.findIntent(intent, context);
  if (!appIntent?.apps) {
    return [];
  }

  const groupedApps: IntentTargetOption[] = [];

  if (window.fdc3Version === '2.0') {
    (appIntent as fdc3_2.AppIntent).apps.forEach(currentApp => {
      const foundApp = groupedApps.find(app => app.appId === currentApp.appId);
      if (!foundApp) {
        //separate out the instanceId if present
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { instanceId: _, ...metadata } = currentApp;
        const option: IntentTargetOption = {
          appId: currentApp.appId,
          metadata: metadata,
          instances: [],
          launchNew: false,
        };
        if (currentApp.instanceId) {
          option.instances.push(currentApp);
        } else {
          option.launchNew = true;
        }
        groupedApps.push(option);
      } else {
        if (currentApp.instanceId) {
          foundApp.instances.push(currentApp);
        } else {
          foundApp.launchNew = true;
        }
      }
    });
  } else {
    //no instances in FDC3 < 2
    (appIntent as fdc3_1.AppIntent).apps.forEach(currentApp => {
      //deduplicate results in case a 2.0 implementation returned instances
      const foundApp = groupedApps.find(app => app.appId === currentApp.appId);
      if (!foundApp) {
        groupedApps.push({
          appId: currentApp.appId ?? currentApp.name,
          metadata: currentApp as fdc3_2.AppMetadata, //hack to avoid type error
          instances: [],
          launchNew: true,
        });
      }
    });
  }

  return groupedApps;
}

export async function getTargetOptionsForContext(context: ContextType): Promise<IntentTargetOption[]> {
  const agent = await getWorkbenchAgent();

  const appIntents = await agent.findIntentsByContext(context);
  if (appIntents.length === 0) {
    return [];
  }

  //We only return apps to target which means we need to deduplicate where they are returned more than once
  const groupedApps: IntentTargetOption[] = [];

  if (window.fdc3Version === '2.0') {
    (appIntents as fdc3_2.AppIntent[]).forEach(currentIntent => {
      currentIntent.apps.forEach(currentApp => {
        const foundApp = groupedApps.find(app => app.appId === currentApp.appId);
        if (!foundApp) {
          //separate out the instanceId if present
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          const { instanceId: _, ...metadata } = currentApp;
          const option: IntentTargetOption = {
            appId: currentApp.appId,
            metadata: metadata,
            instances: [],
            launchNew: false,
          };
          if (currentApp.instanceId) {
            option.instances.push(currentApp);
          } else {
            option.launchNew = true;
          }
          groupedApps.push(option);
        } else {
          if (currentApp.instanceId) {
            //deduplicate instances
            const foundInstance = foundApp.instances.find(instance => instance.instanceId === currentApp.instanceId);
            if (!foundInstance) {
              foundApp.instances.push(currentApp);
            }
          } else {
            foundApp.launchNew = true;
          }
        }
      });
    });
  } else {
    (appIntents as fdc3_1.AppIntent[]).forEach(currentIntent => {
      currentIntent.apps.forEach(currentApp => {
        //deduplicate in case a 2.0 implementation returned some instances
        const foundApp = groupedApps.find(app => app.appId === currentApp.appId);
        if (!foundApp) {
          groupedApps.push({
            appId: currentApp.appId ?? currentApp.name,
            metadata: currentApp as fdc3_2.AppMetadata, //hack to avoid type error
            instances: [],
            launchNew: true,
          });
        }
      });
    });
  }

  return groupedApps;
}
