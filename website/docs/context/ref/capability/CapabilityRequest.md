---
title: Capability Request
sidebar_label: Capability Request

---

# Capability Request

[@experimental](/docs/fdc3-compliance#experimental-features) Context raised with intent `GetCapabilities`. The `capability` enum selects which catalog slice to return as the IntentResult. When `capability` is `contextSchema`, `contextType` is required. When `capability` is `appDirectoryRecord`, `appId` is required.

## Schema

[https://fdc3.finos.org/schemas/next/context/capability.request.schema.json](pathname:///schemas/next/context/capability.request.schema.json) ([github](https://github.com/finos/FDC3/tree/main/packages/fdc3-context/schemas/context/capability.request.schema.json))

## Type

`fdc3.capability.request`

## Properties

<details>
  <summary><code>capability</code> <strong>(required)</strong></summary>

**type**: `string` with values:
- `apps`,
- `intents`,
- `contextTypes`,
- `contextSchema`,
- `appDirectoryRecord`

Which catalog slice to return: `apps` → `fdc3.capability.appDirectory`; `intents` → `fdc3.capability.intentList`; `contextTypes` → `fdc3.capability.contextTypeList`; `contextSchema` → `fdc3.capability.contextSchema` (requires `contextType`); `appDirectoryRecord` → `fdc3.capability.appDirectoryRecord` (requires `appId`).

</details>

<details>
  <summary><code>contextType</code></summary>

**type**: `string`

Required when `capability` is `contextSchema`. FDC3 context `type` string whose JSON Schema should be returned, e.g. `fdc3.instrument` or `fdc3.data.markdown`.

</details>

<details>
  <summary><code>appId</code></summary>

**type**: `string`

Required when `capability` is `appDirectoryRecord`. FDC3 App Directory `appId` whose full record should be returned.

</details>

## Examples

```json
{
  "type": "fdc3.capability.request",
  "capability": "apps"
}
```

```json
{
  "type": "fdc3.capability.request",
  "capability": "intents"
}
```

```json
{
  "type": "fdc3.capability.request",
  "capability": "contextTypes"
}
```

```json
{
  "type": "fdc3.capability.request",
  "capability": "contextSchema",
  "contextType": "fdc3.data.markdown"
}
```

```json
{
  "type": "fdc3.capability.request",
  "capability": "appDirectoryRecord",
  "appId": "aipa-capability"
}
```

