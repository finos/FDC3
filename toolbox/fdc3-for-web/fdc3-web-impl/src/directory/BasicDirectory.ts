import semver from 'semver';
import { Directory, DirectoryApp, DirectoryIntent } from './DirectoryInterface.js';

// AppD supports npm-style ranges, but restricts each version to the two-component
// FDC3 form (for example, `2.2`, `>=2.2`, or `2.2 || 3.0`). The semver library
// alone cannot enforce that restriction because it also accepts forms such as
// `1.2.3`. Keep this validation synchronized with
// BaseApplication.properties.fdc3Version.pattern in appd.schema.json.
export const FDC3_VERSION_RANGE_PATTERN =
  /^(?:(?:<=|>=|[<>=~^])[ \t]?\d+\.\d+|\d+\.\d+)(?:[ \t](?:-[ \t]\d+\.\d+|\|\|[ \t](?:(?:<=|>=|[<>=~^])[ \t]?\d+\.\d+|\d+\.\d+)|(?:(?:<=|>=|[<>=~^])[ \t]?\d+\.\d+|\d+\.\d+)))*$/;

export function genericResultTypeSame(real: string | undefined, required: string | undefined) {
  if (required == undefined) {
    return true;
  } else if (real == required) {
    return true;
  } else if (real == undefined) {
    return false; // required is not undefined, so asking for something
  } else if (real.startsWith('channel<') && required == 'channel') {
    return true;
  } else {
    return false;
  }
}

export function appSupportsFdc3Version(app: DirectoryApp, desktopAgentFdc3Version: string): boolean {
  const appFdc3Version = app.fdc3Version;
  if (appFdc3Version == null) {
    return true;
  }

  if (!FDC3_VERSION_RANGE_PATTERN.test(appFdc3Version)) {
    return false;
  }

  const range = semver.validRange(appFdc3Version);
  const normalizedFdc3Version = semver.coerce(desktopAgentFdc3Version)?.version;
  return range != null && normalizedFdc3Version != null && semver.satisfies(normalizedFdc3Version, range);
}

type SelfDelivery = NonNullable<NonNullable<DirectoryApp['interop']>['selfDelivery']>;

/**
 * Whether an app's `interop.selfDelivery` setting opts it in to receiving its own
 * messages for the named intent, User Channel context type or App Channel id.
 */
export function allowsSelfDelivery(app: DirectoryApp | undefined, kind: keyof SelfDelivery, name: string): boolean {
  const setting = app?.interop?.selfDelivery?.[kind];
  return setting === true || (Array.isArray(setting) && setting.includes(name));
}

/**
 * Basic directory implementation that allows queries over a set of apps.
 */
export class BasicDirectory implements Directory {
  allApps: DirectoryApp[];
  readonly desktopAgentFdc3Version: string;

  constructor(apps: DirectoryApp[], desktopAgentFdc3Version = '3.0') {
    this.desktopAgentFdc3Version = desktopAgentFdc3Version;
    this.allApps = apps.filter(app => appSupportsFdc3Version(app, desktopAgentFdc3Version));
  }

  addApps(apps: DirectoryApp[]): void {
    apps.forEach(app => {
      const existing = this.allApps.find(a => a.appId == app.appId);
      if (!existing && appSupportsFdc3Version(app, this.desktopAgentFdc3Version)) {
        this.allApps.push(app);
      }
    });
  }

  private intentMatches(
    i: DirectoryIntent,
    contextType: string | undefined,
    intentName: string | undefined,
    resultType: string | undefined
  ): boolean {
    const out =
      (intentName == undefined || i.intentName == intentName) &&
      (contextType == undefined || (i.contexts ?? []).includes(contextType)) &&
      genericResultTypeSame(i.resultType, resultType);
    return out;
  }

  private retrieveIntentsForApp(a: DirectoryApp): DirectoryIntent[] {
    const lf = a.interop?.intents?.listensFor ?? {};
    const lfa = Object.entries(lf);
    const lfAugmented = lfa.map(([key, value]) => {
      return {
        intentName: key,
        ...value,
        appId: a.appId,
      };
    });
    return lfAugmented;
  }

  retrieveAllIntents(): DirectoryIntent[] {
    const allIntents = this.retrieveAllApps().flatMap(a => this.retrieveIntentsForApp(a));

    return allIntents;
  }

  retrieveIntents(
    contextType: string | undefined,
    intentName: string | undefined,
    resultType: string | undefined
  ): DirectoryIntent[] {
    const matchingIntents = this.retrieveAllIntents().filter(i =>
      this.intentMatches(i, contextType, intentName, resultType)
    );
    return matchingIntents;
  }

  retrieveApps(
    contextType: string | undefined,
    intentName?: string | undefined,
    resultType?: string | undefined
  ): DirectoryApp[] {
    const result = this.retrieveAllApps().filter(
      a =>
        this.retrieveIntentsForApp(a).filter(i => this.intentMatches(i, contextType, intentName, resultType)).length > 0
    );

    return result;
  }

  retrieveAppsById(appId: string): DirectoryApp[] {
    return this.retrieveAllApps().filter(a => a.appId == appId);
  }

  retrieveAllApps(): DirectoryApp[] {
    return this.allApps;
  }
}
