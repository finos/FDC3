---
title: AG-UI Run
sidebar_label: AG-UI Run

---

# AG-UI Run

[@experimental](/docs/fdc3-compliance#experimental-features) UI → harness. Wraps one AG-UI RunAgentInput verbatim. Starts or continues a run on the session PrivateChannel. The input shape is the published AG-UI 1.0 schema (not redefined here).

## Schema

[https://fdc3.finos.org/schemas/next/context/ai.agui.run.schema.json](pathname:///schemas/next/context/ai.agui.run.schema.json) ([github](https://github.com/finos/FDC3/tree/main/packages/fdc3-context/schemas/context/ai.agui.run.schema.json))

## Type

`fdc3.ai.agui.run`

## Properties

<details>
  <summary><code>input</code> <strong>(required)</strong></summary>

**type**: `object`

AG-UI RunAgentInput object as defined by https://ag-ui.com/spec/1.0/schema.json#RunAgentInput (not redefined here).

</details>

## Example

```json
{
  "type": "fdc3.ai.agui.run",
  "input": {
    "threadId": "t-1",
    "runId": "r-1",
    "messages": [
      {
        "id": "m-1",
        "role": "user",
        "content": "Risk on my portfolio"
      }
    ],
    "tools": [],
    "context": [],
    "forwardedProps": {
      "fileIds": [
        "file-1"
      ]
    }
  }
}
```

