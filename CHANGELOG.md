# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).

## [Unreleased]

### Added
* Updated both intent resolver UIs (the `demo` reference Desktop Agent resolver and the `reference-ui` resolver) to display an open app instance's `instanceMetadata.instanceTitle`, when set, alongside the app title when listing apps to resolve an intent. The web-impl now adds the App Directory `title` to each app in the intent resolution data so that the app title is available to resolvers.
* Added an "Info" tab to the FDC3 Workbench with a "Get Info" button that calls `fdc3.getInfo()` and displays the returned `ImplementationMetadata` in the System Log (the workbench automatically switches to the System Log tab when the Info tab is selected). The tab also provides an instance title text field with an "Update Title" button (which updates `document.title`, triggering an automatic `updateInstanceMetadata()` call) and an "Update Metadata" button (which calls `fdc3.updateInstanceMetadata()` directly).
* Added `InstanceMetadata` type and `updateInstanceMetadata()` method to `DesktopAgent`, allowing apps to update their instance-specific metadata (e.g. `instanceTitle`) so Desktop Agents can display meaningful information in resolver UIs to disambiguate multiple instances of the same app. Updated `AppMetadata.instanceMetadata` to use the new `InstanceMetadata` type. Added DACP `updateInstanceMetadataRequest`/`updateInstanceMetadataResponse` message schemas. Widened `findInstances()` to resolve to `AppMetadata[]` (rather than `AppIdentifier[]`, which it extends) so that each running instance's `instanceMetadata` is returned alongside its `instanceId`. Setting `instanceTitle` to `null` clears it. Implementing `updateInstanceMetadata()` is a SHOULD requirement for Desktop Agents; the feature is targeted at FDC3 3.1. ([#1930](https://github.com/finos/FDC3/pull/1930))
* Added automatic synchronization of the page title (`document.title`) to the Desktop Agent's instance metadata for proxy connections established via `getAgent`. An initial `updateInstanceMetadata` request is sent on connection and further requests are sent automatically whenever the page title changes (if the title becomes empty or whitespace-only, `instanceTitle` is cleared by sending `null`). The initial request is not awaited, so `getAgent()` does not wait on a Desktop Agent that does not reply to it. This behavior is enabled by default and the page title overwrites any `instanceTitle` the app set explicitly; apps that set their own instance title should disable it via the new `syncPageTitle: false` option on `getAgent`. ([#1930](https://github.com/finos/FDC3/pull/1930))
* Added `instanceMetadata` to the `ImplementationMetadata.appMetadata` returned by `getInfo()` in the web-impl. The web-impl `getImplementationMetadata` now looks up and includes the stored instance metadata, consistent with `getAppMetadata()`.
* Added `instanceMetadata` to running app instances returned in the `appIntent`/`appIntents` of `raiseIntent` and `raiseIntentForContext` responses, and in `findIntent` and `findIntentsByContext` responses, in the web-impl, so intent resolver UIs can display instance-specific titles.

### Changed

### Removed

### Deprecated

### Fixed
* Scoped the `id-token: write` and `packages: write` permissions in the Publish To NPM workflow to the jobs that publish, instead of granting them to the whole workflow.
* Made the URL allow-list helpers in the `fdc3-security` tests compare origins rather than use prefix matching.
* Disabled the `actions/setup-node` package manager cache in the Publish To NPM workflow, so a shared GitHub Actions cache cannot be restored into jobs that build and publish release artifacts.
* Set `persist-credentials: false` on `actions/checkout` steps in the GitHub workflows, so the `GITHUB_TOKEN` is not left in `.git/config` for later steps.
* Replaced the regular expression in the conformance URL replacement script with a literal string replacement, removing an unescaped-hostname pattern flagged by code scanning.

## [npm v3.0.1](https://github.com/finos/FDC3/compare/v3.0..v3.0.1) - 2026-12-09

### Added

* Added a dependency review check on pull requests that blocks new high/critical vulnerabilities in runtime dependencies, and a `scripts/cve` toolset (with `npm run test:cve`) behind the CVE scanning workflow. ([#2339](https://github.com/finos/FDC3/pull/2339))
* Publishing `@finos/fdc3-conformance` to npm, and adding script to include prior versions of the conformance framework on the website. ([#2265](https://github.com/finos/FDC3/pull/2265))

### Changed

* Reworked the nightly CVE scanning workflow, replacing the AuditJS/Sonatype scan with `npm audit` and `zizmor`, to report by area (library packages, toolbox, website, GitHub Actions) with runtime/dev scope, severity and fix availability, a run summary and one auto-updated tracking issue per area. Only high/critical runtime vulnerabilities in the library packages fail the run. `allow-list.json` entries now support an `expires` date and a `ghsa` alias. Moved `syncpack` to the root `devDependencies`. ([#2339](https://github.com/finos/FDC3/pull/2339))

### Removed

### Deprecated

### Fixed
* Fixed `getAgent()` retry after a failover function rejects by clearing the cached rejected promise, allowing a later connection attempt to succeed.

## [FDC3 Standard 3.0](https://github.com/finos/FDC3/compare/v2.2..v3.0) - 2026-10-26

### Added
* Added `StartPayment` intent and `fdc3.payment` context type for ISO 20022 institutional payment settlement bridging. ([#2204](https://github.com/finos/FDC3/pull/2204))
* Fixed website versioning for App Directory OpenAPI schemas: versioned schemas now copy correctly, Redocusaurus registers each versioned AppD route, and generated documentation links point to the matching version. ([#2255](https://github.com/finos/FDC3/pull/2255))
* Integrated Redocusaurus to render the App Directory OpenAPI documentation, updated `docusaurus.config.js` and sidebars to point to the new Redoc routes, and removed obsolete generated `app-directory.html` files. ([#2001](https://github.com/finos/FDC3/pull/2001))
* Added basic conformance tests verifying that `DesktopAgent.addEventListener` is callable and returns a `Listener` for filtered and unfiltered event listeners. ([#1774](https://github.com/finos/FDC3/issues/1774))
* Added CI dependency checks for the root package and every npm workspace, with documented baselines of existing unused-dependency findings. ([#2059](https://github.com/finos/FDC3/pull/2059))
* Added conformance coverage for `ChannelError.NoChannelFound`, `ChannelError.MalformedContext`, and `ChannelError.InvalidArguments`. ([#1779](https://github.com/finos/FDC3/issues/1779))
* Added conformance coverage verifying that Desktop Agent methods continue to work when destructured from the `fdc3` object. ([#1778](https://github.com/finos/FDC3/issues/1778))
* Added standalone Workbench examples for the FDC3 2.2 `fdc3.action`, `fdc3.fileAttachment`, `fdc3.message`, `fdc3.orderList`, `fdc3.tradeList`, and `fdc3.timeRange` context types. ([#1949](https://github.com/finos/FDC3/pull/1949))
* Added advanced conformance tests (`fdc3.intentListenerConflict`) covering intent listener conflicts, verifying that `addIntentListener`/`addIntentListenerWithContext` reject with `ResolveError.IntentListenerConflict` for conflicting listeners (unfiltered, or overlapping context types) and allow non-overlapping filtered listeners, listeners for different intents, and re-adding after `unsubscribe()`. Added the corresponding test definitions to the "Avoiding Adding Multiple Intent Listeners" section of the Intents conformance docs. ([#1594](https://github.com/finos/FDC3/pull/1594))
* Added a classification field to Instrument context type ([#1665](https://github.com/finos/FDC3/pull/1665))
* Added Go language binding. ([#1483](https://github.com/finos/FDC3/pull/1483))
* Added FDC3 API Metadata support to the Go language binding. ([#1905](https://github.com/finos/FDC3/pull/1905))
* Updated Go language binding to sync with version 3 changes. ([#2041](https://github.com/finos/FDC3/pull/2041))
* Added details of and procedures for resolving fully-qualified appIds and unqualified appIds in the API and Bridging Parts of the Standard. ([#1523](https://github.com/finos/FDC3/pull/1523))
* Added clarification regarding expected behavior upon repeated calls to `addContextListener` on same or overlapping types (allowed) and `addIntentListener` on same intent (rejected; new error type added). ([#1394](https://github.com/finos/FDC3/pull/1394))
* Added `clearContext` function and associated `contextClearedEvent` to the `Channel` API, to be able to clear specific or all context types from the channel. ([#1379](https://github.com/finos/FDC3/pull/1379))
* Added optional `metadata` parameter of type `AppProvidableContextMetadata` to `broadcast`, `open`, `raiseIntent` and `raiseIntentForContext` API calls, allowing apps to provide `traceId`, `signature` and `custom` metadata with context and intent messages. ([#1728](https://github.com/finos/FDC3/pull/1728))
* Added `getCurrentContextWithMetadata()` to the `Channel` interface and `ContextWithMetadata` type, allowing retrieval of both the current context and its associated `ContextMetadata` from a channel. ([#1728](https://github.com/finos/FDC3/pull/1728))
* Added `ContextMetadata` and `AppProvidableContextMetadata` types, replacing the optional `OriginatingAppMetadata` feature with required metadata support on `ContextHandler` and `IntentHandler` callbacks. Desktop Agents MUST provide `source` and `timestamp` metadata, and MUST forward app-supplied `traceId`, `signature` and `custom` fields, supporting observability and security use cases. ([#1728](https://github.com/finos/FDC3/pull/1728))
* Added `version-check` script and integrated it into the `syncpack` script and Publish To NPM workflow to prevent version mismatches causing incorrect npm dist-tags. ([#1864](https://github.com/finos/FDC3/pull/1864))
* Added Channel Interface Compliance and PrivateChannel Interface Compliance subsections to the Desktop Agent API Standard Compliance section in the API spec, enumerating MUST/SHOULD/MAY requirements for all `Channel` and `PrivateChannel` functions including `getCurrentContextWithMetadata`. ([#1728](https://github.com/finos/FDC3/pull/1728))
* Added `getResultMetadata()` to `IntentResolution` to allow the raising app to retrieve `ContextMetadata` for an intent result. Updated `IntentHandler` to allow returning `ContextWithMetadata` so that handlers can include app-provided metadata (e.g. `traceId`, `signature`) alongside a context result. The Desktop Agent merges app-provided metadata with its own generated fields before delivering to the raising app. For `Channel` or `void` results, only Desktop Agent generated metadata is returned. ([#1728](https://github.com/finos/FDC3/pull/1728))
* Added FDC3 Security & Identity support, enabling applications to sign, encrypt, and validate contexts, and securely exchange user identity information, without relying on the Desktop Agent ([#1909](https://github.com/finos/FDC3/pull/1909):
  * `@experimental` standard documentation, `GetUser` intent, and `fdc3.security.*` context types for signed contexts, encrypted payloads, symmetric key exchange, and user identity.
  * `@finos/fdc3-security` reference library (JWS/JWE, anti-replay, secure-boundary handlers) with samples and tests.
  * `fdc3-example-apps` toolbox with runnable security demos (identity provider apps, Login POC, signed broadcast, encrypted channels).
  * READMEs, Glossary entries and an API spec introduction for securing inter-app communication.
* Added engines restriction to all package.json files requiring at least node 22 for all packages. ([#1926](https://github.com/finos/FDC3/pull/1926))
* Added labels and tooltips to dropdowns in the FDC3 for Web reference implementation demo. ([#1932](https://github.com/finos/FDC3/pull/1932))
* Added `fdc3.close()` API call allowing an app to request that its own window or frame be closed, with `closeRequest`/`closeResponse` DACP messages and `CloseError` enumeration ([#1918](https://github.com/finos/FDC3/pull/1918))
* Added an optional `newInstance` parameter to the `raiseIntent` and `raiseIntentForContext` API calls, allowing an app to explicitly request that a **new instance** of the target application be launched (`newInstance: true`) or that an **existing instance** be used and a new one never launched (`newInstance: false`, which rejects with `ResolveError.TargetInstanceUnavailable` if no running instance is available). Omitting the parameter (or passing `null` or `undefined`) preserves the Desktop Agent's default resolution behavior. The parameter is carried on the `raiseIntentRequest` / `raiseIntentForContextRequest` DACP payloads, implemented in the agent proxy and reference web implementation, and covered by unit and conformance tests (`RaiseIntentNewInstanceForced`, `RaiseIntentExistingInstanceRequired`, `RaiseIntentFailExistingInstanceRequired`). ([#1940](https://github.com/finos/FDC3/issues/1940))
* Added a complete DACP registration mechanism for `contextCleared` event listeners. The `AddEventListenerRequestPayload` now supports a `CONTEXT_CLEARED` event type (added to the `FDC3EventType` enum) and a required, nullable `channelId` that identifies the scope of the registration: a Channel's id for Channel-scoped listeners registered via `Channel.addEventListener`, or `null` for Desktop Agent-level listeners registered via `DesktopAgent.addEventListener` (whose scope follows the app's current User channel). Both public forms of `contextCleared` listener registration are now representable over DACP, giving the Desktop Agent enough information to route `contextClearedEvent` messages only to registered apps. Implemented in the agent proxy (Channel-scoped listeners now register over DACP rather than filtering locally) and the reference web implementation (which stores the registration scope, handles `clearContextRequest`, and emits `contextClearedEvent` to matching listeners), and covered by unit tests. ([#2164](https://github.com/finos/FDC3/issues/2164))
* Added conformance test definitions and implementations for clearing context on channels: `ACClearContext1`/`ACClearContext2` for App channels and new `UCClearContext1`/`UCClearContext2` for User channels. Each test verifies that a `contextCleared` event is delivered (carrying the correct `channelId` and `contextType`, or `null` when all types are cleared) and that `getCurrentContext` returns `null` for a cleared type. The User channel tests exercise a Desktop Agent-level `contextCleared` listener scoped to the app's current User channel. ([#2187](https://github.com/finos/FDC3/issues/2187))
* Added an optional `fdc3Version` semver range to App Directory application records, and updated the FDC3 for Web reference implementation to filter records for compatibility with the Desktop Agent's FDC3 version. ([#1965](https://github.com/finos/FDC3/pull/1965))
* Added versioned snapshots of the `fdc3-conformance` runner to the website. When a documentation version is cut, the built conformance runner is copied to `static/toolbox/<version>/fdc3-conformance` and the runner UI displays the fixed two-digit FDC3 version, mirroring the existing versioned schema hosting. The live, unversioned snapshot at `static/toolbox/fdc3-conformance` continues to display `next`. Documented where each snapshot and its App Directory are hosted in the conformance Overview. ([#2233](https://github.com/finos/FDC3/pull/2233))
* Added a separate, path-filtered Playwright contribution check that runs all non-manual conformance tests against the FDC3 for Web reference Desktop Agent, with manual and reusable workflow entry points. ([#2045](https://github.com/finos/FDC3/issues/2045))

### Changed

* Using Standard Testing Steps Project ([#1890](https://github.com/finos/FDC3/pull/1890)), removing old fdc3-testing module.
* Aligned the optional `AppProvidableContextMetadata` argument of `broadcast`, `open`, `raiseIntent` and `raiseIntentForContext` with a single canonical DACP wire representation: the `metadata` field is now **optional** in the `broadcastRequest`, `openRequest`, `raiseIntentRequest` and `raiseIntentForContextRequest` schemas and MUST be omitted (rather than sent as an empty object) when the app supplies no metadata argument. The reference proxy omits the field accordingly and no longer fabricates a `traceId` on the request — `traceId` generation (alongside `source` and `timestamp`) is the Desktop Agent's responsibility when it enriches the delivered `ContextMetadata`. The DACP documentation now distinguishes message `meta` (transport), `payload.metadata` (app-provided `AppProvidableContextMetadata`) and the enriched `ContextMetadata` produced by the Desktop Agent. It is now a normative requirement that a Desktop Agent MUST provide a `traceId` in the delivered `ContextMetadata` (forwarding an app-provided one, or generating one when absent), so receiving apps can always rely on a `traceId` being present; `ContextMetadata.traceId` is now a required property. ([#2163](https://github.com/finos/FDC3/issues/2163))
* Added `channelId` to `FDC3ContextClearedEvent.details` and all PrivateChannel event details, aligning the standard API events with existing DACP payloads and allowing channel-related events to identify their source channel. ([#2042](https://github.com/finos/FDC3/issues/2042))
* Made the DACP `getCurrentContextResponse` `context`/`metadata` relationship a normative, schema-enforced invariant: when `payload.context` is non-null, `payload.metadata` MUST be present and contain the complete `ContextMetadata` for that context; when `payload.context` is `null`, `payload.metadata` MUST be `null`. The JSON Schema now enforces this via a conditional constraint, the DACP documentation states it normatively, and the reference proxy's `getCurrentContextWithMetadata()` no longer fabricates fallback metadata (e.g. an `unknown` source or the response timestamp) — it uses the metadata guaranteed by the invariant, preserving the retained context's actual provenance. ([#2166](https://github.com/finos/FDC3/issues/2166))
* Clarified `userChannelChanged` event ordering after `joinUserChannel` in the API and Desktop Agent Communication Protocol documentation. ([#1967](https://github.com/finos/FDC3/pull/1967))
* The `context` argument of `raiseIntent` is now optional (`context?: Context | null`). Apps that only raise an intent to obtain a result no longer need to pass the `fdc3.nothing` context explicitly — when `context` is omitted (or `null`/`undefined` is passed) the Desktop Agent substitutes the `fdc3.nothing` context type, so the wire protocol is unchanged and intent listeners always receive a concrete context. This is an additive, non-breaking change for TypeScript applications. ([#1708](https://github.com/finos/FDC3/issues/1708))
* The `fdc3-agent-proxy` now enforces intent listener conflicts on the client side: `addIntentListener` and `addIntentListenerWithContext` reject with `ResolveError.IntentListenerConflict` when a new listener conflicts with an existing one for the same intent (either listener being unfiltered, or their context types overlapping). Multiple filtered listeners for the same intent with non-overlapping context types are now allowed, and the `addIntentListener`/`addIntentListenerWithContext` documentation was updated accordingly. ([#1594](https://github.com/finos/FDC3/pull/1594))
* DACP `ContextMetadata` in `api.schema.json` now allows optional `antiReplay` claims on the wire (e.g. merged into `raiseIntentResultResponse.resultMetadata`). The agent proxy and reference web implementation forward `antiReplay` from app metadata on `raiseIntent` / `raiseIntentForContext` and merge it from `intentResultRequest` metadata into the intent result delivered to the raising app. Cucumber steps and features cover `iat` / `exp` / `jti` alongside signatures. ([#1909](https://github.com/finos/FDC3/pull/1909))
* Updated "Releasing FDC3 to NPM" instructions in README to reflect the current GitHub Actions release workflow. ([#1864](https://github.com/finos/FDC3/pull/1864))
* Improved loading of example applications, fdc3-conformance and fdc3-workbench in the FDC3 for Web reference implementation demo. ([#1924](https://github.com/finos/FDC3/pull/1924))
- Hardened all CI workflows: upgraded GitHub Actions to latest major versions, pinned all action references to immutable commit SHAs, and added StepSecurity harden-runner to every job ([#1948](https://github.com/finos/FDC3/pull/1948))
- Added `min-release-age = 7` to `.npmrc` requiring packages to be at least 7 days old before resolution ([#1948](https://github.com/finos/FDC3/pull/1948))
- Added Dependabot configuration with cooldown periods and grouped minor/patch updates ([#1948](https://github.com/finos/FDC3/pull/1948))
* Merged the `api/ref/Metadata` and `api/ref/Types` documentation pages into a single `Types` page, added a Docusaurus redirect from the old Metadata URL, and updated `schema2Markdown.js` to generate links to the Types page for API type references in generated context docs. ([#2029](https://github.com/finos/FDC3/pull/2029))
* Documented `getAgent()` promise caching behaviour: subsequent calls return the cached promise (ignoring parameters), and the cache is cleared on failure to allow retries. ([#2029](https://github.com/finos/FDC3/pull/2029))
* Clarified in the Context Data overview that context types are defined in JSON Schema (source of truth) and may be represented differently in language-specific API bindings; added wire format guidance, language binding type mapping table, and links to packages and source code. ([#2029](https://github.com/finos/FDC3/pull/2029))
* Clarified the stateful nature of channels at the start of the Context Channels section and Channel API reference page, documenting that channels retain the most recent context and metadata for each type. ([#2029](https://github.com/finos/FDC3/pull/2029))
* Fixed broken links in the website: updated `schema2Markdown.js` to generate absolute links for context type cross-references (fixing chat and security subcategory links), fixed broken links in `api/spec.md`, `supported-platforms.md`, `context/spec.md`, intent pages, `Channel.md` and `desktopAgentCommunicationProtocol.md`. ([#2029](https://github.com/finos/FDC3/pull/2029))
* Documented the context-clearing messages in the Desktop Agent Communication Protocol specification: the `clearContextRequest`/`clearContextResponse` exchange and the `contextClearedEvent`, including listener registration, routing, scope and unsubscription behaviour for both Desktop Agent and Channel listeners, the meaning of `channelId` and `contextType` in each message, and message-sequence diagrams. Added a protocol-wide convention describing when an omitted optional API argument is represented by an absent field versus normalized to `null` (required-and-nullable schema fields, such as `clearContext()`'s `contextType`, are normalized to `null`). ([#2165](https://github.com/finos/FDC3/issues/2165))
* `getAgent` / WCP hello now requests FDC3 version `3.0` via `FDC3_VERSION`. Updated `@finos/cucumber-testing-steps` to `1.3.0` and removed the duplicate five-argument call step from agent-proxy IntentSteps. ([#2243](https://github.com/finos/FDC3/pull/2243))

### Removed

* Removed the deprecated App Directory v1 routes and schema definitions from the FDC3 3.0 AppD specification. ([#2094](https://github.com/finos/FDC3/issues/2094))
* Removed deprecated functions from the Desktop Agent, Channel and PrivateChannel APIs for deprecations applied in FDC3 2.0-2.2 ([#1928](https://github.com/finos/FDC3/pull/1928))
* Removed the deprecated `name` and `customConfig` properties from the App Directory `Application` record (`BaseApplication`) in the AppD specification, deprecated since FDC3 2.0. ([#1937](https://github.com/finos/FDC3/issues/1937))

### Deprecated

### Fixed

* Clarified that `fdc3.open` only waits for a launched application to initialize FDC3 when context is passed. If that application does not initialize FDC3, the call rejects with `OpenError.ApiTimeout`; if it initializes but does not add the required context listener, it rejects with `OpenError.AppTimeout`. Calls without context may resolve as soon as the application launches. The reference web implementation and conformance suite now cover this distinction. ([#2219](https://github.com/finos/FDC3/pull/2219))
* Reverted the behavior introduced by [#2219](https://github.com/finos/FDC3/pull/2219) so that `fdc3.open` always waits for the launched application to initialize FDC3, regardless of whether context is supplied. Opening a non-FDC3 application now rejects with `OpenError.ApiTimeout`, and the conformance tests that left non-FDC3 application windows open have been removed. ([#2257](https://github.com/finos/FDC3/pull/2257), fixes [#2248](https://github.com/finos/FDC3/issues/2248))
* Synced the .NET and Go API binding documentation (`website/docs/api/ref/`) with the TypeScript/JavaScript binding ahead of FDC3 3.0, fixing missing methods, parameters, types and error/event members, and removing a stale `IntentResolution.Version` field left over from its removal from the TypeScript binding ([#1170](https://github.com/finos/FDC3/pull/1170)). ([#1934](https://github.com/finos/FDC3/issues/1934), [#1935](https://github.com/finos/FDC3/issues/1935))
* Fixed several issues in the Desktop Agent Communication Protocol schemas and documentation found during a 3.0 pre-release audit: removed a phantom `addEventListenerEvent` entry from the `agentEvent` schema's type enum (no such event exists), renamed the heartbeat acknowledgement request schema file to match its own `$id`/`type` value and the `appRequest` enum, fixed several broken `pathname://` links in the DACP and Web Connection Protocol documentation (`PrivateChannel.addEventListener()`, the `Fdc3UserInterfaceMessage` schema, and `WCPConnectionStep`), removed a stray empty admonition block, and added normative wire-protocol documentation for the `addContextListener()` array-of-context-types overload and the ordering of `PrivateChannel.disconnect()`'s unsubscribe/disconnect events.
* Reverted the behavior introduced by [#2219](https://github.com/finos/FDC3/pull/2219) so that `fdc3.open` always waits for the launched application to initialize FDC3, regardless of whether context is supplied. Opening a non-FDC3 application now rejects with `OpenError.ApiTimeout`, and the conformance tests that left non-FDC3 application windows open have been removed. ([#2248](https://github.com/finos/FDC3/issues/2248))
* Decoupled heartbeat timing configuration in `DefaultFDC3Server` from the open handler timeout. ([#1678](https://github.com/finos/FDC3/issues/1678))
* Fixed a three-way inconsistency in the API specification regarding what `getCurrentContext` returns for a cleared context type. The spec now states consistently that `getCurrentContext` returns `null` for a cleared type until new context is broadcast, removing the contradictory prose that claimed an `fdc3.nothing` context (with a non-existent `subType` field) was returned instead. ([#2187](https://github.com/finos/FDC3/issues/2187))
* Fixed `fdc3-context`'s `typegen` script so that it resolves the `AppIdentifier` type referenced from `action.schema.json` via a local path to `fdc3-schema`'s `api.schema.json`, instead of relying on `quicktype` fetching it over the network from the (as yet unpublished) `$id` URL. Previously, after running `npm run clean`, `npm run build` would fail across the whole monorepo because the `fdc3-context` build silently produced an empty `generated/context` directory (the underlying `quicktype` failure was swallowed) and downstream packages could not resolve `@finos/fdc3-context`. ([#2156](https://github.com/finos/FDC3/pull/2156))
* Fixed the basic conformance version check to use the exported FDC3 version and accept newer compatible Desktop Agents. ([#1966](https://github.com/finos/FDC3/pull/1966))
* Reduced normal `getAgent` discovery console noise by ignoring unrelated `postMessage` traffic and reporting expected agent-not-found timeouts as warnings instead of errors. ([#1902](https://github.com/finos/FDC3/issues/1902))
* Prevented the FDC3 for Web reference implementation from sending channel-changed events to applications that have not registered a matching listener. ([#1806](https://github.com/finos/FDC3/issues/1806))
* Fixed an issue in conformance test AOpensBWithWrongContext, which was not correctly waiting for the timeout and was sending close messages outside of the execution of the test. Also added logging of test starts and finishes to aid debugging. ([#1933](https://github.com/finos/FDC3/pull/1933))
* Fixed the `BasicJC1` conformance test to skip user channel membership checks when `getInfo().optionalFeatures.UserChannelMembershipAPIs` is not advertised, while still validating `joinUserChannel`, `getCurrentChannel`, and `leaveCurrentChannel` when the feature is enabled. ([#1777](https://github.com/finos/FDC3/issues/1777))
* Fixed intermittent failures in the `fdc3.destructuredMethods` conformance tests caused by mock apps not yet being ready when opened, and by too short a timeout when awaiting their close confirmation. ([#2114](https://github.com/finos/FDC3/issues/2114))
* Fixed `@finos/fdc3-example-apps` SPA fallback routing for Express 5 by replacing `app.get('*')` with `app.get('/{*splat}')`, so `npx @finos/fdc3-example-apps` can start successfully. ([#2243](https://github.com/finos/FDC3/pull/2243))
* Fixed Trusted Publishing to npmjs.org after removal of `NPM_TOKEN`: strip the empty `_authToken` that `actions/setup-node` writes when `registry-url` is set, so npm can perform the OIDC exchange instead of failing the `PUT` with a misleading E404. ([#2246](https://github.com/finos/FDC3/pull/2246))
* Fixed `@finos/fdc3-schema`'s generated `BrowserTypes`/`BridgingTypes` modules pulling their entire `Convert` validation runtime (~240KB) into every consumer's bundle, even ones that only call `getAgent()`. The `Convert` class, its quicktype runtime helpers, and the `isValid<X>` predicates that depend on it are now generated into separate `BrowserTypesValidation`/`BridgingTypesValidation` modules; a new, leaner `BrowserTypesCore`/`BridgingTypesCore` export carries just the message-type interfaces and fast `is<X>` predicates, and `fdc3-get-agent`, `fdc3-agent-proxy` and `fdc3-web-impl` now import that directly instead of the full `BrowserTypes`/`BridgingTypes` namespace. `BrowserTypes`/`BridgingTypes` themselves are unchanged - still a full compatibility barrel re-exporting everything (types, fast predicates, `Convert`, `isValid<X>`) - so no existing code needs to change. All four namespaces (`BrowserTypes`, `BrowserTypesCore`, `BrowserTypesValidation`, and the `Bridging` equivalents) are exported from both `@finos/fdc3-schema` and `@finos/fdc3`. Also added `"sideEffects": false` to all `@finos/*` packages. Reduces a minimal `getAgent()`-only bundle from ~188KB to ~67KB minified (~27KB to ~15KB gzipped), with zero change for consumers still importing the full `BrowserTypes`/`BridgingTypes`. ([#1901](https://github.com/finos/FDC3/issues/1901))
* Fixed the FDC3 for Web reference implementation to advertise FDC3 3.0 consistently through `getInfo()` and both Web Connection Protocol handshake paths, allowing it to pass the FDC3 3.0 conformance version check. ([#2263](https://github.com/finos/FDC3/issues/2263))
* Fixed mock-app cleanup in conformance tests to track how many mock apps each test actually opened (via a new `MockAppTracker` utility) instead of relying on hard-coded per-test exclusion lists or fixed acknowledgement counts, fixing cleanup timeouts and some under-closed multi-instance tests across the app-channel, user-channel, open, metadata, intent, raiseIntent and destructured-method test suites. Also retried the mock app `closeWindow` broadcast once if not all acknowledgements arrive in time, reducing flakiness from occasional missed/delayed close confirmations, and fixed the conformance test runner's custom reporter to stop silently swallowing failures raised from `afterEach`/`beforeEach` cleanup hooks (these were counted in the failure tally but never shown). ([#2263](https://github.com/finos/FDC3/issues/2263))
* Bumped `@cucumber/cucumber` to `^13.3.0` in `fdc3-agent-proxy`, `fdc3-get-agent` and `fdc3-web-impl` (previously split between `^11.3.0` and `^13.2.1`), resolving a moderate `uuid` buffer-bounds-check vulnerability pulled in transitively via `@cucumber/messages`/`@cucumber/gherkin`. ([#2273](https://github.com/finos/FDC3/pull/2273))
* Bumped `mocha` to `^12.0.3` in `fdc3-conformance`, resolving a high-severity `diff` denial-of-service vulnerability (ReDoS in `parsePatch`/`applyPatch`) pulled in transitively via `mocha`'s bundled `diff` dependency. ([#2273](https://github.com/finos/FDC3/pull/2273))
* Migrated `fdc3-security` from Jest to Vitest, aligning it with the test tooling used by every other package in the monorepo. This removes `jest`, `ts-jest`, `jest-junit` and `@types/jest`, eliminating the `babel-plugin-istanbul` → `@istanbuljs/load-nyc-config` → `js-yaml` → `argparse` → `sprintf-js` dependency chain entirely (a moderate denial-of-service vulnerability in `sprintf-js` via unbounded precision specifiers) rather than merely avoiding it via the package's existing `coverageProvider: 'v8'` setting. ([#2273](https://github.com/finos/FDC3/pull/2273))
* Corrected the FDC3 3.0 array-based `addContextListener` conformance tests and documentation: `null` is a wildcard only when passed directly, while empty arrays and arrays containing non-string elements reject with `ChannelError.InvalidArguments`. The agent proxy now uses the standardized error consistently. ([#2275](https://github.com/finos/FDC3/pull/2275))

## [npm v2.2.3] - 2026-04-15

### Fixed

* Fixed `addEventListener` callback receiving the raw `channelChangedEvent` wire message instead of a properly structured `FDC3ChannelChangedEvent` when a user leaves a channel or when the `currentChannelId` field is used in place of the deprecated `newChannelId` field. ([#1870](https://github.com/finos/FDC3/pull/1870))

## [npm v2.2.2] - 2026-04-13

### Added

* Added a notes field to Trade type ([#1563](https://github.com/finos/FDC3/pull/1563))
* Added a notes field to Order and Product types ([#1597](https://github.com/finos/FDC3/pull/1597))
* Added dynamic intent listener support to the reference Desktop Agent implementation ([#1613](https://github.com/finos/FDC3/pull/1613))
* Ported FDC3 Conformance Project as-is into the FDC3 Monorepo, just including minimal fixes for typescript compilation. ([#1576](https://github.com/finos/FDC3/pull/1576))
* Added Conformance tests for FDC3 2.2 ([#1586](https://github.com/finos/FDC3/pull/1586))
* Added custom mocha test runner for conformance tests to better display test progress. ([#1769](https://github.com/finos/FDC3/pull/1769))
* Added support for arrays of context types in `addContextListener` methods across DesktopAgent, Channel, and PrivateChannel interfaces. This allows applications to listen for multiple specific context types with a single listener registration, improving code conciseness and performance. The array may contain `null` to listen for all context types in addition to specific types. ([#1646](https://github.com/finos/FDC3/issues/1646))

### Changed

* Replaced the webpack build in `toolbox/fdc3-conformance` with a Vite build to align with other packages. ([#1830](https://github.com/finos/FDC3/issues/1830))
* Converted the standalone app-directory specification test from `src/app-directory/specification/test/` into a test that runs as part of CI. ([#1720](https://github.com/finos/FDC3/pull/1720))
* Fix for channel change listeners not sending addEventListenerRequests ([#1606](https://github.com/finos/FDC3/pull/1606))
* When adding a listener on the current channel, the payload.channelId should be null ([#1611](https://github.com/finos/FDC3/pull/1611))
* Increased FDC3 Conformance Test WindowCloseWaitTime to 2000 (from 1000). ([#1586](https://github.com/finos/FDC3/issues/1586))
* Enhanced method binding for FDC3 API objects to support destructuring. All public methods of `Channel`, `PrivateChannel`, and `IntentResolution` objects are now properly bound to their instances using `.bind(this)` in their constructors. ([#1645](https://github.com/finos/FDC3/issues/1645))
* Changed fdc3-web-impl to not deliver broadcast messages back to the sending application, as recommended (SHOULD) in the Standard. [#1749](https://github.com/finos/FDC3/pull/1749)
* Removed version number prefix from conformance test names and implementation to simplify future maintenance. ([#1726](https://github.com/finos/FDC3/pull/1726))
* Updated workbench from MUI 4 to MUI 5 ([#1714](https://github.com/finos/FDC3/pull/1714))
* Modernized and standardised eslint configuration in all packages. ([#1823](https://github.com/finos/FDC3/pull/1823))
* Reduced log messages in fdc3-web-impl to the debug level and removed logging of all messages recevied in the BroadcastHandler. ([#1851](https://github.com/finos/FDC3/pull/1851))

### Fixed

* Added support for passing `originatingApp` metadata to context listeners in `fdc3-agent-proxy` and `fdc3-web-impl`, matching the `ContextMetadata` spec for `addContextListener` callbacks. ([#1819](https://github.com/finos/FDC3/pull/1819))
* Corrected /toolbox/fdc3-for-web/demo to only use MessagePort communication when 'Parent Post-Message' selected in the demo. ([#1695](https://github.com/finos/FDC3/pull/1695))
* Corrected the property set in WCP1Hello by getAgent that indicates whether an intent resolver is needed. ([#1684](https://github.com/finos/FDC3/issues/1684))
* Added unit tests to the fdc3-context package for validating context examples are valid schema.
* Reverted schema of `fdc3.timeRange` context type back to use anyOf in place of oneOf for the `startTime` and `endTime` property combinations.  This will allow existence of one of either, or both, and pass schema validation.  When defined with oneOf, validation would fail due to multiple entries being valid and it could not identify which to apply. ([#1592](https://github.com/finos/FDC3/issues/1592))
* Reverted schema of `fdc3.interaction` context type back to use anyOf in place of oneOf for the `interactionType` property.  Since it could be a string enum or a string, validation could not differentiate. ([#1598](https://github.com/finos/FDC3/issues/1598))
* Fixed `fdc3.timeRange` context example to use correctly formatted dateTime. ([#1599](https://github.com/finos/FDC3/issues/1599))
* Removed broken sourcemaps from npm package output ([#1589](https://github.com/finos/FDC3/issues/1589))
* Fixed the `fdc3-commonjs` build to include `d.ts` files and corrects the config for easier consumption in different environments. ([#1694](https://github.com/finos/FDC3/issues/1694))
* Updated .NET API documentation for IListener.Unsubscribe to be async for 2.2 and current. ([#1690](https://github.com/finos/FDC3/pull/1690))
* Fix for channel change listeners not sending addEventListenerRequests ([#1606](https://github.com/finos/FDC3/pull/1606))
* Fix to ensure that Adding A Channel Change Event Listener Doesn't Send addEventListenerRequest - Conformance 2.2 ([#1606](https://github.com/finos/FDC3/pull/1606))
* Updated Conformance tests to allow agents that fully qualify app Ids (as recommended in the Standard) to pass the conformance tests ([#1767](https://github.com/finos/FDC3/pull/1767))
* Fixed import file extensions and module type to be esm module compliant ([#1677](https://github.com/finos/FDC3/pull/1677))
* Added mising context types to types and enums in. ContextTypes.ts and implemented tests to ensure they stay in sync with the fdc3-context package ([#1796](https://github.com/finos/FDC3/pull/1796))
* Allowed retrieval of User channels as App channels via getOrCreateChannel and getCurrentChannel in fdc3-web-impl. ([#1835](https://github.com/finos/FDC3/pull/1835))
* Corrected description of UCBasic3 in the fdc-conformance framework implementation. ([#1823](https://github.com/finos/FDC3/pull/1823))
* Fixed a race condition in fdc3-workbench's context store which caused the context listeners on user channels to miss replay of current context in some cases. ([#1823](https://github.com/finos/FDC3/pull/1823))
* Fixed lint in the fdc3-workbench implementation. ([#1823](https://github.com/finos/FDC3/pull/1823))
* Stopped fdc3-workbench flagging FDC3 version 2.2 as unsupported. ([#1841](https://github.com/finos/FDC3/pull/1841))
* Resolved vulnerable dependencies (esbuild, serialize-javascript, elliptic) and consolidated shared devDependencies to simplify future maintenance. ([#1841](https://github.com/finos/FDC3/pull/1841))
* Fixed the lack of handling of WCP6Disconnect messages in MessagePort example in the FDC3 Web reference implementation. ([#1854](https://github.com/finos/FDC3/pull/1854))
* Fixed handling of DesktopAgents that start apps joined to a user channel by the agent-proxy by retrieving the current user channel on start-up. ([#1858](https://github.com/finos/FDC3/pull/1858))
* Fixed a race condition in `DefaultChannelSupport` initialization where the current user channel was retrieved asynchronously without being awaited, which could cause apps started on a user channel by the Desktop Agent to miss their initial channel assignment. ([#1858](https://github.com/finos/FDC3/pull/1858))

## [FDC3 Standard 2.2](https://github.com/finos/FDC3/compare/v2.1..v2.2) - 2025-03-12

### Added

* Added clarification that `id` field values SHOULD always be strings to context schema definition (a restriction that can't easily be represented in the generated types). ([#1149](https://github.com/finos/FDC3/pull/1149))
* Added requirement that Standard versions SHOULD avoid the use unions in context and API definitions wherever possible as these can be hard to replicate and MUST avoid unions of primitive types as these can be impossible to replicate in other languages. ([#120](https://github.com/finos/FDC3/pull/1200))
* Added `addEventListener` to the `DesktopAgent` API to provide support for event listener for non-context and non-intent events, including a `userChannelChanged` event ([#1207](https://github.com/finos/FDC3/pull/1207))
* Added an `async` `addEventListener` function to the `PrivateChannel` API to replace the deprecated, synchronous `onAddContextListener`, `onUnsubscribe` and `onDisconnect` functions and to keep consistency with the DesktopAgent API. ([#1305](https://github.com/finos/FDC3/pull/1305))
* Added reference materials and supported platforms information for FDC3 in .NET via the [finos/fdc3-dotnet](https://github.com/finos/fdc3-dotnet) project. ([#1108](https://github.com/finos/FDC3/pull/1108))
* Specifications for getAgent() and Browser-Resident Desktop Agents. ([#1191](https://github.com/finos/FDC3/pull/1191))
* Specification for Preload Desktop Agents. This content was previously in the supported platforms section. It had been revised and amended to include recommended behavior related to the new validateAppIdentity() function. ([#1191](https://github.com/finos/FDC3/pull/1191))
* Typescript definitions for getAgent() and related types. ([#1191](https://github.com/finos/FDC3/pull/1191))
* Typescript definitions for Desktop Agent Communication Protocol (DACP). These constitute the internal "wire protocol" that the "@finos/fdc3" library uses to communicate with Browser-Resident DAs. ([#1191](https://github.com/finos/FDC3/pull/1191))
* Typescript definitions for Web Connection Protocol (WCP). These constitute the messages used to establish connectivity between "@finos/fdc3" and a Browser-Resident DA. ([#1191](https://github.com/finos/FDC3/pull/1191))
* Added support for broadcast actions to the `fdc3.action` context type, allowing an Action to represent the broadcast of a specified context to an app or user channel. ([#1368](https://github.com/finos/FDC3/pull/1368))
* Added utility functions `isStandardContextType(contextType: string)`, `isStandardIntent(intent: string)`,`getPossibleContextsForIntent(intent: StandardIntent)`. ([#1139](https://github.com/finos/FDC3/pull/1139))
* Added support for event listening outside of intent or context listnener. Added new function `addEventListener`, type `EventHandler`,  enum `FDC3EventType` and interfaces `FDC3Event` and `FDC3ChannelChangedEvent`. ([#1207](https://github.com/finos/FDC3/pull/1207))
* Added new `CreateOrUpdateProfile` intent. ([#1359](https://github.com/finos/FDC3/pull/1359))
* Added conformance tests into the FDC3 API documentation in the current version and back-ported into 2.0 and 2.1. Removed outdated 1.2 conformance tests (which are preserved in the older 2.0 and 2.1 versions). ([#1417](https://github.com/finos/FDC3/pull/1417)).
* Added conformance tests to documentation for features introduced in FDC3 2.2 (`fdc3.addEventListener`, `PrivateChannel.addEventListener` and `getAgent`). ([#1425](https://github.com/finos/FDC3/pull/1425))
* Added separate `fdc3-commonjs` module for compatibility with older projects that use CommonJS. ([#1452](https://github.com/finos/FDC3/pull/1452))
* Added testing policy to [Contributing](CONTRIBUTING) page to address ([810](https://github.com/finos/FDC3/issues/810))
* Added the ability to control logging to the JS console from getAgent() and the DesktopAgentProxy via arguments to getAgent(). ([#1495](https://github.com/finos/FDC3/pull/1495))
* Added the ability for a browser-based DesktopAgent to control the timeouts used in the DesktopAgentProxy when making calls to it, via properties in WCP3Handshake message. ([#1497](https://github.com/finos/FDC3/pull/1497))
* Added .NET docs for Events to API reference. ([#1441](https://github.com/finos/FDC3/pull/1441))
* Setup package publishing for mono-repo packages. ([#1520](https://github.com/finos/FDC3/pull/1520))
* Implementation PR for FDC3 for the Web ([#896](https://github.com/finos/FDC3/pull/896))
  * resolves ([#1209](https://github.com/finos/FDC3/issues/1209))
  * resolves ([#1297](https://github.com/finos/FDC3/issues/1297))
  * resolves ([#1429](https://github.com/finos/FDC3/issues/1429))
  * resolves ([#1430](https://github.com/finos/FDC3/issues/1430))
  * resolves ([#1431](https://github.com/finos/FDC3/issues/1431))
  * resolves ([#1432](https://github.com/finos/FDC3/issues/1432))
  * resolves ([#1433](https://github.com/finos/FDC3/issues/1433))
  * resolves ([#1468](https://github.com/finos/FDC3/issues/1468))
  * resolves ([#810](https://github.com/finos/FDC3/issues/810))
  * resolves ([#832](https://github.com/finos/FDC3/issues/832))
  * resolves ([#1487](https://github.com/finos/FDC3/issues/1487))
  * resolves ([#1488](https://github.com/finos/FDC3/issues/1488))
* Adjusted reference Desktop Agent implementation for FDC3 for Web to open a new app instance when raiseIntent is called with an appId but no instanceId ([#1556](https://github.com/finos/FDC3/pull/1556))
* Added `addIntentListenerWithContext` to `DesktopAgent` and implemented it in `DesktopAgentProxy`. Added an optional `contextTypes` field to the `addIntentListenerRequest` DACP message and handling of it in the reference Desktop Agent implementation (`@finos/fdc3-web-impl`) so that listeners are only invoked for matching context types during intent resolution and delivery. Added documentation in `DesktopAgent.md` and the Desktop Agent Communication Protocol spec, plus Cucumber test coverage in both `@finos/fdc3-agent-proxy` and `@finos/fdc3-web-impl`. Workbench updated to expose the new API.

### Changed

* `window.fdc3` is now an optional property and may or may not be defined. Applications should now use `getAgent()` as the recommended way of retrieving a reference to the FDC3 API. ([#1386](https://github.com/finos/FDC3/pull/1386))
* `Listener.unsubscribe()` was made async (the return type was changed from `void` to `Promise<void>`) for consistency with the rest of the API. ([#1305](https://github.com/finos/FDC3/pull/1305))
* Added reference materials and supported platforms information for FDC3 in .NET via the [finos/fdc3-dotnet](https://github.com/finos/fdc3-dotnet) project. ([#1108](https://github.com/finos/FDC3/pull/1108))
* The supported platforms page in the FDC3 documentation was moved into the API section as the information it provides all relates to FDC3 Desktop Agent API implementations. ([#1108](https://github.com/finos/FDC3/pull/1108))
* FDC3 apps are now encouraged to instantiate their FDC3 interface (DesktopAgent) using the `getAgent()` function provided by the `@finos/fdc3` module. This will allow apps to interoperate in either traditional Preload DAs (i.e. Electron) as well as the new Browser-Resident DAs. ([#1191](https://github.com/finos/FDC3/pull/1191))
* `ContextType` and `Intent` (`string`) types were created for use in DesktopAgent API signatures - they are unions of standardized values and `string`, enabling autocomplete/IntelliSense in IDEs when working with the FDC3 API. ([#1139](https://github.com/finos/FDC3/pull/1139))
* SessionStorage use by `getAgent` was updated to scope the stored data by `window.name` and the app's `identityUrl`. ([#1442](https://github.com/finos/FDC3/pull/1442))
* FDC3 Workbench updated to use `getAgent()` rather than `fdc3Ready()`

### Deprecated

* Made `IntentMetadata.displayName` optional as it is deprecated. ([#1280](https://github.com/finos/FDC3/pull/1280))
* Deprecated `PrivateChannel`'s synchronous `onAddContextListener`, `onUnsubscribe` and `onDisconnect` functions in favour of an `async` `addEventListener` function consistent with the one added to `DesktopAgent` in #1207. ([#1305](https://github.com/finos/FDC3/pull/1305))
* The `ContextTypes` and `Intents` enums were deprecated in favour of the new ContextType and Intent unions. ([#1139](https://github.com/finos/FDC3/pull/1139))

### Fixed

* Spin off fileAttachment into its own schema, and correct related examples ([1255](https://github.com/finos/FDC3/issues/1255))
* Added missing `desktopAgent` field to ImplementationMetadata objects returned for all agents connect to a DesktopAgent bridge in Connection Step 6 connectAgentsUpdate messages and refined the schema used to collect this info in step 3 handshake. ([#1177](https://github.com/finos/FDC3/pull/1177))
* Removed the `version` field from `IntentResolution` as there are no version fields for intents in the FDC3 API definitions and hence the field has no purpose. ([#1170](https://github.com/finos/FDC3/pull/1170))
* Fixed error in the Client-side example from `PrivateChannel` and `addIntentListener` by correcting `id.symbol` to `id.ticker` to align with the `fdc3.instrument` context. ([#1314](https://github.com/finos/FDC3/pull/1314))
* Added missing `resultType` argument to `findIntent` agent request in the Bridging Schema. ([#1154](https://github.com/finos/FDC3/pull/1154))
* Added missing `resultType` argument to `findIntentByContext` agent request in the Bridging Schema. ([#1212](https://github.com/finos/FDC3/pull/1212))
* Added missing id and name fields from the context base schema to respective context schemas (`Contact`, `ContactList`, `Country`, `InstrumentList`, `OrderList`, `Organization`, `Portfolio`, `Position`, `TradeList`). ([#1360](https://github.com/finos/FDC3/pull/1360))
* Revised FDC3 charter to include well-known language from the FDC3 introduction, better describe FDC3's scope, focus on financial applications, update application types, etc. ([#1079](https://github.com/finos/FDC3/pull/1079))
* Ensured that `PrivateChannelEvent` extends `ApiEvent` in both sourcecode and documentation. ([#1474](https://github.com/finos/FDC3/pull/1474))
* Standardized prettier config for fdc3-workbench with other packages. ([#1520](https://github.com/finos/FDC3/pull/1520))
* Ensured that user channel changes made by the DA without a call to joinUserChannel (i.e. those driven by an external channel selector) are applied by the Desktop Agent Proxy. ([#1541](https://github.com/finos/FDC3/pull/1541))
* Ensured that the FDC3 Workbench and apps like it that are migrated to getAgent will still work with FDC3 1.2 Preload-based DAs by not requiring appMetadata properties to be present in getInfo() responses. ([#1550](https://github.com/finos/FDC3/pull/1550))
* Bound all DesktopAgentProxy functions to enable destructuring. ([#1550](https://github.com/finos/FDC3/pull/1550))
* Fixed polyfill of node.js JS modules in fdc3-workbench. ([#1550](https://github.com/finos/FDC3/pull/1550))

## [npm v2.1.1] - 2024-06-28

### Fixed

* Corrected inconsistent camel-casing of the `fdc3.timeRange` context type which appeared as `fdc3.timerange` in a number of places. ([#1240](https://github.com/finos/FDC3/pull/1240))
* Corrected an error in the `fdc3.TransactionResult` schema which resulted in the `message` property being omitted from the generated TypeScript types for it. ([#1251](https://github.com/finos/FDC3/pull/1251))

## [FDC3 Standard 2.1](https://github.com/finos/FDC3/compare/v2.0..v2.1) - 2023-09-13

### Added

* Added `CreateInteraction` intent. To be used when a user wants to record an interaction into a system.  New context `Interaction` also introduced. An interaction might be a call, IM, email, a meeting (physical or virtual) or the preparation of some specialist data. ([#747](https://github.com/finos/FDC3/pull/747))
* Added `TransactionResult` context. A context type representing the result of a transaction initiated via FDC3. Its purpose is to provide a status and message (where needed) for the transaction and MAY wrap a returned context object. ([#761](https://github.com/finos/FDC3/pull/761))
* Added a `MalformedContext` error to the `OpenError`, `ChannelError` and `ResolveError` enumerations, to be used when `broadcast`, `open`, `findIntents`, `raiseIntents`, and other related functions are passed an invalid context Object. ([#972](https://github.com/finos/FDC3/pull/972))
* Added error examples to the /v2 App Directory API routes ([#973](https://github.com/finos/FDC3/pull/973))
* Added a `SendChatMessage` intent to be used when a user wants to send a message to an existing chat room. ([#794](https://github.com/finos/FDC3/pull/794))
* Added a context type representing a chat message (`fdc3.chat.message`). ([#794](https://github.com/finos/FDC3/pull/794))
* Added a context type representing a chat room (`fdc3.chat.room`). ([#794](https://github.com/finos/FDC3/pull/794))
* Added a chat `Message` type in order to describe messages with rich content and attachments. ([#779](https://github.com/finos/FDC3/pull/779))
* Added an `Action` type, encapsulating either a `Context` or the association of a `Context` with an `Intent` inside another object.  ([#779](https://github.com/finos/FDC3/pull/779))
* Added a `ViewChat` Intent to be used when a user wants to open an existing chat room. ([#796](https://github.com/finos/FDC3/pull/796))
* Added a `ViewMessages` intent to be used when a user wants to search and see a list of messages. ([#797](https://github.com/finos/FDC3/pull/797))
* Added a context type representing a ChatSearchCriteria (`fdc3.chat.searchCriteria`). ([#797](https://github.com/finos/FDC3/pull/797))
* Added an indication that applications, that can be launched to receive intents or context via a raised intent or open with context, SHOULD add their context or intent listeners via the API within 15 seconds, and that Desktop Agents MUST allow at least a 15 second timeout for them to do so, and MAY set a longer timeout  ([#987](https://github.com/finos/FDC3/pull/987))
* Added [@experimental](https://fdc3.finos.org/docs/fdc3-compliance#experimental-features) `Order`, `OrderList`, `Product`, `Trade` & `TradeList` context types. ([#1021](https://github.com/finos/FDC3/pull/1021))
* Added Agent Bridging as an [@experimental](https://fdc3.finos.org/docs/fdc3-compliance#experimental-features) 5th part of the FDC3 Standard. ([#968](https://github.com/finos/FDC3/pull/968))
* Added a description of the standards use of JSON Schema to define context types and Bridging messages. ([#1020](https://github.com/finos/FDC3/pull/1020))
* Documentation for standardized Context types was added to their JSON Schema files and TypeScript interfaces generated from them, so that they may act as a 'single source of truth' for Context definitions. ([#1020](https://github.com/finos/FDC3/pull/1020))

### Changed

* Updated definition of the `ChatInitSettings` context type to use the new `Message` type.  ([#779](https://github.com/finos/FDC3/pull/779))
* Updated the `StartChat` intent to return a reference to the room. ([#794](https://github.com/finos/FDC3/pull/794))
* Updated definition of the `Instrument` context type to include optional market identifiers ([#819](https://github.com/finos/FDC3/pull/819))
* Corrected API functions and object types to always use `string` instead of `String` ([#924](https://github.com/finos/FDC3/pull/924))
* Updated definition of the `otherConfig` element of the `Chart` context type from an Object to an array of Contexts as this allows the `type` of each additional item of config to be examined before it is used ([#985](https://github.com/finos/FDC3/pull/985))
* Corrected the appD `interop.appChannels` metadata to use an `id` field to identify channels, rather than `name` ([#981](https://github.com/finos/FDC3/pull/981))
* The App Directory OpenAPI schema was converted from YAML to JSON Schema, containing the same definitions. ([#1035](https://github.com/finos/FDC3/pull/1035))
* Switched to union types (from enums) for constrained string values in generated source files as they provide better type checking and cross-compatibility of types. ([#1093](https://github.com/finos/FDC3/pull/1093))

### Deprecated

* Deprecated the `name` field in AppD records, to match the deprecation of API signatures and metadata objects using `name` (see [#722](https://github.com/finos/FDC3/pull/722)) in 2.0. ([#928](https://github.com/finos/FDC3/pull/928))
* Deprecated `IntentMetadata.displayName` and the appD record's `interop.intents.listensFor[].displayName` field in favor of using intent names for display (which are required to be recognizable) as it can be set differently for each application in the appD ([#926](https://github.com/finos/FDC3/pull/926))
* Deprecated the `customConfig` field in an AppD record due to the lack of a standard API to retrieve it. To be replaced with an `applicationConfig` element with a Desktop Agent API call to retrieve it in a future version (see [#1006](https://github.com/finos/FDC3/issues/1006) for more details). Also deprecates the `customCOnfig` element of an Intent configuration due to a lack of documented use cases. ([#982](https://github.com/finos/FDC3/pull/982))

### Fixed

* Removed the union type for the `ChatMessage` context, which caused issues for languages not having union types. This is a breaking change (made before the final version of 2.1 is released).
* Corrected chatInitSettings context schema to incorporate the Context schema. ([#869](https://github.com/finos/FDC3/pull/869))
* Corrected schema syntax in chatInitSettings and renamed the `public` property to `isPublic` (as `public` is a reserved keyword in javascript). ([#875](https://github.com/finos/FDC3/pull/875))
* Further clarified the difference between the behavior of User channels and other channel types on joinUserChannel/addContextListener. ([#971](https://github.com/finos/FDC3/pull/971))
* Clarified description of the behavior of `IntentResolution.getResult()` when the intent handler returned void (which is not an error). ([#1004](https://github.com/finos/FDC3/pull/1004))
* An error was fixed in the appD schema where launch details sub-schemas were combined with `oneOf`, rather than `anyOf`. This causes validation errors for web or online native apps as their details elements overlap on a `url` field. ([#1034](https://github.com/finos/FDC3/pull/1034))
* The appD `icon` and `screenshot` sub-schemas were updated to require the `src` value is set and restrict additional values, ensuring that common mistakes (such as using a `url` rather than `src` field are caught by the schemas when used to validate). ([#1037](https://github.com/finos/FDC3/pull/1037))
* Linting, spell checking other corrections were applied to markdown syntax throughout the FDC3 documentation ([#1032](https://github.com/finos/FDC3/pull/1032))
* Corrected bad example URLs in the App Directory overview/discovery page in the current and past versions as they did not agree with the paths provided in the API specification and OpenAPI schema.  ([#1060](https://github.com/finos/FDC3/pull/1060))

## [npm v2.0.3] - 2023-05-31

### Changed

* Applied missing `readonly` tags to `ImplementationMetadata.optionalFeatures` sub-properties. ([#1008](https://github.com/finos/FDC3/pull/1008))

## [npm v2.0.2] - 2023-05-24

### Changed

* Removed source files from the NPM module as they are not necessary, increase the bundle size and include POM files that lack license info, causing issues for enterprise onboarding. ([#999](https://github.com/finos/FDC3/pull/999))

## [FDC3 Standard 2.0](https://github.com/finos/FDC3/compare/v1.2..v2.0) - 2022-07-01

### Added

* Definition of the `icons` property of `AppMetadata`, based on PWA icon spec ([#319](https://github.com/finos/FDC3/pull/319))
* Added support for raiseIntent without a context via the addition of the `fdc3.nothing` context type ([#375](https://github.com/finos/FDC3/pull/375))
* Added [**FDC3 Workbench**](https://fdc3.finos.org/toolbox/fdc3-workbench/), an FDC3 API developer application ([#457](https://github.com/finos/FDC3/pull/457))
* Added advice on how to `broadcast` complex context types, composed of other types, so that other apps can listen for both the complex type and simpler constituent types ([#464](https://github.com/finos/FDC3/pull/464))
* Added the ability to return data from an intent, via the addition of an IntentHandler type and a `getResult()` to IntentResolution, both of which return a Promise of a Context object. ([#495](https://github.com/finos/FDC3/pull/495))
* Added a field to specify the Context type that intent can return to the AppD Application schema and extended the findIntent API calls to be able to use it for resolution. ([#499](https://github.com/finos/FDC3/pull/499))
* Added the ability to return a Channel from an intent (via the `IntentResult` type), resolver support for intents that return Channels and the concept of PrivateChannels. ([#508](https://github.com/finos/FDC3/pull/508))
* Added error `UserCancelled` to the `ResolveError` enumeration to be used when user closes the resolver UI or otherwise cancels resolution of a raised intent ([#522](https://github.com/finos/FDC3/pull/522))
* Added `IntentDeliveryFailed` to the `ResolveError` enumeration to be used when delivery of an intent and context to a targeted app or instance fails. ([#601](https://github.com/finos/FDC3/pull/601))
* Added an `instanceId` (and optional `instanceMetadata`) field to `AppMetadata` allowing it to refer to specific app instances and thereby supporting targeting of intents to specific app instances. Also added a `findInstances()` function to the desktop agent and `TargetAppUnavailable` and `TargetInstanceUnavailable` Errors to the `ResolveError` enumeration. ([#509](https://github.com/finos/FDC3/pull/509))
* Added a References and Bibliography section to the Standard's documentation to hold links to 'normative references' and other documentation that is useful for understanding the standard ([#530](https://github.com/finos/FDC3/pull/530))
* Added a Trademarks page to website to acknowledge trademarks used within the Standard not owned by FINOS or the Linux Foundation ([#534](https://github.com/finos/FDC3/pull/534))
* Added details of FDC3's existing versioning and deprecation policies to the FDC3 compliance page ([#539](https://github.com/finos/FDC3/pull/539))
* Added a new experimental features policy, which exempts features designated as experimental from the versioning and deprecation policies, to the FDC3 compliance page ([#549](https://github.com/finos/FDC3/pull/549))
* Added a recommended set of user channel definitions to the API docs and typescript sources ([#727](https://github.com/finos/FDC3/pull/727))
* Added the optional exposure of originating app metadata to messages received via `addContextListener` and `addIntentListener` via the new `ContextMetadata` type. ([#725](https://github.com/finos/FDC3/pull/725))
* Added the current app's `AppMetadata` to the `ImplementationMetadata` returned by `fdc3.getInfo()` allowing an app to retrieve its own metadata, according to the Desktop Agent ([#726](https://github.com/finos/FDC3/pull/726))
* Added a context type representing a range of time (`fdc3.timeRange`). ([#706](https://github.com/finos/FDC3/pull/706))
* Added a context type representing a Currency (`fdc3.currency`). ([#708](https://github.com/finos/FDC3/pull/708))
* Added a context type representing the price and value of a holding (`fdc3.valuation`). ([#709](https://github.com/finos/FDC3/pull/709))
* Added a context type representing a Chart (`fdc3.chart`). ([#715](https://github.com/finos/FDC3/pull/715))
* Added a context type `ChatInitSettings` to initialize a chat creation with new optional parameters ([#620](https://github.com/finos/FDC3/pull/620))
* Added guide on how to submit a new Intent. ([#624](https://github.com/finos/FDC3/pull/624))
* Added a `ViewResearch` Intent to be used when a user wants to see the latest research on a particular stock ([#623](https://github.com/finos/FDC3/pull/623))
* Added a `ViewProfile` intent, which supersedes the `ViewContact` intent which is deprecated. ([#619](https://github.com/finos/FDC3/pull/619))
* Added a `ViewInteractions` intent to be used when a user wants to see the latest interactions (calls, meetings, conferences, roadshows) on a particular stock or with an individual or organization. ([#625](https://github.com/finos/FDC3/pull/625))
* Added a `ViewOrders` intent to be used when a user wants to see the order history of an individual, an institution or of a particular instrument. ([#672](https://github.com/finos/FDC3/pull/672))
* Added a `StartEmail` intent and `fdc3.email` context type to be used to initiate an email with a contact or list of contacts provided as part of the context. ([#632](https://github.com/finos/FDC3/pull/632))
* Added a definition for "app directory record" to the FDC3 glossary to be used to refer to a single appD record ([#658](https://github.com/finos/FDC3/pull/658))
* Added `/v2/` paths to the AppD's specification, allowing a single implementation to support serving both FDC3 v1.2 and v2.0 application records, enabling simpler migration ([#666](https://github.com/finos/FDC3/pull/666))
* Added a `moreInfo` URL field to AppD application records to enable linking to a web page with more information on an app ([#669](https://github.com/finos/FDC3/pull/669))
* Added `lang` field to AppD application records to specify the primary language of an app and its appD record. ([#670](https://github.com/finos/FDC3/pull/670))
* Added `localizedVersions` field to AppD application records to support localized versions of descriptive fields in the app records and alternative launch details for localized versions of the applications themselves. ([#670](https://github.com/finos/FDC3/pull/670))
* Added `type` and `details` elements to AppD application records to support vendor-agnostic launch details for both web and native apps ([#671](https://github.com/finos/FDC3/pull/671))
* Added `categories` field and recommended categories list to AppD application records to enable category based browsing of AppDs ([#673](https://github.com/finos/FDC3/pull/673))
* Added an `interop` field to AppD application records, replacing the `intents` field, to more fully describe an app's use of FDC3 and enable search for apps that 'interoperate' with a selected app ([#697](https://github.com/finos/FDC3/pull/697))
* Added `AppIdentifier` type, which is a new parent of `AppMetadata` and clarifies required fields for API call parameters which now prefer `appId` and `instanceId` over `name` ([#722](https://github.com/finos/FDC3/pull/722))
* Added a `getAppMetadata()` function to the desktop agent that can be used to retrieve the full `AppMetadata` for an `AppIdentifier` and reduced types such as `IntentResolution.source` and `ContextMetadata.source` from `AppMetadata` to `AppIdentifier` to clarify what fields a developer can rely on and that they should manually retrieve the full `AppMetadata` when they need it for display purposes. ([#751](https://github.com/finos/FDC3/pull/751))

### Changed

* Consolidated `Listener` documentation with other types ([#404](https://github.com/finos/FDC3/pull/404))
* Updated definition of the `Position` context type to support negative (short) positions ([#419](https://github.com/finos/FDC3/pull/419))
* Upgraded web access statements from SHOULD to MUST in the API specification ([#440](https://github.com/finos/FDC3/pull/440))
* Updated copyright notices ([#467](https://github.com/finos/FDC3/pull/467))
* Adjusted wording in API spec and documentation to acknowledge the possibility of methods of intent resolution other than a resolver UI ([#461](https://github.com/finos/FDC3/pull/461))
* Replaced 'System channels' with 'User channels' throughout the spec, documentation, API and methods.ts. Clarified spec and documentation where it is referring to User channels vs. App channels. Added support to methods.ts for automatic fallback to `getSystemChannels` if `getUserChannels` doesn't exist. ([#470](https://github.com/finos/FDC3/pull/479))
* Moved the Icon type definition into the Types documentation page for consistency with other types. ([#493](https://github.com/finos/FDC3/pull/493)
* The `fdc3.joinChannel()`, `fdc3.getCurrentChannel()` and `fdc3.leaveCurrentChannel()` functions have been made optional for FDC3 API compliance, but are recommended through the application of the SHOULD keyword. ([#512](https://github.com/finos/FDC3/pull/512))
* All DesktopAgent and Channel API functions are now async for consistency, changing the return type of the `broadcast`, `addIntentListener`, `addContextListener` and `getInfo` functions ([#516](https://github.com/finos/FDC3/pull/516))
* `IntentResolution` now requires the name of the intent raised to included, allowing it to be used to determine the intent raised via `fdc3.raiseIntentForContext()`. ([#507](https://github.com/finos/FDC3/pull/507))
* The App Directory record schema (Application) has had the `manifestType` and `manifest` properties removed and replaced with the new `type` (required), `details` and `hostManifests` properties ([#437](https://github.com/finos/FDC3/pull/437))
* App Directory `images` field was replaced with `screenshots` to better align the application record with web application manifest and match its format to that used by `icons` ([#675](https://github.com/finos/FDC3/pull/675))
* API `AppMetadata` type was updated to replace the `images` field with a `screenshots` field (an array of `Image` objects) matching the spec of the App Directory's `screenshots` field entries ([#736](https://github.com/finos/FDC3/pull/736))
* App Directory endpoint for creating applications was removed as these will often be implementation dependent and should not be required for compliance ([#695](https://github.com/finos/FDC3/pull/695))
* App Directory endpoint for searching applications was removed as searches over multiple app directories are better implemented by retrieving all the records and searching over the resulting combined dataset ([#696](https://github.com/finos/FDC3/pull/696))
* Extended Intent Naming conventions and added hyperlinks for existing Intent spec definitions ([#701](https://github.com/finos/FDC3/pull/701))
* Extended recommended field type conventions for contexts to include types for ids, times, dates, currency codes and country codes. The `fdc3.country` context type was updated to comply with the recommended field name for country codes (`COUNTRY_ISOALPHA2`). ([#704](https://github.com/finos/FDC3/pull/704))
* The `intents` field of an AppD application records has been replaced with the `interop` field, to more fully describe an app's use of FDC3 and enable search for apps that 'interoperate' with a selected app ([#697](https://github.com/finos/FDC3/pull/697))

### Deprecated

* Deprecated the `ViewContact` intent, which is superseded by `ViewProfile` ([#619](https://github.com/finos/FDC3/pull/619))
* Removed details of the 'global' channel that was deprecated in FDC3 1.2. ([#496](https://github.com/finos/FDC3/pull/496))
* `open`, `raiseIntent` and `raiseIntentForContext` function signatures that make use of the app `name` have been deprecated in favour of using `AppIdentifier` (which is a new parent of `AppMetadata` that clarifies required fields for API call parameters) ([#722](https://github.com/finos/FDC3/pull/722))

### Fixed

* Removed trailing slashes from schema references (which break refs for schema parsers) ([#374](https://github.com/finos/FDC3/pull/374))
* Corrected the definition of the `Context` type in documentation ([#406](https://github.com/finos/FDC3/pull/406)])
* Corrected syntax errors in context schema examples ([#424](https://github.com/finos/FDC3/pull/424))
* Corrected a minor error in the ViewQuote Intent example ([#439](https://github.com/finos/FDC3/pull/439))
* Clarified behavior of `fdc3.addContextListener` when not joined to a channel ([#449](https://github.com/finos/FDC3/pull/449))
* Clarified existing behavior of `joinChannel` and `addContextListener` when joining a channel ([#454](https://github.com/finos/FDC3/pull/454))
* Clarified numerous aspects of the existing `raiseIntent` behavior in the spec and documentation ([#461](https://github.com/finos/FDC3/pull/461))
* Updated Methods.ts to support the updated signature for `addContextListener` introduced in FDC3 1.2 ([#462](https://github.com/finos/FDC3/pull/462))
* Clarified the description of the addContextListener functions from the Desktop Agent and Channel APIs in spec and docs. ([#492](https://github.com/finos/FDC3/pull/492))
* Clarified that implementing `fdc3.getInfo()` is required for compliance with the FDC3 standard ([#515](https://github.com/finos/FDC3/pull/515))
* Corrected syntax errors in valuation schema ([#834](https://github.com/finos/FDC3/pull/834))
* Clarified that API errors are promises rejected with a JavaScript (or language appropriate) Error Object with a message chosen from the error enumerations. ([#843](https://github.com/finos/FDC3/pull/843))
* Clarified that `findIntent` functions should return the `ResolveError.NoAppsFound` error, rather than an `AppIntent` with an empty `apps` array when no apps are fund during intent resolution. ([#843](https://github.com/finos/FDC3/pull/843))
* Clarified spec requirements for registration of intent handlers (SHOULD support `interop.intents.listensFor` in an appD record, may support other routes including dynamic registration at runtime) ([#844](https://github.com/finos/FDC3/pull/844))
* Corrected schema definition for appD `interop.intents.listensFor` element ([#847](https://github.com/finos/FDC3/pull/847))

## [npm v1.2.0] - 2021-04-19

### Added

* ES6 functions for `getInfo()` and `raiseIntentForContext()` ([#268](https://github.com/finos/FDC3/pull/268), [#324](https://github.com/finos/FDC3/pull/324))
* `fdc3Ready()` utility function that wraps checks for the window.fdc3 global object and new `fdc3Ready` event ([#360](https://github.com/finos/FDC3/pull/360))
* `compareVersionNumbers()` and `versionIsAtLeast()` utility functions to complement `getInfo()` ([#324](https://github.com/finos/FDC3/pull/324))
* An example application definition ([#437](https://github.com/finos/FDC3/pull/437)
* A test environment for the app directory specification and the example application definition ([#437](https://github.com/finos/FDC3/pull/437)

### Changed

* `addContextListener(contextType, handler)` now supports passing `null` as the context type ([#329](https://github.com/finos/FDC3/pull/329))
* All other API type changes and additions from the [FDC3 Standard 1.2](https://github.com/finos/FDC3/releases/tag/v1.2) release

### Deprecated

* `addContextListener(handler)` ([#329](https://github.com/finos/FDC3/pull/329))
* `IntentResolution.data` ([#341](https://github.com/finos/FDC3/pull/341))

## [FDC3 Standard 1.2] - 2021-04-19

### Added

* New `raiseIntentForContext()` method ([#268](https://github.com/finos/FDC3/pull/268))
* New `fdc3Ready` event ([#269](https://github.com/finos/FDC3/pull/269))
* New `getInfo()` method that returns implementation metadata ([#324](https://github.com/finos/FDC3/pull/324))

### Changed

* `fdc3.open()` and `fdc3.raiseIntent()` now takes `TargetApp`, which resolves to `string | AppMetadata` ([#272](https://github.com/finos/FDC3/pull/272))
* `AppMetadata` return type can now optionally include `appId` and `version` ([#273](https://github.com/finos/FDC3/pull/273))
* `addContextListener(contextType, handler)` now supports passing `null` as the context type ([#329](https://github.com/finos/FDC3/pull/329))
* Simplify API reference documentation and add info about supported platforms, including npm package ([#349](https://github.com/finos/FDC3/pull/349))

### Deprecated

* `addContextListener(handler)` ([#329](https://github.com/finos/FDC3/pull/329))
* `IntentResolution.data` and `'global'` channel concept ([#341](https://github.com/finos/FDC3/pull/341))

### Fixed

* Return type of `getCurrentChannel()` should be `Promise<Channel | null>` ([#282](https://github.com/finos/FDC3/pull/282))
* `leaveCurrentChannel()` is missing from `DesktopAgent` interface ([#283](https://github.com/finos/FDC3/pull/283))

## [npm v1.1.1] - 2021-04-15

### Fixed

* `Intents` enum should contain `StartChat` not `StartChart` ([#364](https://github.com/finos/FDC3/pull/364))
* Return type of `getCurrentChannel()` should be `Promise<Channel | null>` ([#282](https://github.com/finos/FDC3/pull/282))
* Missing `leaveCurrentChannel()` export ([#283](https://github.com/finos/FDC3/pull/283))

## [npm v1.1.0] - 2021-04-14

### Added

* Build an npm package with exported TypeScript typings for API, Context Data and `window.fdc3` global ([#252](https://github.com/finos/FDC3/pull/252))
* Export helper enums for names of standardized `Intents` and `ContextTypes` ([#264](https://github.com/finos/FDC3/pull/264))
* Export API operations as ES6 functions that can be directly imported ([#266](https://github.com/finos/FDC3/pull/266))
* Check for the existence of `window.fdc3` in ES6 functions, and reject or throw if not defined ([#356](https://github.com/finos/FDC3/pull/356))

### Fixed

* Return type of `getCurrentChannel()` should be `Promise<Channel>` ([#222](https://github.com/finos/FDC3/pull/222))

## [FDC3 Standard 1.1] - 2020-04-09

### Added

* JSON Schema definitions for agreed context types ([#119](https://github.com/finos/FDC3/pull/119)):
  * `fdc3.context`
  * `fdc3.instrument`
  * `fdc3.instrumentList`
  * `fdc3.contact`
  * `fdc3.contactList`
  * `fdc3.organization`
  * `fdc3.country`
  * `fdc3.position`
  * `fdc3.portfolio`
* API entry point for web - `window.fdc3` ([#139](https://github.com/finos/FDC3/pull/139))
* Use Case 17 ([#153](https://github.com/finos/FDC3/pull/153))
* Channels API ([#154](https://github.com/finos/FDC3/pull/154)):
  * `fdc3.getSystemChannels`
  * `fdc3.getOrCreateChannel`
  * `fdc3.joinChannel`
  * `fdc3.leaveCurrentChannel`
  * `fdc3.getCurrentChannel`
  * `Channel` interface
  * `DisplayMetadata` interface
  * `ChannelError` type
* Type filtering support for `getCurrentContext` ([#161](https://github.com/finos/FDC3/pull/161))
* Publish versioned JSON schemas to FDC3 website ([#170](https://github.com/finos/FDC3/pull/170))
* Intent Reference and Context Data Reference documentation ([#172](https://github.com/finos/FDC3/pull/172))

### Changed

* Remove FactSet-specific examples from docs ([#88](https://github.com/finos/FDC3/pull/88))
* Apply FINOS branding, styles and logos to the website ([#96](https://github.com/finos/FDC3/pull/96))
* Include ChartIQ in "Who is using FDC3?" section on website ([#100](https://github.com/finos/FDC3/pull/100))
* Expand `AppMetadata` interface with more application properties ([#157](https://github.com/finos/FDC3/pull/157))
* Restructure some docs ([#190](https://github.com/finos/FDC3/pull/190))

### Fixed

* Several typos and broken links in docs
* Various security vulnerabilities

## [FDC3 Standard 1.0] - 2019-03-28

### Added

* Documentation website (generated with [Docusaurus]) and content from old separate FDC3 repos ([#5](https://github.com/finos/FDC3/pull/5)):
  * [FDC3/API](https://github.com/FDC3/API)
  * [FDC3/ContextData](https://github.com/FDC3/ContextData)
  * [FDC3/Intents](https://github.com/FDC3/Intents)
  * [FDC3/appd-api](https://github.com/FDC3/appd-api)
  * [FDC3/use-cases](https://github.com/FDC3/use-cases)
* Use Case 15 ([#49](https://github.com/finos/FDC3/pull/49))
* FDC3 Roadmap ([#55](https://github.com/finos/FDC3/pull/55))
* FDC3 feature icons on website landing page ([#57](https://github.com/finos/FDC3/pull/57))
* Participant showcase on website landing page ([#67](https://github.com/finos/FDC3/pull/67))

[Docusaurus]: https://docusaurus.io

### Changed

* General cleanup of spelling, grammar and punctuation ([#34](https://github.com/finos/FDC3/pull/34))
* Use cases call-out on website landing page ([#54](https://github.com/finos/FDC3/pull/54))
* Proofreading of docs ([#62](https://github.com/finos/FDC3/pull/62))

### Fixed

* Remove unnecessary dates from use case file names ([#41](https://github.com/finos/FDC3/pull/41))
* Header coloring on responsive website ([#56](https://github.com/finos/FDC3/pull/56))
* Workflow numbers in Use Case 1 ([#60](https://github.com/finos/FDC3/pull/60))
* Examples in Intent Overview ([#65](https://github.com/finos/FDC3/pull/65))
* Errors in DesktopAgent API Reference ([#66](https://github.com/finos/FDC3/pull/66))

[Unreleased]: https://github.com/finos/FDC3/compare/v1.2..HEAD
[npm v1.2.0]: https://github.com/finos/FDC3/compare/v1.1.0..v1.2.0
[FDC3 Standard 1.2]: https://github.com/finos/FDC3/compare/v1.2..v1.1
[npm v1.1.1]: https://github.com/finos/FDC3/compare/v1.1.0..v1.1.1
[npm v1.1.0]: https://github.com/finos/FDC3/compare/v1.1..v1.1.0
[FDC3 Standard 1.1]: https://github.com/finos/FDC3/compare/v1.1..v1.0
[FDC3 Standard 1.0]: https://github.com/finos/FDC3/v1.0
