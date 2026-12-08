---
id: UpdateApproval
sidebar_label: UpdateApproval
title: UpdateApproval
hide_title: true
---
# `UpdateApproval`

[@experimental](/docs/fdc3-compliance#experimental-features) Refresh a snapshot of an existing approval without changing the decision. Raise with [`fdc3.approval`](../../context/ref/Approval) including `id.requestId` and/or `id.approvalId`. IntentResult is the approving application's latest approval context.

## Intent Name

`UpdateApproval`

## Display Name

`Update Approval`

## Possible Contexts

- [Approval](../../context/ref/Approval)

## Result Type

- [Approval](../../context/ref/Approval)

## Example

```js
const locator = {
  type: 'fdc3.approval',
  id: { approvalId: 'approval-456', requestId: 'req-123' },
  subject: { /* same action as originally submitted */ }
};

const resolution = await fdc3.raiseIntent('UpdateApproval', locator);
const ticket = await resolution.getResult();
```

## See Also

- [fdc3.approval proposed extension](../../proposals/fdc3-approval)
- [GetApproval](GetApproval)
- [Approval](../../context/ref/Approval)
