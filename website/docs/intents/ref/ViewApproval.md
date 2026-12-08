---
id: ViewApproval
sidebar_label: ViewApproval
title: ViewApproval
hide_title: true
---
# `ViewApproval`

[@experimental](/docs/fdc3-compliance#experimental-features) Open or focus a read-only view of an approval ticket (status, history, subject). Raise with [`fdc3.approval`](../../context/ref/Approval) that includes at least `id.requestId` or `id.approvalId`.

## Intent Name

`ViewApproval`

## Display Name

`View Approval`

## Possible Contexts

- [Approval](../../context/ref/Approval)

## Example

```js
const ticket = {
  type: 'fdc3.approval',
  id: { approvalId: 'approval-456' },
  subject: { /* … */ }
};

await fdc3.raiseIntent('ViewApproval', ticket);
```

## See Also

- [fdc3.approval proposed extension](../../proposals/fdc3-approval)
- [ReviewApproval](ReviewApproval)
- [Approval](../../context/ref/Approval)
