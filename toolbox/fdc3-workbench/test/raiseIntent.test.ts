/**
 * SPDX-License-Identifier: Apache-2.0
 * Copyright FINOS FDC3 contributors - see NOTICE file
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { supportsContextFreeIntents } from '../src/utility/Fdc3Api.js';
import { codeExamples } from '../src/fixtures/codeExamples.js';
import intentStore from '../src/store/IntentStore.js';
import systemLogStore from '../src/store/SystemLogStore.js';

const { agent } = vi.hoisted(() => ({
  agent: { getInfo: vi.fn(), raiseIntent: vi.fn() },
}));

vi.mock('../src/utility/Fdc3Api.js', async importOriginal => ({
  ...(await importOriginal<typeof import('../src/utility/Fdc3Api.js')>()),
  getWorkbenchAgent: vi.fn(async () => agent),
}));
vi.mock('../src/store/AppChannelStore.js', () => ({ default: {} }));
vi.mock('../src/store/PrivateChannelStore.js', () => ({ default: {} }));

beforeEach(() => {
  vi.clearAllMocks();
  systemLogStore.logList.splice(0);
  agent.getInfo.mockResolvedValue({ fdc3Version: '3.0', providerVersion: '2.0' });
  agent.raiseIntent.mockResolvedValue({ source: { appId: 'chart' } });
});

describe('specification version support', () => {
  it.each(['2.0', '2.1', '2.2', '1.2', '', 'unknown', '3', '3.x', '3.0-beta', '3.0junk', undefined, null])(
    'rejects %s',
    version => expect(supportsContextFreeIntents(version)).toBe(false)
  );
  it.each(['3.0', '3.0.1', '3.1', '4.0', '10.0'])('supports %s', version => {
    expect(supportsContextFreeIntents(version)).toBe(true);
  });
});

describe('intent execution and examples', () => {
  it('omits the context argument and logs success', async () => {
    const result = await intentStore.raiseIntent('ViewChart', undefined);
    expect(agent.raiseIntent).toHaveBeenCalledExactlyOnceWith('ViewChart');
    expect(result).toEqual({ source: { appId: 'chart' } });
    expect(systemLogStore.logList.at(-1)?.type).toBe('success');
    expect(codeExamples.raiseIntentCall('ViewChart', undefined)).toBe('await fdc3.raiseIntent("ViewChart");');
  });

  it.each([{ type: 'fdc3.instrument', id: { ticker: 'AAPL' } }, { type: 'fdc3.nothing' }])(
    'preserves explicit $type context',
    async context => {
      await intentStore.raiseIntent('ViewChart', context);
      expect(agent.raiseIntent).toHaveBeenCalledExactlyOnceWith('ViewChart', context);
      expect(agent.getInfo).not.toHaveBeenCalled();
      expect(codeExamples.raiseIntentCall('ViewChart', JSON.stringify(context))).toBe(
        `const context = ${JSON.stringify(context)};\nawait fdc3.raiseIntent("ViewChart", context);`
      );
    }
  );

  it.each([{ appId: 'chart' }, { appId: 'chart', instanceId: 'one' }])('preserves target %j', async target => {
    await intentStore.raiseIntent('ViewChart', undefined, target);
    expect(agent.raiseIntent).toHaveBeenCalledExactlyOnceWith('ViewChart', undefined, target);
    expect(codeExamples.raiseIntentCall('ViewChart', undefined, JSON.stringify(target))).toBe(
      `await fdc3.raiseIntent("ViewChart", undefined, ${JSON.stringify(target)});`
    );
    agent.raiseIntent.mockClear();
    const context = { type: 'fdc3.nothing' };
    await intentStore.raiseIntent('ViewChart', context, target);
    expect(agent.raiseIntent).toHaveBeenCalledExactlyOnceWith('ViewChart', context, target);
  });

  it.each(['2.0', '2.1', '2.2', undefined, 'invalid'])('blocks stale selection on %s', async version => {
    agent.getInfo.mockResolvedValue({ fdc3Version: version, providerVersion: '9.0' });
    await intentStore.raiseIntent('ViewChart', undefined);
    expect(agent.raiseIntent).not.toHaveBeenCalled();
    expect(systemLogStore.logList.at(-1)?.type).toBe('error');
  });

  it('keeps Desktop Agent errors visible', async () => {
    agent.raiseIntent.mockRejectedValue('NoAppsFound');
    await intentStore.raiseIntent('ViewChart', undefined);
    expect(systemLogStore.logList.at(-1)).toMatchObject({ type: 'error', body: '"NoAppsFound"' });
  });

  it('fails safely when metadata cannot be retrieved', async () => {
    agent.getInfo.mockRejectedValue(new Error('Disconnected'));
    await intentStore.raiseIntent('ViewChart', undefined);
    expect(agent.raiseIntent).not.toHaveBeenCalled();
    expect(systemLogStore.logList.at(-1)?.type).toBe('error');
  });
});
