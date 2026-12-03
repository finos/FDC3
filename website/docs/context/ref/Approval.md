---
title: Approval
sidebar_label: Approval

---

# Approval

[@experimental](/docs/fdc3-compliance#experimental-features) A proposed or in-flight approval of an `fdc3.action`. Used as the input to `GetApproval`, `UpdateApproval`, `CancelApproval`, `ViewApproval` and `ReviewApproval`, and as the IntentResult of `UpdateApproval` and `CancelApproval`. `subject` is the action to perform if approved. `status` is the lifecycle state: omit it or send `pending` when raising `GetApproval`; the approving application assigns `id.approvalId` and updates `status` as the decision proceeds. `cancelled` is produced by `CancelApproval` (or by the approving application invalidating the request). `GetApproval`'s IntentResult is still the target application's result, forwarded by the approving application — not this context.

## Schema

[https://fdc3.finos.org/schemas/next/context/approval.schema.json](pathname:///schemas/next/context/approval.schema.json) ([github](https://github.com/finos/FDC3/tree/main/packages/fdc3-context/schemas/context/approval.schema.json))

## Type

`fdc3.approval`

## Properties

<details>
  <summary><code>id</code> <strong>(required)</strong></summary>

**type**: `object`

**Subproperties:**

<details>
  <summary><code>requestId</code></summary>

**type**: `string`

Caller-generated correlation and retry identifier. Reusing this identifier with a different subject or request content is an error. Identical request IDs from different callers must not collide.

</details>

<details>
  <summary><code>approvalId</code></summary>

**type**: `string`

Durable identifier assigned by the approving application.

</details>

FDC3 context `id` map. `requestId` is the caller-generated correlation and retry identifier, scoped by the provider to the authenticated caller. `approvalId` is the durable identifier assigned by the approving application after it accepts the request. At least one is required.

</details>

<details>
  <summary><code>name</code></summary>

**type**: `string`

Optional short display label.

</details>

<details>
  <summary><code>subject</code> <strong>(required)</strong></summary>

**type**: [Action](/docs/next/context/ref/Action)

The `fdc3.action` that needs approval. After a terminal `approved` decision, the approving application performs this action (`raiseIntent` or `broadcast`) once, signed as itself, and forwards the target's IntentResult to the raising application.

</details>

<details>
  <summary><code>reason</code></summary>

**type**: `string`

Explanation of why approval is being requested. Informational; the approving application validates the applicable policy.

</details>

<details>
  <summary><code>status</code></summary>

**type**: `string` with values:
- `pending`,
- `approved`,
- `rejected`,
- `cancelled`,
- `expired`

Lifecycle state. Omit or send `pending` when raising `GetApproval`. The initial lifecycle is `pending` followed by one terminal outcome (`approved`, `rejected`, `cancelled`, or `expired`). Terminal approvals are not reopened.

</details>

<details>
  <summary><code>updatedAt</code></summary>

**type**: `string`

Time of the state snapshot, as an RFC 3339 timestamp.

</details>

<details>
  <summary><code>expiresAt</code></summary>

**type**: `string`

Review deadline as an RFC 3339 timestamp. Present only while `status` is `pending`. The approving application may enforce a different deadline than the one requested. Omitted after a terminal outcome — the deadline no longer applies.

</details>

<details>
  <summary><code>decisionReason</code></summary>

**type**: `string`

Explanation accompanying the final outcome, where appropriate to disclose.

</details>

## Examples

```json
{
  "type": "fdc3.approval",
  "id": {
    "requestId": "req-123"
  },
  "name": "Approve order above trading limit",
  "subject": {
    "type": "fdc3.action",
    "action": "raiseIntent",
    "title": "Submit order ORD-123",
    "intent": "demo.SubmitOrder",
    "context": {
      "type": "demo.order",
      "id": {
        "orderId": "ORD-123",
        "version": "3"
      },
      "name": "Buy 200 NVDA",
      "instrument": {
        "type": "fdc3.instrument",
        "name": "NVIDIA",
        "id": {
          "ticker": "NVDA"
        }
      },
      "side": "buy",
      "quantity": 200,
      "date": "2026-11-03T18:55:00Z",
      "orderType": "market"
    }
  },
  "reason": "Order exceeds the GBP 100,000 approval threshold",
  "status": "pending",
  "expiresAt": "2026-11-03T20:00:00Z"
}
```

```json
{
  "type": "fdc3.approval",
  "id": {
    "approvalId": "approval-456",
    "requestId": "req-123"
  },
  "name": "Approval for order ORD-123",
  "subject": {
    "type": "fdc3.action",
    "action": "raiseIntent",
    "title": "Submit order ORD-123",
    "intent": "demo.SubmitOrder",
    "context": {
      "type": "demo.order",
      "id": {
        "orderId": "ORD-123",
        "version": "3"
      }
    }
  },
  "status": "pending",
  "updatedAt": "2026-11-03T19:00:00Z",
  "expiresAt": "2026-11-03T20:00:00Z"
}
```

```json
{
  "type": "fdc3.approval",
  "id": {
    "approvalId": "approval-456",
    "requestId": "req-123"
  },
  "name": "Approval for order ORD-123",
  "subject": {
    "type": "fdc3.action",
    "action": "raiseIntent",
    "title": "Submit order ORD-123",
    "intent": "demo.SubmitOrder",
    "context": {
      "type": "demo.order",
      "id": {
        "orderId": "ORD-123",
        "version": "3"
      }
    }
  },
  "reason": "Order exceeds the GBP 100,000 approval threshold",
  "status": "approved",
  "updatedAt": "2026-11-03T19:12:00Z",
  "decisionReason": "Within desk mandate after limit-exception review"
}
```

```json
{
  "type": "fdc3.approval",
  "id": {
    "approvalId": "approval-456",
    "requestId": "req-123"
  },
  "name": "Approval for order ORD-123",
  "subject": {
    "type": "fdc3.action",
    "action": "raiseIntent",
    "title": "Submit order ORD-123",
    "intent": "demo.SubmitOrder",
    "context": {
      "type": "demo.order",
      "id": {
        "orderId": "ORD-123",
        "version": "3"
      }
    }
  },
  "reason": "Order exceeds the GBP 100,000 approval threshold",
  "status": "rejected",
  "updatedAt": "2026-11-03T19:12:00Z",
  "decisionReason": "Position would breach the NVDA single-name limit"
}
```

```json
{
  "type": "fdc3.approval",
  "id": {
    "approvalId": "approval-456",
    "requestId": "req-123"
  },
  "name": "Approval for order ORD-123",
  "subject": {
    "type": "fdc3.action",
    "action": "raiseIntent",
    "title": "Submit order ORD-123",
    "intent": "demo.SubmitOrder",
    "context": {
      "type": "demo.order",
      "id": {
        "orderId": "ORD-123",
        "version": "3"
      }
    }
  },
  "reason": "Order exceeds the GBP 100,000 approval threshold",
  "status": "cancelled",
  "updatedAt": "2026-11-03T19:08:00Z",
  "decisionReason": "Requester withdrew the order"
}
```

