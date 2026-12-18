/**
 * SPDX-License-Identifier: Apache-2.0
 * Copyright FINOS FDC3 contributors - see NOTICE file
 */

import React, { act, StrictMode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import JSONEditor from 'jsoneditor';
import $RefParser from '@apidevtools/json-schema-ref-parser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { JsonInput } from '../src/components/common/JsonInput.js';

let container: HTMLDivElement;
let root: Root;
let mounted: boolean;

beforeEach(() => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  mounted = true;
});

afterEach(async () => {
  if (mounted) {
    await act(async () => root.unmount());
  }
  container.remove();
  vi.restoreAllMocks();
});

describe('JsonInput editor lifecycle', () => {
  it('keeps one editor after Strict Mode replays the mount effect and destroys it on unmount', async () => {
    const destroy = vi.spyOn(JSONEditor.prototype, 'destroy');
    await act(async () => {
      root.render(
        <StrictMode>
          <JsonInput json={{ type: 'fdc3.instrument' }} onChange={vi.fn()} />
        </StrictMode>
      );
      await vi.dynamicImportSettled();
    });
    await act(async () => {
      await vi.dynamicImportSettled();
    });
    expect(container.querySelectorAll('.jsoneditor')).toHaveLength(1);

    await act(async () => root.unmount());
    mounted = false;
    expect(destroy).toHaveBeenCalledOnce();
  });

  it('does not create an editor if schema loading finishes after unmount', async () => {
    let resolveSchema!: () => void;
    const schemaPromise = new Promise<void>(resolve => {
      resolveSchema = resolve;
    });
    vi.spyOn($RefParser, 'dereference').mockReturnValue(schemaPromise);
    await act(async () => {
      root.render(<JsonInput schema={{ type: 'object' }} onChange={vi.fn()} />);
    });
    const editorContainer =
      container.querySelector('.jsoneditor')?.parentElement ?? container.firstElementChild?.firstElementChild;

    await act(async () => root.unmount());
    mounted = false;
    await act(async () => {
      resolveSchema();
      await vi.dynamicImportSettled();
    });
    expect(editorContainer?.querySelectorAll('.jsoneditor')).toHaveLength(0);
  });
});
