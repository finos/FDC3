---
title: App Directory
sidebar_label: App Directory

---

# App Directory

[@experimental](/docs/fdc3-compliance#experimental-features) IntentResult of `GetCapabilities` when raised with `fdc3.capability.request` and `capability: "apps"`. Carries a slim catalog of available apps (appId, title, description) the caller may open or raise intents against.

## Schema

[https://fdc3.finos.org/schemas/next/context/capability.appDirectory.schema.json](pathname:///schemas/next/context/capability.appDirectory.schema.json) ([github](https://github.com/finos/FDC3/tree/main/packages/fdc3-context/schemas/context/capability.appDirectory.schema.json))

## Type

`fdc3.capability.appDirectory`

## Properties

<details>
  <summary><code>apps</code> <strong>(required)</strong></summary>

**type**: `array`

<details>
  <summary><code>Items</code></summary>

**type**: `object`

**Subproperties:**

<details>
  <summary><code>appId</code> <strong>(required)</strong></summary>

**type**: `string`

FDC3 App Directory `appId`.

</details>

<details>
  <summary><code>title</code></summary>

**type**: `string`

Optional user-visible app title.

</details>

<details>
  <summary><code>description</code></summary>

**type**: `string`

Optional short description of the app.

</details>

</details>

Slim app catalog entries derived from App Directory records.

</details>

## Example

```json
{
  "type": "fdc3.capability.appDirectory",
  "apps": [
    {
      "appId": "aipa.agent-harness",
      "title": "Agent Harness",
      "description": "LLM loop and FDC3 tool planning"
    },
    {
      "appId": "aipa.markdown-viewer",
      "title": "Markdown Viewer",
      "description": "Renders fdc3.data.markdown"
    }
  ]
}
```

