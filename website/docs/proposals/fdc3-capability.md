---
id: fdc3-capability
sidebar_label: fdc3.capability
title: fdc3.capability — catalog capabilities
---

# `fdc3.capability` — catalog capabilities

[@experimental](/docs/fdc3-compliance#experimental-features) Proposed FDC3 extension for **catalog-style discovery** of apps, intents, context types, **JSON Schemas for a given context type**, and **full App Directory records for a given appId** on a Desktop Agent.

An app raises [`GetCapabilities`](../intents/ref/GetCapabilities) with a single context type [`fdc3.capability.request`](../context/ref/capability/CapabilityRequest). The required `capability` enum selects which catalog slice to return as the IntentResult. Typical responder is an agent harness peer or another platform app that knows the App Directory / capability set.

This is separate from:

- Session conversation under [`fdc3.ai`](./fdc3-ai) (PrivateChannel streaming)
- Dataset advertising under [`fdc3.data`](./fdc3-data) (`QueryData` → `appOffer`)
- Runtime resolution via Desktop Agent `findIntent` / `findIntentsByContext`

## Flow

```mermaid
sequenceDiagram
  participant App as Caller app
  participant DA as DesktopAgent
  participant R as Responder
  App->>DA: findIntent(GetCapabilities, request)
  DA-->>App: apps[]
  App->>App: roundRobin pick target
  App->>DA: raiseIntent(GetCapabilities, request, target)
  DA->>R: deliver intent
  R-->>DA: return reply for request.capability
  DA-->>App: getResult
```

## `capability` enum → IntentResult

| `capability` | Required extras | IntentResult |
| --- | --- | --- |
| `apps` | — | [`fdc3.capability.appDirectory`](../context/ref/capability/AppDirectory) — slim app entries (`appId`, `title`, `description`) |
| `intents` | — | [`fdc3.capability.intentList`](../context/ref/capability/IntentList) — intent names + `purpose` (+ optional metadata) |
| `contextTypes` | — | [`fdc3.capability.contextTypeList`](../context/ref/capability/ContextTypeList) — `contextType` + optional `name` / `description` / schema URL |
| `contextSchema` | `contextType` | [`fdc3.capability.contextSchema`](../context/ref/capability/ContextSchema) — JSON Schema for one `contextType` |
| `appDirectoryRecord` | `appId` | [`fdc3.capability.appDirectoryRecord`](../context/ref/capability/AppDirectoryRecord) — full FDC3 `Application` for one `appId` |

| Concept | Role |
| --- | --- |
| Intent [`GetCapabilities`](../intents/ref/GetCapabilities) | Retrieve a catalog slice; IntentResult is the matching reply context. |
| [`fdc3.capability.request`](../context/ref/capability/CapabilityRequest) | Raised context. `capability` enum selects the slice; optional `contextType` / `appId` for parametric queries. |
| `appDirectory` | Slim app catalog (`appId`, optional `title` / `description`). |
| `intentList` | Intent catalog entries (`name`, required `purpose`, optional display/contexts/resultType). |
| `contextTypeList` | Context type catalog entries (`contextType`, optional `name` / `description` / `schemaUrl`). |
| `contextSchema` | Schema document (`schema` + optional `schemaUrl`), or `error` when unknown. |
| `appDirectoryRecord` | Embeds the FDC3 `Application` object in `record`, or `error` when unknown. |

App Directory records declare `listensFor.GetCapabilities` with `contexts: ["fdc3.capability.request"]` and **omit `resultType`** — AppD allows only one `resultType` string, while replies are polymorphic. Callers discriminate by the request’s `capability` value.

## Context schema lookup

When `capability` is `contextSchema`, the request must include `contextType` (exact FDC3 `type` string). The reply echoes that type and, when found, includes:

| Field | Meaning |
| --- | --- |
| `contextType` | Echo of the request. |
| `schema` | The JSON Schema object (draft-07) for that context. |
| `schemaUrl` | Canonical `$id` / published URI when known. |
| `error` | Present when no schema is registered; `schema` is omitted. |

Request / reply example:

```json
{
  "type": "fdc3.capability.request",
  "capability": "contextSchema",
  "contextType": "fdc3.data.markdown"
}
```

```json
{
  "type": "fdc3.capability.contextSchema",
  "contextType": "fdc3.data.markdown",
  "schemaUrl": "https://fdc3.finos.org/schemas/next/context/data.markdown.schema.json",
  "schema": { "$schema": "http://json-schema.org/draft-07/schema#", "type": "object" }
}
```

Responders typically resolve schemas from published `@finos/fdc3-context` packages and the FDC3 CDN (`https://fdc3.finos.org/schemas/next/context/…`). Unknown types return `error`. (`@finos/fdc3-schema` is the DACP/API package and is not used for context-type catalogs.)

Agents should use this when building a context payload (after discovering the type name), not as a substitute for `capability: "contextTypes"`.

## App Directory record lookup

When `capability` is `appDirectoryRecord`, the request must include `appId`. The reply echoes that id and, when found, embeds the record:

| Field | Meaning |
| --- | --- |
| `appId` | Echo of the request. |
| `record` | The App Directory `Application` object (`appId`, `title`, `type`, `details`, optional `interop`, `hostManifests`, icons, …). |
| `error` | Present when no record is registered; `record` is omitted. |

`record` is imported from the FDC3 App Directory specification — [`Application`](https://fdc3.finos.org/schemas/next/appd.schema.json#/components/schemas/Application) — not redefined here.

This is distinct from [`fdc3.capability.appDirectory`](../context/ref/capability/AppDirectory), which is a **slim catalog** (`appId` / `title` / `description`) for planning. Use the slim list first (`capability: "apps"`), then fetch one record when you need launch details, declared intents, or host manifests.

Request / reply example:

```json
{
  "type": "fdc3.capability.request",
  "capability": "appDirectoryRecord",
  "appId": "example-capability"
}
```

```json
{
  "type": "fdc3.capability.appDirectoryRecord",
  "appId": "example-capability",
  "record": {
    "appId": "example-capability",
    "title": "Capability responder",
    "type": "web",
    "details": { "url": "https://example.local/" }
  }
}
```

Unknown `appId` returns `error`.

## Intent `purpose` (App Directory extension)

`fdc3.capability.intentList` requires a **`purpose`** string on every intent entry: a short explanation of *when / why* a caller should raise that intent. Agents and planners use it to choose among catalog intents without inventing names or guessing semantics from `displayName` alone.

`purpose` is **not** part of the standard FDC3 App Directory `Application` schema. Implementations may carry it as an extra property on each intent under `interop.intents.listensFor` in the app’s AppD record. The capability responder copies it into the IntentResult; intents without a non-empty `purpose` are omitted from the catalog.

```json
{
  "appId": "example-market-data",
  "interop": {
    "intents": {
      "listensFor": {
        "ViewChart": {
          "displayName": "View Chart",
          "purpose": "Open a price chart for an instrument in the market-data UI.",
          "contexts": ["fdc3.instrument"]
        }
      }
    }
  }
}
```

Reply shape:

```json
{
  "type": "fdc3.capability.intentList",
  "intents": [
    {
      "name": "ViewChart",
      "purpose": "Open a price chart for an instrument in the market-data UI.",
      "displayName": "View Chart",
      "contexts": ["fdc3.instrument"]
    }
  ]
}
```

When the same intent name is declared by multiple apps, the catalog merges `contexts` and keeps a single `purpose` (joining distinct purpose strings with ` | ` if they differ).

## Multi-app resolution

When several apps listen for `GetCapabilities`, callers SHOULD:

1. `findIntent('GetCapabilities', request)`
2. Pick the next app with a per-intent round-robin cursor
3. `raiseIntent('GetCapabilities', request, { appId })` and await `getResult()`

Do not rely on the Desktop Agent resolver UI for catalog queries.

## How this relates to other discovery

| Mechanism | Discovers | Channel / API |
| --- | --- | --- |
| `fdc3.capability` (this proposal) | Apps / intents / context types / context schemas / full AppD records for planning | Intent [`GetCapabilities`](../intents/ref/GetCapabilities) + [`fdc3.capability.request`](../context/ref/capability/CapabilityRequest) |
| [`fdc3.data` QueryData](./fdc3-data) | Shareable **datasets** (not apps) | Intent [`QueryData`](../intents/ref/QueryData) → [`appOffer`](../context/ref/data/AppOffer) |
| Desktop Agent `findIntent` / `findIntentsByContext` | Runtime handlers for a specific intent or context | Direct API |

Discovery here is catalog-oriented (what exists / what can I call / what shape does a context have). `findIntent` for *other* intents remains the right tool when you already know an intent or context and need a live resolution.

## Context types

| Context type |
| --- |
| [`fdc3.capability.request`](../context/ref/capability/CapabilityRequest) |
| [`fdc3.capability.appDirectory`](../context/ref/capability/AppDirectory) |
| [`fdc3.capability.intentList`](../context/ref/capability/IntentList) |
| [`fdc3.capability.contextTypeList`](../context/ref/capability/ContextTypeList) |
| [`fdc3.capability.contextSchema`](../context/ref/capability/ContextSchema) |
| [`fdc3.capability.appDirectoryRecord`](../context/ref/capability/AppDirectoryRecord) |

## See also

- [`GetCapabilities`](../intents/ref/GetCapabilities)
- [`fdc3.ai`](./fdc3-ai)
- [`fdc3.data`](./fdc3-data)
