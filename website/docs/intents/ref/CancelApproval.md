---
id: CancelApproval
sidebar_label: CancelApproval
title: CancelApproval
hide_title: true
---
# `CancelApproval`

[@experimental](/docs/fdc3-compliance#experimental-features) Withdraw a pending approval request. Raise with [`fdc3.approval`](../../context/ref/Approval) including `id.requestId` and/or `id.approvalId`. IntentResult reflects `status: 'cancelled'`. An outstanding [`GetApproval`](GetApproval) completes with an error.

## Intent Name

`CancelApproval`

## Display Name

`Cancel Approval`

## Possible Contexts

- [Approval](../../context/ref/Approval)

## Result Type

- [Approval](../../context/ref/Approval)

## Example

```js
const cancel = {
  type: 'fdc3.approval',
  id: { approvalId: 'approval-456', requestId: 'req-123' },
  status: 'cancelled',
  subject: { /* same action as originally submitted */ }
};

const resolution = await fdc3.raiseIntent('CancelApproval', cancel);
await resolution.getResult();
```

## See Also

- [fdc3.approval proposed extension](../../proposals/fdc3-approval)
- [GetApproval](GetApproval)
- [Approval](../../context/ref/Approval)
