---
title: App Offer
sidebar_label: App Offer

---

# App Offer

[@experimental](/docs/fdc3-compliance#experimental-features) IntentResult of `QueryData`: metadata-only advertisement of a shareable dataset. Identifies the offering instance, the context type that can be retrieved, where its JSON Schema lives (so custom types resolve), FDC3 DisplayMetadata for UI chrome, and Dublin Core metadata describing the offered resource. The BaseContext `id` MUST include `dataId`, which consumers echo in `fdc3.data.dataRequest` when raising `GetData`. Does not carry the dataset.

## Schema

[https://fdc3.finos.org/schemas/next/context/data.appOffer.schema.json](pathname:///schemas/next/context/data.appOffer.schema.json) ([github](https://github.com/finos/FDC3/tree/main/packages/fdc3-context/schemas/context/data.appOffer.schema.json))

## Type

`fdc3.data.appOffer`

## Properties

<details>
  <summary><code>id</code> <strong>(required)</strong></summary>

**type**: `object`

**Subproperties:**

<details>
  <summary><code>dataId</code> <strong>(required)</strong></summary>

**type**: `string`

Stable identifier for this offered dataset within the offering app instance. Minted by the data app; unique among that instance's concurrent offers. Consumers copy this value into `fdc3.data.dataRequest.id.dataId` when raising `GetData`.

</details>

FDC3 context `id` map for this offer. `dataId` is required and is the opaque handle consumers pass back in `fdc3.data.dataRequest` (via `GetData`) to select this specific offered dataset when an app instance advertises more than one.

</details>

<details>
  <summary><code>source</code> <strong>(required)</strong></summary>

**type**: `object`

**Subproperties:**

<details>
  <summary><code>appId</code> <strong>(required)</strong></summary>

**type**: `string`

Unique application identifier (FDC3 AppIdentifier.appId).

</details>

<details>
  <summary><code>instanceId</code> <strong>(required)</strong></summary>

**type**: `string`

Running instance identifier (FDC3 AppIdentifier.instanceId).

</details>

FDC3 AppIdentifier of the offering app instance. Both `appId` and `instanceId` are required so the consumer can target `GetData` / `raiseIntent` at this instance.

</details>

<details>
  <summary><code>contextType</code> <strong>(required)</strong></summary>

**type**: `string`

FDC3 context `type` string that this offer can supply when `GetData` succeeds — e.g. `fdc3.instrument`, `fdc3.data.tabularData`, or an org-specific type such as `myorg.riskBook`.

</details>

<details>
  <summary><code>schemaUrl</code> <strong>(required)</strong></summary>

**type**: `string`

Absolute URI of the JSON Schema that defines `contextType` (typically the schema `$id`). Required so consumers can validate custom / non-standard types that are not shipped in the FDC3 context suite — e.g. `https://fdc3.finos.org/schemas/next/context/instrument.schema.json` or a vendor-hosted schema.

</details>

<details>
  <summary><code>displayMetadata</code> <strong>(required)</strong></summary>

**type**: `object`

**Subproperties:**

<details>
  <summary><code>name</code> <strong>(required)</strong></summary>

**type**: `string`

A user-readable name for what is displayed, e.g. "Portfolio Greeks".

</details>

<details>
  <summary><code>color</code></summary>

**type**: `string`

Optional color associated with this offer in UI, e.g. `0xFF0000` (FDC3 DisplayMetadata.color).

</details>

<details>
  <summary><code>glyph</code></summary>

**type**: `string`

Optional URL of an image used when displaying this offer (FDC3 DisplayMetadata.glyph).

</details>

Hints for rendering this offer in UI, aligned with FDC3 API `DisplayMetadata` (name, color, glyph) as used for channel display. `name` is the user-visible label for what is being offered; `color` / `glyph` are optional presentation hints.

</details>

<details>
  <summary><code>metadata</code></summary>

**type**: `object`

**Subproperties:**

<details>
  <summary><code>title</code></summary>

**type**: `string`

A name given to the resource.

</details>

<details>
  <summary><code>creator</code></summary>

**type**: `string`

An entity primarily responsible for making the resource.

</details>

<details>
  <summary><code>subject</code></summary>

**type**: `string`

The topic of the resource.

</details>

<details>
  <summary><code>description</code></summary>

**type**: `string`

An account of the resource.

</details>

<details>
  <summary><code>publisher</code></summary>

**type**: `string`

An entity responsible for making the resource available.

</details>

<details>
  <summary><code>contributor</code></summary>

**type**: `string`

An entity responsible for making contributions to the resource.

</details>

<details>
  <summary><code>date</code></summary>

**type**: `string`

A point or period of time associated with an event in the lifecycle of the resource (ISO 8601).

</details>

<details>
  <summary><code>format</code></summary>

**type**: `string`

The file format, physical medium, or dimensions of the resource (e.g. MIME type).

</details>

<details>
  <summary><code>identifier</code></summary>

**type**: `string`

An unambiguous reference to the resource within a given context.

</details>

<details>
  <summary><code>source</code></summary>

**type**: `string`

A related resource from which the described resource is derived.

</details>

<details>
  <summary><code>language</code></summary>

**type**: `string`

A language of the resource (RFC 5646 / BCP 47 recommended, e.g. en-US).

</details>

<details>
  <summary><code>relation</code></summary>

**type**: `string`

A related resource.

</details>

<details>
  <summary><code>coverage</code></summary>

**type**: `string`

The spatial or temporal topic of the resource, or jurisdiction under which it is relevant.

</details>

<details>
  <summary><code>rights</code></summary>

**type**: `string`

Information about rights held in and over the resource.

</details>

Descriptive metadata for the offered resource using the [Dublin Core Metadata Element Set (DCMES)](https://www.dublincore.org/specifications/dublin-core/dces/) fifteen elements. Nested under `metadata` so DC `type` / `source` do not collide with the offer's FDC3 `type` or AppIdentifier `source`.

</details>

## Examples

```json
{
  "type": "fdc3.data.appOffer",
  "id": {
    "dataId": "offer-portfolio-greeks-1"
  },
  "source": {
    "appId": "example.portfolio-greeks",
    "instanceId": "inst-portfolio-1"
  },
  "contextType": "fdc3.data.tabularData",
  "schemaUrl": "https://fdc3.finos.org/schemas/next/context/data.tabularData.schema.json",
  "displayMetadata": {
    "name": "Portfolio Greeks"
  },
  "metadata": {
    "title": "Portfolio Greeks",
    "description": "Net delta / gamma by book",
    "subject": "portfolio;risk;greeks",
    "type": "Dataset",
    "format": "application/json",
    "language": "en",
    "date": "2026-10-14T12:00:00Z"
  }
}
```

```json
{
  "type": "fdc3.data.appOffer",
  "id": {
    "dataId": "offer-nvda-price"
  },
  "source": {
    "appId": "example.price-history",
    "instanceId": "inst-price-42"
  },
  "contextType": "fdc3.valuation",
  "schemaUrl": "https://fdc3.finos.org/schemas/next/context/valuation.schema.json",
  "displayMetadata": {
    "name": "NVDA price",
    "glyph": "https://example.com/icons/nvda.svg"
  },
  "metadata": {
    "title": "NVDA closing price",
    "description": "Daily close for NVIDIA Corporation",
    "identifier": "ticker:NVDA",
    "subject": "price;equity",
    "type": "Dataset",
    "format": "application/json",
    "language": "en",
    "date": "2026-10-14T12:00:00Z"
  }
}
```

```json
{
  "type": "fdc3.data.appOffer",
  "id": {
    "dataId": "offer-rates-delta-7"
  },
  "source": {
    "appId": "myorg.risk-book",
    "instanceId": "inst-book-7"
  },
  "contextType": "myorg.riskBook",
  "schemaUrl": "https://schemas.myorg.example/fdc3/riskBook.schema.json",
  "displayMetadata": {
    "name": "Rates book · delta",
    "color": "0x336699"
  },
  "metadata": {
    "title": "Rates book delta",
    "creator": "Risk Desk",
    "publisher": "MyOrg",
    "subject": "rates;delta",
    "type": "Dataset",
    "coverage": "Rates",
    "rights": "Internal use only"
  }
}
```

