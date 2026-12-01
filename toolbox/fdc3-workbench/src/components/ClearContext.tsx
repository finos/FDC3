/**
 * SPDX-License-Identifier: Apache-2.0
 * Copyright FINOS FDC3 contributors - see NOTICE file
 */

import React, { useEffect, useState } from 'react';
import { observer } from 'mobx-react';
import { Channel } from '@finos/fdc3';
import {
  Autocomplete,
  Button,
  Checkbox,
  FormControlLabel,
  Grid,
  IconButton,
  Link,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import FileCopyIcon from '@mui/icons-material/FileCopy';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { getWorkbenchAgent } from '../utility/Fdc3Api.js';
import contextStore from '../store/ContextStore.js';
import systemLogStore from '../store/SystemLogStore.js';
import { codeExamples } from '../fixtures/codeExamples.js';
import { copyToClipboard } from './common/CopyToClipboard.js';
import { openApiDocsLink } from '../fixtures/openApiDocs.js';

export const ClearContext = observer(
  ({ channel, isUserChannel = false }: { channel: Channel | null; isUserChannel?: boolean }) => {
    const [supported, setSupported] = useState(false);
    const [contextType, setContextType] = useState('');
    const [pending, setPending] = useState(false);
    const [clearAll, setClearAll] = useState(false);

    useEffect(() => {
      let active = true;

      getWorkbenchAgent()
        .then(agent => agent.getInfo())
        .then(info => {
          if (active) {
            setSupported(Number(info.fdc3Version.split('.')[0]) >= 3);
          }
        })
        .catch(() => {
          if (active) setSupported(false);
        });

      return () => {
        active = false;
      };
    }, []);

    if (!supported) return null;

    const type = clearAll ? undefined : contextType.trim() || undefined;
    const canClear = !!channel && typeof channel.clearContext === 'function' && (clearAll || !!type) && !pending;

    const options = Array.from(
      new Set(contextStore.contextsList.flatMap(({ template }) => (template?.type ? [template.type] : [])))
    ).sort();

    const handleClear = async () => {
      if (!channel || !canClear) return;

      setPending(true);
      const target = `${channel.id}: ${type ?? 'all contexts'}`;

      try {
        if (type === undefined) {
          await channel.clearContext();
        } else {
          await channel.clearContext(type);
        }

        systemLogStore.addLog({
          name: 'clearContext',
          type: 'success',
          value: target,
          variant: 'text',
        });
      } catch (error) {
        systemLogStore.addLog({
          name: 'clearContext',
          type: 'error',
          value: target,
          body: error instanceof Error ? error.message : String(error),
          variant: 'text',
        });
      } finally {
        setPending(false);
      }
    };

    return (
      <Grid container spacing={1} alignItems="center" sx={{ mt: 1 }}>
        <Grid item xs={12}>
          <Typography variant="h6" sx={{ fontSize: '14px' }}>
            Clear context
          </Typography>
        </Grid>
        <Grid item xs={12}>
          <FormControlLabel
            control={<Checkbox checked={clearAll} disabled={pending} onChange={(_, checked) => setClearAll(checked)} />}
            label="Clear all context types"
          />
        </Grid>
        <Grid item xs>
          <Autocomplete
            freeSolo
            disabled={clearAll || pending}
            size="small"
            options={options}
            inputValue={contextType}
            onInputChange={(_, value) => setContextType(value)}
            renderInput={params => (
              <TextField {...params} label="Context type" placeholder="Select or enter context type" />
            )}
          />
        </Grid>
        <Grid item>
          <Button variant="contained" color="primary" disabled={!canClear} onClick={handleClear}>
            {clearAll ? 'Clear all' : 'Clear context'}
          </Button>
        </Grid>
        <Grid item>
          <Tooltip title="Copy code example">
            <IconButton
              size="small"
              color="primary"
              aria-label="Copy clear context code example"
              disabled={!clearAll && !type}
              onClick={copyToClipboard(codeExamples.clearContext(type, isUserChannel), 'clearContext')}
            >
              <FileCopyIcon />
            </IconButton>
          </Tooltip>
        </Grid>
        <Grid item>
          <Link
            onClick={openApiDocsLink}
            target="FDC3APIDocs"
            href="https://fdc3.finos.org/docs/next/api/ref/Channel#clearcontext"
          >
            <InfoOutlinedIcon />
          </Link>
        </Grid>
      </Grid>
    );
  }
);
