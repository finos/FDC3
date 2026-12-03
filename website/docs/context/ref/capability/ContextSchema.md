---
title: Context Schema
sidebar_label: Context Schema

---

# Context Schema

[@experimental](/docs/fdc3-compliance#experimental-features) IntentResult of `GetCapabilities` when raised with `fdc3.capability.request` and `capability: "contextSchema"`. Carries the JSON Schema for one context type, or an error when no schema is available.

## Schema

[https://fdc3.finos.org/schemas/next/context/capability.contextSchema.schema.json](pathname:///schemas/next/context/capability.contextSchema.schema.json) ([github](https://github.com/finos/FDC3/tree/main/packages/fdc3-context/schemas/context/capability.contextSchema.schema.json))

## Type

`fdc3.capability.contextSchema`

## Properties

<details>
  <summary><code>contextType</code> <strong>(required)</strong></summary>

**type**: `string`

Echo of the requested context `type`.

</details>

<details>
  <summary><code>schemaUrl</code></summary>

**type**: `string`

Canonical URI of the schema when known (`$id` or published AppD/CDN location).

</details>

<details>
  <summary><code>schema</code></summary>

**type**: `object`

The JSON Schema document for this context type (draft-07).

</details>

<details>
  <summary><code>error</code></summary>

**type**: `string`

Present when the schema could not be resolved; `schema` is omitted.

</details>

## Examples

```json
{
  "type": "fdc3.capability.contextSchema",
  "contextType": "fdc3.data.markdown",
  "schemaUrl": "https://fdc3.finos.org/schemas/next/context/data.markdown.schema.json",
  "schema": {
    "$schema": "http://json-schema.org/draft-07/schema#",
    "$id": "https://fdc3.finos.org/schemas/next/context/data.markdown.schema.json",
    "type": "object",
    "title": "Markdown"
  }
}
```

```json
{
  "type": "fdc3.capability.contextSchema",
  "contextType": "org.example.unknown",
  "error": "No JSON Schema registered for context type org.example.unknown"
}
```

