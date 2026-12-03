---
id: AskAgent
sidebar_label: AskAgent
title: AskAgent
hide_title: true
---
# `AskAgent`

[@experimental](/docs/fdc3-compliance#experimental-features) Open an agent session with an agentic app (typically an agent harness). The IntentResult is a **PrivateChannel** used to carry AG-UI conversation envelopes (`fdc3.ai.agui.run` / `fdc3.ai.agui.event`).

## Intent Name

`AskAgent`

## Display Name

`Ask Agent`

## Possible Contexts

- [Agent Query](../../context/ref/ai/AgentQuery)

## Result Type

A PrivateChannel (session pipe). Conversation turns after bootstrap use `fdc3.ai.agui.run` / `fdc3.ai.agui.event` on that channel.

## Example

```js
const query = {
  type: 'fdc3.ai.agentQuery',
  text: 'Compare AAPL vs MSFT revenue',
  model: 'openai:gpt-4o'
};

const resolution = await fdc3.raiseIntent('AskAgent', query, { appId: 'aipa-agent-harness' });
const channel = await resolution.getResult(); // PrivateChannel
```

## See Also

- [fdc3.ai proposed extension](../../proposals/fdc3-ai)
- [Agent Query](../../context/ref/ai/AgentQuery)
- [AG-UI Run](../../context/ref/ai/AG-UIRun)
- [AG-UI Event](../../context/ref/ai/AG-UIEvent)
