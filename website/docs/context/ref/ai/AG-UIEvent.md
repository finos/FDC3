---
title: AG-UI Event
sidebar_label: AG-UI Event

---

# AG-UI Event

[@experimental](/docs/fdc3-compliance#experimental-features) Primarily harness → UI. One AG-UI Event plus a monotonic seq for channel ordering. May also travel UI → harness for mid-run TOOL_CALL_RESULT if required by the chat library. The event shape is the published AG-UI 1.0 schema (not redefined here).

## Schema

[https://fdc3.finos.org/schemas/next/context/ai.agui.event.schema.json](pathname:///schemas/next/context/ai.agui.event.schema.json) ([github](https://github.com/finos/FDC3/tree/main/packages/fdc3-context/schemas/context/ai.agui.event.schema.json))

## Type

`fdc3.ai.agui.event`

## Properties

<details>
  <summary><code>seq</code> <strong>(required)</strong></summary>

**type**: `integer`

Monotonic per PrivateChannel session. Consumers apply in order; ignore duplicates; buffer gaps briefly.

</details>

<details>
  <summary><code>event</code> <strong>(required)</strong></summary>

**type**: `object`

One AG-UI Event object as defined by https://ag-ui.com/spec/1.0/schema.json#Event (not redefined here).

</details>

## Example

```json
{
  "type": "fdc3.ai.agui.event",
  "seq": 42,
  "event": {
    "type": "TEXT_MESSAGE_CONTENT",
    "messageId": "a-1",
    "delta": "VaR "
  }
}
```

