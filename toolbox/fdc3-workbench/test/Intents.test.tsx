/**
 * SPDX-License-Identifier: Apache-2.0
 * Copyright FINOS FDC3 contributors - see NOTICE file
 */
import React from 'react';
import ReactDOM from 'react-dom';
import { act, Simulate } from 'react-dom/test-utils';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { Intents } from '../src/components/Intents.js';

const mocks = vi.hoisted(() => ({
  getInfo: vi.fn(),
  raiseIntent: vi.fn(),
  findIntentsByContext: vi.fn(),
  copy: vi.fn(),
}));

vi.mock('../src/utility/Fdc3Api.js', async importOriginal => ({
  ...(await importOriginal<typeof import('../src/utility/Fdc3Api.js')>()),
  getWorkbenchAgent: async () => mocks,
}));
vi.mock('../src/store/IntentStore.js', () => ({
  default: { intentsList: [{ title: 'ViewChart', value: 'ViewChart' }], raiseIntent: mocks.raiseIntent },
}));
vi.mock('../src/components/common/CopyToClipboard.js', () => ({ copyToClipboard: mocks.copy }));
vi.mock('../src/components/IntentResolutionField.js', () => ({ IntentResolutionField: () => null }));
// Exercise the Workbench's state and handlers independently of MUI's popup implementation.
vi.mock('mobx-react', () => ({ observer: (component: unknown) => component }));
vi.mock('../src/components/common/TemplateTextField.js', () => ({
  TemplateTextField: ({ helperText }: { helperText?: string }) => <span>{helperText}</span>,
}));
vi.mock('@mui/icons-material/FileCopy', () => ({ default: () => null }));
vi.mock('@mui/icons-material/AddCircleOutline', () => ({ default: () => null }));
vi.mock('@mui/icons-material/InfoOutlined', () => ({ default: () => null }));
vi.mock('@mui/material/Autocomplete', () => ({ createFilterOptions: () => (options: unknown[]) => options }));
vi.mock('@mui/material', () => {
  const Wrapper = ({ children }: { children?: React.ReactNode }) => <div>{children}</div>;
  return {
    Grid: Wrapper,
    Typography: Wrapper,
    FormControl: Wrapper,
    InputLabel: Wrapper,
    MenuItem: Wrapper,
    Select: Wrapper,
    Radio: Wrapper,
    TextField: Wrapper,
    Link: Wrapper,
    ListSubheader: Wrapper,
    Checkbox: Wrapper,
    FormGroup: Wrapper,
    RadioGroup: Wrapper,
    Alert: Wrapper,
    ToggleButton: Wrapper,
    ToggleButtonGroup: Wrapper,
    Tooltip: Wrapper,
    Button: ({ children, onClick, disabled }: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
      <button type="button" onClick={onClick} disabled={disabled}>
        {children}
      </button>
    ),
    IconButton: ({ children, onClick, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
      <button type="button" onClick={onClick} aria-label={props['aria-label']}>
        {children}
      </button>
    ),
    Switch: ({ checked, onChange, disabled }: React.InputHTMLAttributes<HTMLInputElement>) => (
      <input type="checkbox" checked={checked} onChange={onChange} disabled={disabled} />
    ),
    FormControlLabel: ({ control, label }: { control: React.ReactNode; label: string }) => (
      <label>
        {control}
        {label}
      </label>
    ),
    Autocomplete: ({
      id,
      options,
      onChange,
      renderInput,
    }: {
      id?: string;
      renderInput: (params: object) => React.ReactNode;
      options: { title: string; value: string }[];
      onChange: (event: React.ChangeEvent<HTMLSelectElement>, value: { title: string; value: string } | null) => void;
    }) => (
      <>
        {renderInput({})}
        <select
          id={id}
          onChange={event => onChange(event, options.find(option => option.value === event.target.value) ?? null)}
        >
          <option value="">Select intent</option>
          {options.map(option => (
            <option key={option.value} value={option.value}>
              {option.title}
            </option>
          ))}
        </select>
      </>
    ),
  };
});
vi.mock('../src/components/ContextTemplates.js', () => ({
  ContextTemplates: ({ contextStateSetter }: { contextStateSetter: (context: { type: string } | null) => void }) => (
    <select
      data-context
      onChange={event => contextStateSetter(event.target.value ? { type: event.target.value } : null)}
    >
      <option value="">Invalid or missing context</option>
      <option value="fdc3.instrument">Instrument</option>
      <option value="fdc3.nothing">Nothing</option>
    </select>
  ),
}));

let container: HTMLDivElement;
beforeEach(() => {
  vi.useFakeTimers();
  vi.clearAllMocks();
  mocks.getInfo.mockResolvedValue({ fdc3Version: '3.0' });
  mocks.findIntentsByContext.mockResolvedValue([]);
  mocks.copy.mockReturnValue(() => {});
  container = document.createElement('div');
  document.body.append(container);
});
afterEach(() => {
  act(() => {
    ReactDOM.unmountComponentAtNode(container);
  });
  container.remove();
  vi.useRealTimers();
});

async function render() {
  await act(async () => {
    ReactDOM.render(<Intents handleTabChange={() => {}} />, container);
  });
}
function noContextSwitch() {
  return Array.from(container.querySelectorAll('label'))
    .find(label => label.textContent === 'No Context')
    ?.querySelector('input');
}
async function select(selector: string, value: string) {
  const input = container.querySelector<HTMLSelectElement>(selector)!;
  await act(async () => {
    input.value = value;
    Simulate.change(input);
  });
}
async function toggle() {
  const input = noContextSwitch()!;
  await act(async () => {
    input.click();
  });
}
async function raise() {
  await select('#raise-intent', 'ViewChart');
  const button = Array.from(container.querySelectorAll('button')).find(item => item.textContent === 'Raise intent')!;
  await act(async () => {
    button.click();
  });
}

it.each(['2.0', '2.1', '2.2', undefined, 'invalid'])('hides No Context for %s', async version => {
  mocks.getInfo.mockResolvedValue({ fdc3Version: version, providerVersion: '9.0' });
  await render();
  expect(noContextSwitch()).toBeUndefined();
});

it.each(['3.0', '3.1', '4.0'])('offers No Context for %s', async version => {
  mocks.getInfo.mockResolvedValue({ fdc3Version: version });
  await render();
  expect(noContextSwitch()).toBeDefined();
});

it('bypasses missing context, clears stale validation, and copies the omitted argument', async () => {
  await render();
  await raise();
  expect(mocks.raiseIntent).not.toHaveBeenCalled();
  expect(container.textContent).toContain('Select a context first');
  await toggle();
  await raise();
  expect(mocks.raiseIntent).toHaveBeenCalledExactlyOnceWith('ViewChart', undefined);
  expect(container.textContent).not.toContain('Select a context first');
  await act(async () => {
    container.querySelector<HTMLButtonElement>('[aria-label="Copy code example"]')!.click();
  });
  expect(mocks.copy).toHaveBeenCalledWith('await fdc3.raiseIntent("ViewChart");', 'raiseIntent');
  await toggle();
  await raise();
  expect(mocks.raiseIntent).toHaveBeenCalledTimes(1);
  expect(container.textContent).toContain('Select a context first');
});

it('preserves the context selection across mode changes', async () => {
  await render();
  await select('[data-context]', 'fdc3.nothing');
  await toggle();
  await raise();
  await toggle();
  await raise();
  expect(mocks.raiseIntent).toHaveBeenLastCalledWith('ViewChart', { type: 'fdc3.nothing' });
});

it('resets No Context when the connected agent version changes', async () => {
  await render();
  await toggle();
  mocks.getInfo.mockResolvedValue({ fdc3Version: '2.2' });
  await act(async () => {
    await vi.advanceTimersByTimeAsync(5000);
  });
  expect(noContextSwitch()).toBeUndefined();
  await raise();
  expect(mocks.raiseIntent).not.toHaveBeenCalled();
});
