---
id: ViewData
sidebar_label: ViewData
title: ViewData
hide_title: true
---
# `ViewData`

[@experimental](/docs/fdc3-compliance#experimental-features) Seed or replace the display context of a data app that is already open (or should be resolved by the user). Context types accepted for `ViewData` are declared by each app in its App Directory record.

## Intent Name

`ViewData`

## Display Name

`View Data`

## Possible Contexts

Any context type the target app advertises for `ViewData` (for example [Markdown](../../context/ref/data/Markdown), [Tabular Data](../../context/ref/data/TabularData), [Chart](../../context/ref/Chart)). Prefer `fdc3.open(appId, context)` when launching; use `ViewData` to refresh an open instance.

## Example

```js
const markdown = {
  type: 'fdc3.data.markdown',
  title: 'Summary',
  markdown: '## Findings\n…'
};

await fdc3.raiseIntent('ViewData', markdown, { appId: 'aipa-markdown-viewer' });
```

## See Also

- [fdc3.data proposed extension](../../proposals/fdc3-data)
- [QueryData](QueryData)
- [GetData](GetData)
