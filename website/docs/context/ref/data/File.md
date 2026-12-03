---
title: File
sidebar_label: File

---

# File

[@experimental](/docs/fdc3-compliance#experimental-features) A file payload for data apps and agent sessions. Identified by `id.fileId` so other contexts (e.g. `RunAgentInput.forwardedProps.fileIds` / AG-UI runs) can reference it without embedding bytes. Carry content via `content_b64` or `url` (mutually exclusive). Prefer targeted intents / PrivateChannel delivery over user-channel broadcast for large payloads.

## Schema

[https://fdc3.finos.org/schemas/next/context/data.file.schema.json](pathname:///schemas/next/context/data.file.schema.json) ([github](https://github.com/finos/FDC3/tree/main/packages/fdc3-context/schemas/context/data.file.schema.json))

## Type

`fdc3.data.file`

## Properties

<details>
  <summary><code>id</code> <strong>(required)</strong></summary>

**type**: `object`

**Subproperties:**

<details>
  <summary><code>fileId</code> <strong>(required)</strong></summary>

**type**: `string`

Conversation-scoped id referenced by agentQuery.fileIds and tools.

</details>

Stable identifiers. `fileId` is required for session references.

</details>

<details>
  <summary><code>name</code> <strong>(required)</strong></summary>

**type**: `string`

Display name (e.g. memo.pdf).

</details>

<details>
  <summary><code>format</code> <strong>(required)</strong></summary>

**type**: `string` with values:
- `pdf`,
- `docx`,
- `txt`,
- `md`,
- `html`

File format hint.

</details>

<details>
  <summary><code>content_b64</code></summary>

**type**: `string`

Base64-encoded file bytes. Mutually exclusive with `url`.

</details>

<details>
  <summary><code>url</code></summary>

**type**: `string`

Fetchable URL for the file body. Mutually exclusive with `content_b64`.

</details>

## Example

```json
{
  "type": "fdc3.data.file",
  "id": {
    "fileId": "file-1"
  },
  "name": "memo.md",
  "format": "md",
  "content_b64": "IyBIZWxsbw=="
}
```

