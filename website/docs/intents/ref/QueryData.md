---
id: QueryData
sidebar_label: QueryData
title: QueryData
hide_title: true
---
# `QueryData`

[@experimental](/docs/fdc3-compliance#experimental-features) Ask a data app which shareable datasets it can offer. Typically raised after `findIntent('QueryData', …)` at each resolving app; each IntentResult is one `fdc3.data.appOffer`.

## Intent Name

`QueryData`

## Display Name

`Query Data`

## Possible Contexts

- [Nothing](../../context/ref/Nothing)

## Result Type

- [App Offer](../../context/ref/data/AppOffer)

## Example

```js
const apps = await fdc3.findIntent('QueryData', { type: 'fdc3.nothing' });
for (const app of apps.apps) {
  const resolution = await fdc3.raiseIntent('QueryData', { type: 'fdc3.nothing' }, app);
  const offer = await resolution.getResult(); // fdc3.data.appOffer
}
```

## See Also

- [fdc3.data proposed extension](../../proposals/fdc3-data)
- [GetData](GetData)
- [App Offer](../../context/ref/data/AppOffer)
