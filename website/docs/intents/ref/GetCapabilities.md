---
id: GetCapabilities
sidebar_label: GetCapabilities
title: GetCapabilities
hide_title: true
---
# `GetCapabilities`

[@experimental](/docs/fdc3-compliance#experimental-features) Retrieve a catalog slice from a capability responder: apps, intents, context types, a context JSON Schema, or a full App Directory record. The request’s `capability` field selects the IntentResult type.

## Intent Name

`GetCapabilities`

## Display Name

`Get Capabilities`

## Possible Contexts

- [Capability Request](../../context/ref/capability/CapabilityRequest)

## Result Type

Depends on `capability`:

| `capability` | Result |
| --- | --- |
| `apps` | [App Directory](../../context/ref/capability/AppDirectory) |
| `intents` | [Intent List](../../context/ref/capability/IntentList) |
| `contextTypes` | [Context Type List](../../context/ref/capability/ContextTypeList) |
| `contextSchema` | [Context Schema](../../context/ref/capability/ContextSchema) |
| `appDirectoryRecord` | [App Directory Record](../../context/ref/capability/AppDirectoryRecord) |

## Example

```js
const request = {
  type: 'fdc3.capability.request',
  capability: 'intents'
};

const resolution = await fdc3.raiseIntent('GetCapabilities', request);
const intentList = await resolution.getResult(); // fdc3.capability.intentList
```

## See Also

- [fdc3.capability proposed extension](../../proposals/fdc3-capability)
- [Capability Request](../../context/ref/capability/CapabilityRequest)
