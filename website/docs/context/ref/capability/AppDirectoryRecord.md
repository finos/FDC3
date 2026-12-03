---
title: App Directory Record
sidebar_label: App Directory Record

---

# App Directory Record

[@experimental](/docs/fdc3-compliance#experimental-features) IntentResult of `GetCapabilities` when raised with `fdc3.capability.request` and `capability: "appDirectoryRecord"`. Embeds one FDC3 App Directory `Application` record (imported from the App Directory specification), or an error when `appId` is unknown.

## Schema

[https://fdc3.finos.org/schemas/next/context/capability.appDirectoryRecord.schema.json](pathname:///schemas/next/context/capability.appDirectoryRecord.schema.json) ([github](https://github.com/finos/FDC3/tree/main/packages/fdc3-context/schemas/context/capability.appDirectoryRecord.schema.json))

## Type

`fdc3.capability.appDirectoryRecord`

## Properties

<details>
  <summary><code>appId</code> <strong>(required)</strong></summary>

**type**: `string`

Echo of the requested App Directory `appId`.

</details>

<details>
  <summary><code>record</code></summary>

**type**: `object`

Full FDC3 App Directory `Application` record (`appId`, `title`, `type`, `details`, optional `interop`, `hostManifests`, …) as defined by https://fdc3.finos.org/schemas/next/appd.schema.json#/components/schemas/Application (not redefined here).

</details>

<details>
  <summary><code>error</code></summary>

**type**: `string`

Present when no App Directory record was found; `record` is omitted.

</details>

## Examples

```json
{
  "type": "fdc3.capability.appDirectoryRecord",
  "appId": "aipa-capability",
  "record": {
    "appId": "aipa-capability",
    "name": "AIPA Capability",
    "title": "AIPA Capability",
    "description": "Handles GetCapabilities for fdc3.capability.request.",
    "type": "web",
    "details": {
      "url": "http://localhost:4109/"
    }
  }
}
```

```json
{
  "type": "fdc3.capability.appDirectoryRecord",
  "appId": "unknown.app",
  "error": "No App Directory record for appId unknown.app"
}
```

