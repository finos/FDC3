---
id: fdc3-data
sidebar_label: fdc3.data
title: fdc3.data — data apps
---

# `fdc3.data` — data apps

[@experimental](/docs/fdc3-compliance#experimental-features) Proposed FDC3 extension for **data apps**: FDC3 apps that can advertise shareable datasets, hand context payloads to callers, open with seeded context, and accept a replacement later. Offered and returned types are whatever the app advertises (`contextType`) — e.g. `fdc3.data.tabularData`, `fdc3.instrument`, `fdc3.chart`, or an org-specific type — not only tables.

Contexts and intents for that contract live under `fdc3.data.*` (plus unprefixed intents [`QueryData`](../intents/ref/QueryData) / [`GetData`](../intents/ref/GetData) / [`ViewData`](../intents/ref/ViewData)).

A data app may sit on a dashboard tile or inside a chat bubble; the wire contract is the same. The host platform is the **Desktop Agent**.

## Use cases

| Use case | How `fdc3.data` helps |
| --- | --- |
| **AI agents querying other apps** | An agent harness (see [`fdc3.ai`](./fdc3-ai)) `findIntent`s `QueryData`, fans out for `appOffer`s, picks by purpose / Dublin Core metadata, then `GetData`s the payload into the tool loop — without hard-coding app APIs or scraping UIs. |
| **Peer analytics / risk** | A Risk or research app pulls live series or books from Market Data (or similar) via `GetData` instead of a private REST contract; `schemaUrl` tells it the IntentResult shape. |
| **Dashboard composition** | A workspace host seeds tiles with `fdc3.open(appId, context)` or refreshes them with targeted `ViewData` after the user (or agent) chose an offer. |
| **In-chat data apps** | Agent UI opens a chart / table / markdown viewer *inside* the transcript with the same open / `ViewData` contract used on the dashboard. |
| **Cross-app handoff** | Pull from app A (`GetData`), then show or edit in app B (`ViewData` / open) — e.g. prices → markdown note, tabular risk → blotter preview. |
| **Opt-in sharing** | Apps only answer `QueryData` for datasets the user marked shareable; unshared books and drafts stay silent. |
| **Schema-aware consumers** | Offers carry `schemaUrl` (and agents can further resolve schemas via [`fdc3.capability`](./fdc3-capability)) so callers validate or generate context before `GetData` / `ViewData`. |
| **Sensitive pulls** | Same discovery path; `GetData` returns `fdc3.security.encryptedContext` to the requester’s key when the dataset is confidential (see [Information security](#information-security)). |

Not every cross-app fetch must use this package: domain intents remain fine when both sides already agree on a typed RPC. Prefer `QueryData` / `GetData` when the consumer does **not** know the dataset name or owning app up front, or when many apps may offer interchangeable bits of data.

## What a data app does

A minimal data app implements four behaviours:

1. **Advertise** — handle [`QueryData`](../intents/ref/QueryData) and return an IntentResult [`fdc3.data.appOffer`](../context/ref/data/AppOffer) (metadata for each shareable dataset, not the full payload).
2. **Serve** — handle [`GetData`](../intents/ref/GetData) and return an IntentResult whose type matches the offer’s `contextType`.
3. **Open with data** — accept `fdc3.open(appId, context)` (existing FDC3 functionality) for context types it supports.
4. **Replace data** — handle [`ViewData`](../intents/ref/ViewData) with context and re-render in place. The app should advertise in its AppD record which context types it accepts for `ViewData`.

## Discovering shareable datasets (`QueryData`)

A consumer resolves data apps with `findIntent('QueryData', { type: 'fdc3.nothing' })`, then raises `QueryData` at **each** target (fan-out) and collects [`fdc3.data.appOffer`](../context/ref/data/AppOffer) IntentResults. The consumer then raises a targeted `GetData` for a chosen offer. Discovery is about **bits of data**, not App Directory catalogs — for those see [`fdc3.capability`](./fdc3-capability).

```mermaid
sequenceDiagram
  participant H as Consumer
  participant DA as DesktopAgent
  participant A1 as AppA
  participant A2 as AppB
  H->>DA: findIntent(QueryData, fdc3.nothing)
  DA-->>H: apps A1 A2
  H->>DA: raiseIntent(QueryData, nothing, A1)
  A1-->>H: appOffer
  H->>DA: raiseIntent(QueryData, nothing, A2)
  A2-->>H: appOffer
  H->>DA: raiseIntent(GetData, dataRequest, A1)
  A1-->>H: context offer.contextType
```

| Concept | Role |
| --- | --- |
| [`QueryData`](../intents/ref/QueryData) | Raised with `fdc3.nothing`. IntentResult is one [`fdc3.data.appOffer`](../context/ref/data/AppOffer). |
| `findIntent('QueryData', …)` | Lists apps that can advertise datasets. Raise at every target to collect offers. |
| [`fdc3.data.appOffer`](../context/ref/data/AppOffer) | Metadata-only offer — *not* the full payload. |
| [`fdc3.data.dataRequest`](../context/ref/data/DataRequest) | Consumer → targeted app. Intent context for `GetData`: only `id.dataId` (echoed from the offer). |
| [`GetData`](../intents/ref/GetData) | Targeted `raiseIntent` → single IntentResult matching that offer’s `contextType`. |
| Share UX | An app opts in by listening for `QueryData`. Unshared datasets stay silent. |

App Directory records declare `listensFor.QueryData` with `contexts: ["fdc3.nothing"]` and `resultType: "fdc3.data.appOffer"`.

### Context shapes

| Context type | From | To | Shape / role |
| --- | --- | --- | --- |
| [`fdc3.data.appOffer`](../context/ref/data/AppOffer) | Data app | Consumer | IntentResult of `QueryData`: `id.dataId`, `source` (`appId` + `instanceId`), `contextType`, `schemaUrl`, `displayMetadata`, optional Dublin Core `metadata`. |
| [`fdc3.data.dataRequest`](../context/ref/data/DataRequest) | Consumer | Data app | `{ type, id: { dataId } }` — one dataset per raise. Instance targeting is the `raiseIntent` target, not fields on this context. |
| [`fdc3.data.tabularData`](../context/ref/data/TabularData) | Data app / host | Consumer / data app | Optional helper type: `columns` + `rows`, optional embedded `fdc3.chart`. |
| [`fdc3.data.markdown`](../context/ref/data/Markdown) | Host / agent | Markdown viewer / data app | Helper type: `markdown` body + optional `title`. |
| [`fdc3.data.file`](../context/ref/data/File) | Agent UI / host | Harness / data apps | File bytes (`content_b64` or `url`) identified by `id.fileId`. |

Example offer → request pairing:

```json
// appOffer (IntentResult of QueryData)
{
  "type": "fdc3.data.appOffer",
  "id": { "dataId": "offer-closes-1" },
  "source": { "appId": "example.prices", "instanceId": "inst-1" },
  "contextType": "fdc3.data.tabularData",
  "schemaUrl": "https://fdc3.finos.org/schemas/next/context/data.tabularData.schema.json",
  "displayMetadata": { "name": "Closing prices" }
}

// dataRequest (raiseIntent GetData, targeted at source)
{
  "type": "fdc3.data.dataRequest",
  "id": { "dataId": "offer-closes-1" }
}
```

## Opening a data app with `fdc3.open`

Discovery and `GetData` pull a context *out* of an already-running app (typed by the offer’s `contextType`). To *show* that same (or another) payload — on the dashboard or in chat — open (or raise an intent at) the data app and pass an FDC3 **context** argument the app accepts.

```mermaid
sequenceDiagram
  participant Host as Host
  participant DA as Desktop Agent
  participant App as Data app
  Host->>DA: fdc3.open(appId, context)
  DA->>App: launch + deliver context
  App-->>Host: AppIdentifier / instance
  Note over App: Renders from context
```

- `fdc3.open` — standard Desktop Agent API; second argument is any Context the app supports (per AppD).
- Alternative: `raiseIntent("ViewData", context, { appId? })` when the user should resolve which instance shows the data.

On launch the data app should join the user channel as needed, then read the open context and render. If no seed context is present, it falls back to fetching from its own backend.

## Replacing data in an open app

Once a data app is live, hosts push a new payload with a **targeted** [`ViewData`](../intents/ref/ViewData) intent (context type advertised in AppD).

```mermaid
sequenceDiagram
  participant Host as Host
  participant DA as Desktop Agent
  participant App as Target data app
  Note over App: Already open
  Host->>DA: raiseIntent ViewData + context
  DA->>App: deliver intent (targeted)
  App-->>Host: IntentResult ok
  App->>App: replace / re-render
```

User-channel `broadcast` of the payload is **not** part of this contract — other shared apps would also receive it. Separately, `fdc3.instrument` on the user channel may cause the app to *refetch* from its backend (param-driven reload, not a pushed replace).

## Information security

`QueryData` / `GetData` ride the Desktop Agent like any other intent. Metadata-only `appOffer` replies are usually low sensitivity; the **payload** returned by `GetData` may not be. Data apps SHOULD treat the requesting app’s **FDC3 identity** as the authorization subject, and MUST encrypt sensitive IntentResults so only that requester can read them.

This aligns with FDC3 Security & Identity and the patterns in the FDC3 security demos (`GetUser` → [`fdc3.security.encryptedContext`](../context/ref/security/EncryptedContextWrapper)).

### Requester identity

When raising `QueryData` or `GetData`, the consumer SHOULD attach FDC3 Security metadata so the data app can authenticate the caller:

1. Sign the raised context (`fdc3.nothing` or `fdc3.data.dataRequest`) on a **trusted backend** (private key never in the browser).
2. Pass the detached JWS + anti-replay on `ContextMetadata` (`signature`, `antiReplay`) with the raise.
3. The Desktop Agent delivers `ContextMetadata.source` (`appId` / `instanceId`) to the handler together with that signature.
4. The data app verifies the signature against the requester’s JWKS (`jku` / `kid` on the JWS), checks anti-replay, and authorizes the `dataId` (and any org policy) for that `appId`.

Unsigned raises MAY be accepted for non-sensitive catalog or public datasets; apps that serve regulated or client-confidential data SHOULD refuse unsigned or untrusted requesters.

`appOffer.source` still identifies the **offering** instance for the follow-on `GetData` target. It does not replace requester authentication on the pull.

### Sensitive payloads — encrypt the IntentResult

When the dataset is sensitive, `GetData` MUST NOT return the plaintext offer `contextType` on the wire. Instead return [`fdc3.security.encryptedContext`](../context/ref/security/EncryptedContextWrapper): encrypt the real payload to the **requesting app’s public key** (from its JWKS), preserving the original type for routing inside `encryptedContext`.

```mermaid
sequenceDiagram
  participant Req as RequesterTrustedBackend
  participant R as RequesterApp
  participant DA as DesktopAgent
  participant D as DataApp
  participant DB as DataTrustedBackend
  R->>Req: sign dataRequest
  Req-->>R: signature antiReplay
  R->>DA: raiseIntent GetData dataRequest metadata
  DA->>D: deliver GetData ContextMetadata.source signature
  D->>DB: verify JWKS authorize dataId
  DB->>DB: encryptPublicKey payload requesterJwks
  DB-->>D: fdc3.security.encryptedContext
  D-->>DA: IntentResult encryptedContext
  DA-->>R: getResult
  R->>Req: decrypt encryptedPayload
  Req-->>R: plaintext contextType payload
```

| Step | Who | What |
| --- | --- | --- |
| Sign raise | Requester trusted backend | Detached JWS over `dataRequest`; `jku` points at requester JWKS |
| Authorize | Data app / its backend | Verify signature + anti-replay; map `source.appId` → allowed `dataId`s |
| Encrypt | Data trusted backend | Encrypt payload to requester JWKS → `fdc3.security.encryptedContext` (`originalType` = offer `contextType`) |
| Decrypt | Requester trusted backend | Unwrap with requester private key; only then hand plaintext to UI / agent tools |

`QueryData` / `appOffer` stay cleartext metadata. Sensitivity policy belongs on the **GetData** hop. If an offer is confidential even to advertise, the app SHOULD omit it from `QueryData` for unauthorized callers rather than encrypting the offer itself.

For streaming or multi-message sensitive feeds, prefer IntentResult = **PrivateChannel** with encrypted broadcasts instead of a single `GetData` context. The default `GetData` contract remains one IntentResult context (plaintext or `encryptedContext`).

## Contract summary

`QueryData` → `appOffer` discovers datasets (findIntent + fan-out raises); `dataRequest` + targeted `GetData` extracts one context of the advertised `contextType` (or `fdc3.security.encryptedContext` when sensitive); `fdc3.open` / `ViewData` seed or replace with whatever context types the app declares it accepts. Requesters SHOULD sign raises; data apps SHOULD encrypt sensitive IntentResults to the requester’s public key.

## Context types

| Context type | Notes |
| --- | --- |
| [`fdc3.data.appOffer`](../context/ref/data/AppOffer) | IntentResult of `QueryData` |
| [`fdc3.data.dataRequest`](../context/ref/data/DataRequest) | Context for `GetData` |
| [`fdc3.data.tabularData`](../context/ref/data/TabularData) | Helper payload: `columns` / `rows`, optional `chart` |
| [`fdc3.data.markdown`](../context/ref/data/Markdown) | Helper payload: `markdown` + optional `title` |
| [`fdc3.data.file`](../context/ref/data/File) | Helper payload: file bytes or URL |

## See also

- [`QueryData`](../intents/ref/QueryData), [`GetData`](../intents/ref/GetData), [`ViewData`](../intents/ref/ViewData)
- [`fdc3.ai`](./fdc3-ai)
- [`fdc3.capability`](./fdc3-capability)
