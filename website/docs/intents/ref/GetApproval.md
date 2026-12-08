---
id: GetApproval
sidebar_label: GetApproval
title: GetApproval
hide_title: true
---
# `GetApproval`

[@experimental](/docs/fdc3-compliance#experimental-features) Start an approval workflow. Raise with an [`fdc3.approval`](../../context/ref/Approval) whose `id.requestId` is set by the caller and whose `subject` is the [`fdc3.action`](../../context/ref/Action) to perform if approved. The approving application later executes that action and forwards the **target application's** IntentResult as the result of `GetApproval`.

## Intent Name

`GetApproval`

## Display Name

`Get Approval`

## Possible Contexts

- [Approval](../../context/ref/Approval)

## Result Type

The target application's IntentResult for the approved `subject` action (forwarded by the approving application). Not an `fdc3.approval` snapshot — use [`UpdateApproval`](UpdateApproval) for that.

## Example

```js
const draft = {
  type: 'fdc3.approval',
  id: { requestId: 'req-123' },
  status: 'pending',
  subject: {
    type: 'fdc3.action',
    action: 'raiseIntent',
    title: 'Sell AAPL',
    intent: 'StartOrder',
    context: { type: 'fdc3.order', /* … */ }
  }
};

const resolution = await fdc3.raiseIntent('GetApproval', draft);
const targetResult = await resolution.getResult();
```

## See Also

- [fdc3.approval proposed extension](../../proposals/fdc3-approval)
- [UpdateApproval](UpdateApproval)
- [Approval](../../context/ref/Approval)
