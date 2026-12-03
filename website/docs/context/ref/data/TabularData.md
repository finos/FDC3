---
title: Tabular Data
sidebar_label: Tabular Data

---

# Tabular Data

[@experimental](/docs/fdc3-compliance#experimental-features) Tabular payload (columns + rows) for a data app. A common IntentResult of `GetData` when the offer’s `contextType` is `fdc3.data.tabularData` (other offers may return other FDC3 context types). Also used as the context for `fdc3.open` / `ViewData` (seed or replace-in-place). Optionally embeds a standard `fdc3.chart` when the consumer should display the same data as a chart. Prefer targeted intents over user-channel broadcast.

## Schema

[https://fdc3.finos.org/schemas/next/context/data.tabularData.schema.json](pathname:///schemas/next/context/data.tabularData.schema.json) ([github](https://github.com/finos/FDC3/tree/main/packages/fdc3-context/schemas/context/data.tabularData.schema.json))

## Type

`fdc3.data.tabularData`

## Properties

<details>
  <summary><code>instanceId</code></summary>

**type**: `string`

Optional instance this payload came from or should replace.

</details>

<details>
  <summary><code>title</code></summary>

**type**: `string`

Human-readable title for the surface.

</details>

<details>
  <summary><code>columns</code> <strong>(required)</strong></summary>

**type**: `array`

<details>
  <summary><code>Items</code></summary>

**type**: `string`

</details>

Column names for the table.

</details>

<details>
  <summary><code>rows</code> <strong>(required)</strong></summary>

**type**: `array`

<details>
  <summary><code>Items</code></summary>

**type**: `array`

<details>
  <summary><code>Items</code></summary>

</details>

</details>

Row values. Each row is an array of cell values aligned with `columns`.

</details>

<details>
  <summary><code>chart</code></summary>

**All of:**

- **type**: [Chart](/docs/next/context/ref/Chart)

Optional embedded [`fdc3.chart`](https://fdc3.finos.org/docs/next/context/Chart) context. When present, the consumer MAY render this tabular payload as a chart using the chart’s style / range / instruments (and `otherConfig`) rather than as a plain table. The authoritative cell data remains in `columns` / `rows`.

</details>

## Examples

```json
{
  "type": "fdc3.data.tabularData",
  "instanceId": "wid-prices-1",
  "title": "Closing prices",
  "columns": [
    "date",
    "AAPL",
    "MSFT",
    "NVDA"
  ],
  "rows": [
    [
      "2026-10-12",
      178.42,
      416.15,
      132.8
    ],
    [
      "2026-10-13",
      179.1,
      418.02,
      134.25
    ],
    [
      "2026-10-14",
      180.55,
      419.7,
      135.9
    ]
  ]
}
```

```json
{
  "type": "fdc3.data.tabularData",
  "title": "Closing prices (chart)",
  "columns": [
    "date",
    "AAPL",
    "MSFT",
    "NVDA"
  ],
  "rows": [
    [
      "2026-10-12",
      178.42,
      416.15,
      132.8
    ],
    [
      "2026-10-13",
      179.1,
      418.02,
      134.25
    ],
    [
      "2026-10-14",
      180.55,
      419.7,
      135.9
    ]
  ],
  "chart": {
    "type": "fdc3.chart",
    "instruments": [
      {
        "type": "fdc3.instrument",
        "id": {
          "ticker": "AAPL"
        }
      },
      {
        "type": "fdc3.instrument",
        "id": {
          "ticker": "MSFT"
        }
      },
      {
        "type": "fdc3.instrument",
        "id": {
          "ticker": "NVDA"
        }
      }
    ],
    "range": {
      "type": "fdc3.timeRange",
      "startTime": "2026-10-12T00:00:00.000Z",
      "endTime": "2026-10-14T23:59:59.000Z"
    },
    "style": "line"
  }
}
```

