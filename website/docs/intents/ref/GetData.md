---
id: GetData
sidebar_label: GetData
title: GetData
hide_title: true
---
# `GetData`

[@experimental](/docs/fdc3-compliance#experimental-features) Pull one advertised dataset from a data app. Raise a targeted intent with `fdc3.data.dataRequest` whose `id.dataId` echoes an offer from `QueryData`. The IntentResult type matches the offer’s `contextType` (or `fdc3.security.encryptedContext` when sensitive).

## Intent Name

`GetData`

## Display Name

`Get Data`

## Possible Contexts

- [Data Request](../../context/ref/data/DataRequest)

## Result Type

Whatever context type the chosen offer advertised (for example [Tabular Data](../../context/ref/data/TabularData), [Markdown](../../context/ref/data/Markdown), or [Encrypted Context Wrapper](../../context/ref/security/EncryptedContextWrapper)).

## Example

```js
const request = {
  type: 'fdc3.data.dataRequest',
  id: { dataId: 'portfolio-positions' }
};

const resolution = await fdc3.raiseIntent('GetData', request, {
  appId: 'aipa-portfolio',
  instanceId: '…'
});
const payload = await resolution.getResult();
```

## See Also

- [fdc3.data proposed extension](../../proposals/fdc3-data)
- [QueryData](QueryData)
- [Data Request](../../context/ref/data/DataRequest)
