---
title: Agent Query
sidebar_label: Agent Query

---

# Agent Query

[@experimental](/docs/fdc3-compliance#experimental-features) AskAgent bootstrap (FDC3). Opens a session; IntentResult is a PrivateChannel. Not an AG-UI type — conversation turns after ready use fdc3.ai.agui.run / agui.event. Optional text may seed the first turn; otherwise the first utterance is sent later as agui.run.

## Schema

[https://fdc3.finos.org/schemas/next/context/ai.agentQuery.schema.json](pathname:///schemas/next/context/ai.agentQuery.schema.json) ([github](https://github.com/finos/FDC3/tree/main/packages/fdc3-context/schemas/context/ai.agentQuery.schema.json))

## Type

`fdc3.ai.agentQuery`

## Properties

<details>
  <summary><code>threadId</code></summary>

**type**: `string`

Optional client-suggested thread id; harness may ignore and issue its own in ready.

</details>

<details>
  <summary><code>text</code></summary>

**type**: `string,null`

Optional user utterance for this turn. Null/omitted for session-start only.

</details>

<details>
  <summary><code>model</code></summary>

**type**: `string`

Optional model id hint (e.g. openai:gpt-4o).

</details>

<details>
  <summary><code>fileIds</code></summary>

**type**: `array`

<details>
  <summary><code>Items</code></summary>

**type**: `string`

</details>

References to `fdc3.data.file` ids already delivered on this session (PrivateChannel). Omit to use all staged session files. Do not embed file bytes here.

</details>

## Examples

```json
{
  "type": "fdc3.ai.agentQuery"
}
```

```json
{
  "type": "fdc3.ai.agentQuery",
  "text": "Compare AAPL vs MSFT revenue",
  "model": "openai:gpt-4o"
}
```

```json
{
  "type": "fdc3.ai.agentQuery",
  "text": "Summarise the attached memo",
  "fileIds": [
    "file-1"
  ]
}
```

