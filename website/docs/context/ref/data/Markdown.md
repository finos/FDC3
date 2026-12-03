---
title: Markdown
sidebar_label: Markdown

---

# Markdown

[@experimental](/docs/fdc3-compliance#experimental-features) Markdown payload for a data app. Used as the context for `fdc3.open` / `ViewData` (seed or replace-in-place), parallel to `fdc3.data.tabularData`. Distinct from AG-UI assistant text on the chat PrivateChannel.

## Schema

[https://fdc3.finos.org/schemas/next/context/data.markdown.schema.json](pathname:///schemas/next/context/data.markdown.schema.json) ([github](https://github.com/finos/FDC3/tree/main/packages/fdc3-context/schemas/context/data.markdown.schema.json))

## Type

`fdc3.data.markdown`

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
  <summary><code>markdown</code> <strong>(required)</strong></summary>

**type**: `string`

Document body as CommonMark / GFM markdown.

</details>

## Example

```json
{
  "type": "fdc3.data.markdown",
  "title": "Risk summary",
  "markdown": "## Concentration\n\nEnergy is **42%** of portfolio MV."
}
```

