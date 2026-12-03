---
title: Data Request
sidebar_label: Data Request

---

# Data Request

[@experimental](/docs/fdc3-compliance#experimental-features) Intent context for `GetData`. Requests a single advertised dataset — FDC3 IntentResults are one context, so this type addresses exactly one offer. Targeting is via the Desktop Agent (`raiseIntent` target); this context carries `id.dataId`. `id.dataId` MUST match `id.dataId` from a prior `fdc3.data.appOffer`. The IntentResult type is that offer’s `contextType`.

## Schema

[https://fdc3.finos.org/schemas/next/context/data.dataRequest.schema.json](pathname:///schemas/next/context/data.dataRequest.schema.json) ([github](https://github.com/finos/FDC3/tree/main/packages/fdc3-context/schemas/context/data.dataRequest.schema.json))

## Type

`fdc3.data.dataRequest`

## Properties

<details>
  <summary><code>id</code> <strong>(required)</strong></summary>

**type**: `object`

**Subproperties:**

<details>
  <summary><code>dataId</code> <strong>(required)</strong></summary>

**type**: `string`

Offer handle copied from `fdc3.data.appOffer.id.dataId`.

</details>

FDC3 context `id` map. `dataId` is required and selects which advertised dataset to return.

</details>

## Example

```json
{
  "type": "fdc3.data.dataRequest",
  "id": {
    "dataId": "offer-portfolio-greeks-1"
  }
}
```

