---
id: ReviewApproval
sidebar_label: ReviewApproval
title: ReviewApproval
hide_title: true
---
# `ReviewApproval`

[@experimental](/docs/fdc3-compliance#experimental-features) Open an interactive review UI for a pending approval so a human can approve, reject, or escalate. Raise with [`fdc3.approval`](../../context/ref/Approval) including `id.requestId` and/or `id.approvalId`. The decision is recorded through the provider's authenticated service — raising this intent alone does not grant review permission or record a decision.

## Intent Name

`ReviewApproval`

## Display Name

`Review Approval`

## Possible Contexts

- [Approval](../../context/ref/Approval)

## Result Type

No result required.

## Example

```js
const ticket = {
  type: 'fdc3.approval',
  id: { approvalId: 'approval-456' },
  status: 'pending',
  subject: { /* … */ }
};

await fdc3.raiseIntent('ReviewApproval', ticket);
```

## See Also

- [fdc3.approval proposed extension](../../proposals/fdc3-approval)
- [UpdateApproval](UpdateApproval)
- [ViewApproval](ViewApproval)
- [Approval](../../context/ref/Approval)
