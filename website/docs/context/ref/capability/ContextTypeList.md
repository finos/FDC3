---
title: Context Type List
sidebar_label: Context Type List

---

# Context Type List

[@experimental](/docs/fdc3-compliance#experimental-features) IntentResult of `GetCapabilities` when raised with `fdc3.capability.request` and `capability: "contextTypes"`. Catalog of context types (`contextType`, optional `name` / `description` / schema URL) known in this environment.

## Schema

[https://fdc3.finos.org/schemas/next/context/capability.contextTypeList.schema.json](pathname:///schemas/next/context/capability.contextTypeList.schema.json) ([github](https://github.com/finos/FDC3/tree/main/packages/fdc3-context/schemas/context/capability.contextTypeList.schema.json))

## Type

`fdc3.capability.contextTypeList`

## Properties

<details>
  <summary><code>contextTypes</code> <strong>(required)</strong></summary>

**type**: `array`

<details>
  <summary><code>Items</code></summary>

**type**: `object`

**Subproperties:**

<details>
  <summary><code>contextType</code> <strong>(required)</strong></summary>

**type**: `string`

FDC3 context `type` string, e.g. `fdc3.instrument` or `fdc3.data.markdown`.

</details>

<details>
  <summary><code>schemaUrl</code></summary>

**type**: `string`

Optional absolute URI of the JSON Schema that defines this type.

</details>

<details>
  <summary><code>name</code></summary>

**type**: `string`

Optional user-visible label (typically the JSON Schema title).

</details>

<details>
  <summary><code>description</code></summary>

**type**: `string`

Optional short explanation of the type (typically the JSON Schema description).

</details>

One context-type catalog entry returned by GetCapabilities (capability: contextTypes).

</details>

</details>

## Example

```json
{
  "type": "fdc3.capability.contextTypeList",
  "contextTypes": [
    {
      "contextType": "fdc3.instrument",
      "schemaUrl": "https://fdc3.finos.org/schemas/next/context/instrument.schema.json"
    },
    {
      "contextType": "fdc3.data.markdown",
      "name": "Markdown",
      "description": "Markdown payload for a data app. Used as the context for fdc3.open / ViewData."
    },
    {
      "contextType": "fdc3.ai.agui.run"
    }
  ]
}
```

