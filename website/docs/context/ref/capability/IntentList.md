---
title: Intent List
sidebar_label: Intent List

---

# Intent List

[@experimental](/docs/fdc3-compliance#experimental-features) IntentResult of `GetCapabilities` when raised with `fdc3.capability.request` and `capability: "intents"`. Catalog of intent names the caller may raise, with purpose, display, and result-type hints.

## Schema

[https://fdc3.finos.org/schemas/next/context/capability.intentList.schema.json](pathname:///schemas/next/context/capability.intentList.schema.json) ([github](https://github.com/finos/FDC3/tree/main/packages/fdc3-context/schemas/context/capability.intentList.schema.json))

## Type

`fdc3.capability.intentList`

## Properties

<details>
  <summary><code>intents</code> <strong>(required)</strong></summary>

**type**: `array`

<details>
  <summary><code>Items</code></summary>

**type**: `object`

**Subproperties:**

<details>
  <summary><code>name</code> <strong>(required)</strong></summary>

**type**: `string`

FDC3 intent name, e.g. `ViewChart` or `AskAgent`.

</details>

<details>
  <summary><code>purpose</code> <strong>(required)</strong></summary>

**type**: `string`

Short explanation of when to raise this intent. Sourced from a non-standard `purpose` field on each App Directory `interop.intents.listensFor` entry.

</details>

<details>
  <summary><code>displayName</code></summary>

**type**: `string`

Optional user-visible label.

</details>

<details>
  <summary><code>contexts</code></summary>

**type**: `array`

<details>
  <summary><code>Items</code></summary>

**type**: `string`

</details>

Optional context `type` strings this intent accepts.

</details>

<details>
  <summary><code>resultType</code></summary>

**type**: `string`

Optional IntentResult context `type`, or `channel` when the result is a PrivateChannel.

</details>

One intent catalog entry returned by GetCapabilities (capability: intents).

</details>

</details>

## Example

```json
{
  "type": "fdc3.capability.intentList",
  "intents": [
    {
      "name": "AskAgent",
      "purpose": "Start an AI agent session that can plan and call FDC3 tools for a natural-language query.",
      "displayName": "Ask agent",
      "contexts": [
        "fdc3.ai.agentQuery"
      ],
      "resultType": "channel"
    },
    {
      "name": "ViewChart",
      "purpose": "Show a price chart for an instrument.",
      "contexts": [
        "fdc3.instrument"
      ]
    }
  ]
}
```

