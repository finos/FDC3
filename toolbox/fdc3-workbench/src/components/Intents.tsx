/**
 * SPDX-License-Identifier: Apache-2.0
 * Copyright FINOS FDC3 contributors - see NOTICE file
 */

import React, { ChangeEvent, ReactElement, useEffect, useRef, useState } from 'react';
import {
  agentSupportsNewInstance,
  AppMetadata,
  ContextType,
  getTargetOptions,
  getTargetOptionsForContext,
  getWorkbenchAgent,
  IntentResolution,
  IntentTargetOption,
} from '../utility/Fdc3Api.js';
import { toJS } from 'mobx';
import {
  Button,
  IconButton,
  Tooltip,
  Typography,
  Grid,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Radio,
  TextField,
  Switch,
  Link,
  ListSubheader,
  Checkbox,
  FormGroup,
  FormControlLabel,
  RadioGroup,
  Alert,
  ToggleButton,
  ToggleButtonGroup,
  Autocomplete,
  SelectChangeEvent,
} from '@mui/material';
import { createFilterOptions } from '@mui/material/Autocomplete';
import { observer } from 'mobx-react';
import FileCopyIcon from '@mui/icons-material/FileCopy';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import { ContextTemplates, ContextTemplatesHandle } from '../components/ContextTemplates.js';
import intentStore from '../store/IntentStore.js';
import { codeExamples } from '../fixtures/codeExamples.js';
import { openApiDocsLink } from '../fixtures/openApiDocs.js';
import { TemplateTextField } from './common/TemplateTextField.js';
import { copyToClipboard } from './common/CopyToClipboard.js';
import { IntentResolutionField } from './IntentResolutionField.js';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';

// interface copied from lib @material-ui/lab/Autocomplete
interface FilterOptionsState<T> {
  inputValue: string;
  getOptionLabel: (option: T) => string;
}

interface ListenerOptionType {
  title: string;
  value: string;
}

type ListenerSetValue = (value: ListenerOptionType | null) => void;

type ListenerSetError = (error: string | false) => void;

const styles = {
  root: {
    flexGrow: 1,
  },
  title: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  form: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    mt: 1,
    '& > *': {
      m: 1,
      marginLeft: '0px',
    },
  },
  controls: {
    '& > *:first-of-type': {
      marginLeft: 0,
    },
    '& > *': {
      mr: 1,
    },
    '& > *:last-child': {
      marginRight: 0,
    },
    '& .MuiIconButton-sizeSmall': {
      padding: '6px 0px 6px 0px',
    },
    '& > a': {
      display: 'flex',
      padding: '6px 0px 6px 0px',
    },
    display: 'flex',
    alignItems: 'center',
  },
  rightAlign: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  spread: {
    flexDirection: 'row',
    '& > *:first-of-type': {
      paddingLeft: '0px',
    },
  },
  textField: {
    width: '100%',
    '& input': {
      height: '29px',
      padding: '6px',
    },
  },
  h4: {
    fontSize: '22px',
  },
  field: {
    flexGrow: 1,
    mr: 1,
    minWidth: '190px',
  },
  border: {
    height: '1px',
    width: '100%',
    backgroundColor: '#acb2c0',
    marginTop: '24px',
    marginBottom: '16px',
  },
  bottomMargin: {
    mb: 1,
  },
  removeSidePadding: {
    paddingLeft: 0,
  },
  targetSelect: {
    width: '100%',
    mr: 1,
  },
  rightPadding: {
    pr: 0.5,
  },
  input: {
    color: '#0086bf',
    outline: '1px',
    '&.Mui-checked': {
      color: '#0086bf',
    },
  },
  toggle: {
    '&.Mui-selected': {
      color: '#0086bf',
      backgroundColor: 'rgba(0, 134, 191, 0.21)',
    },
  },
  indentLeft: {
    marginLeft: '30px',
  },
  caption: {
    color: '#0086bf',
    marginTop: '10px',
  },
} as const;

const filter = createFilterOptions<ListenerOptionType>();

export const Intents = observer(
  ({
    handleTabChange,
  }: {
    handleTabChange: (event: React.ChangeEvent<object> | null, newValue: number, contextName?: string) => void;
  }) => {
    const [intentValue, setIntentValue] = useState<ListenerOptionType | null>(null);
    const [raiseIntentError, setRaiseIntentError] = useState<string | false>(false);
    const [intentListener, setIntentListener] = useState<ListenerOptionType | null>(null);
    const [intentsForContext, setIntentsForContext] = useState<ListenerOptionType[] | null>(null);
    const [targetApp, setTargetApp] = useState<string>('None');
    const [contextTargetApp, setContextTargetApp] = useState<string>('None');
    const [raiseIntentContext, setRaiseIntentContext] = useState<ContextType | null>(null);
    const [raiseIntentWithContextContext, setRaiseIntentWithContextContext] = useState<ContextType | null>(null);
    const [intentError, setIntentError] = useState<string | false>(false);
    const [intentResolution, setIntentResolution] = useState<IntentResolution | undefined | null>(null);
    const [intentForContextResolution, setIntentForContextResolution] = useState<IntentResolution | undefined | null>(
      null
    );
    const intentListenersOptions: ListenerOptionType[] = intentStore.intentsList;
    const [contextFields, setContextFields] = useState<ReactElement[]>([]);
    const [resultTypeContext, setResultTypeContext] = useState<ContextType | null>(null);
    const [resultOverChannelContextList, setResultOverChannelContextList] = useState<Record<string, ContextType>>({});
    const [resultOverChannelContextDelays, setResultOverChannelContextDelays] = useState<Record<string, number>>({});
    const [sendIntentResult, setSendIntentResult] = useState<boolean | undefined>(false);
    const [resultType, setResultType] = useState<string | null>(null);
    const [useTargets, setUseTargets] = useState<boolean>(false);
    const [useContextTargets, setUseContextTargets] = useState<boolean>(false);
    const [supportsNewInstance, setSupportsNewInstance] = useState<boolean>(false);
    const [forceNewInstance, setForceNewInstance] = useState<boolean>(false);
    const [forceContextNewInstance, setForceContextNewInstance] = useState<boolean>(false);
    const [channelType, setChannelType] = useState<string | null>('app-channel');
    const [sendResultOverChannel, setSendResultOverChannel] = useState<boolean | undefined>(false);
    const [currentAppChannelId, setCurrentAppChannelId] = useState<string>('');
    const [targetOptions, setTargetOptions] = useState<ReactElement[]>([]);
    const [targetOptionsforContext, setTargetOptionsforContext] = useState<ReactElement[]>([]);
    const [filterByContext, setFilterByContext] = useState<boolean>(false);
    const [listenerContext, setListenerContext] = useState<ContextType | null>(null);
    const listenerContextRef = useRef<ContextTemplatesHandle>(null);

    const handleRaiseIntent = async () => {
      setIntentResolution(null);
      if (!intentValue) {
        setRaiseIntentError('Enter intent name');
      } else if (!raiseIntentContext) {
        setRaiseIntentError('Select a context first');
      } else {
        if (targetApp && targetApp != 'None') {
          try {
            const targetObj = JSON.parse(targetApp);
            const target = targetObj as AppMetadata;

            setIntentResolution(await intentStore.raiseIntent(intentValue.value, raiseIntentContext, target));
            setRaiseIntentError('');
            return;
          } catch (e) {
            console.error('Error passing raiseIntent target option value!', contextTargetApp, e);
            setTargetApp('None');
          }
        }
        //allow failover to raise without target if we were unable to parse it
        setIntentResolution(
          await intentStore.raiseIntent(
            intentValue.value,
            raiseIntentContext,
            undefined,
            supportsNewInstance && forceNewInstance
          )
        );
        setRaiseIntentError('');
      }
    };

    const handleRaiseIntentForContext = async () => {
      setIntentForContextResolution(null);
      if (!raiseIntentWithContextContext) {
        return;
      }
      if (contextTargetApp && contextTargetApp != 'None') {
        try {
          const targetObj = JSON.parse(contextTargetApp);
          const target = targetObj as AppMetadata;

          setIntentForContextResolution(await intentStore.raiseIntentForContext(raiseIntentWithContextContext, target));
          return;
        } catch (e) {
          console.error('Error passing raiseIntentForContext target option value!', contextTargetApp, e);
          setContextTargetApp('None');
        }
      }
      //allow failover to raise without target if we were unable to parse it
      setIntentForContextResolution(
        await intentStore.raiseIntentForContext(
          raiseIntentWithContextContext,
          undefined,
          supportsNewInstance && forceContextNewInstance
        )
      );
    };

    const clearTargets = () => {
      setTargetApp('');
      setTargetOptions([]);
    };

    const clearContextTargets = () => {
      setContextTargetApp('');
      setUseContextTargets(false);
      setTargetOptionsforContext([]);
    };

    const handleTargetChange = (event: SelectChangeEvent<string>) => {
      if (event.target.value === 'None') {
        setTargetApp('None');
      } else {
        setTargetApp(event.target.value);
      }
    };

    const handleContextTargetChange = (event: SelectChangeEvent<string>) => {
      if (event.target.value === 'None') {
        setContextTargetApp('None');
      } else {
        setContextTargetApp(event.target.value);
      }
    };

    const handleChangeListener =
      (setValue: ListenerSetValue, setError: ListenerSetError) =>
      (event: React.ChangeEvent<object>, newValue: ListenerOptionType | string | null) => {
        if (typeof newValue === 'string') {
          setValue({
            title: newValue,
            value: newValue,
          });
        } else if (newValue && 'inputValue' in newValue) {
          const inputVal = (newValue as ListenerOptionType & { inputValue: string }).inputValue;
          setValue({
            title: inputVal,
            value: inputVal,
          });
        } else {
          setValue(newValue);
        }

        setError(false);
      };

    const getOptionLabel = (option: ListenerOptionType) => option.value || option.title;

    const filterOptions = (options: ListenerOptionType[], params: FilterOptionsState<ListenerOptionType>) => {
      const filtered = filter(options, params);

      if (params.inputValue !== '') {
        filtered.push({
          value: params.inputValue,
          title: `Add "${params.inputValue}"`,
        });
      }

      return filtered;
    };

    const handleTargetMenuOpen = () => {
      const fetchAppsAndInstances = async () => {
        if (!intentValue) {
          setRaiseIntentError('Enter intent name');
        } else if (!raiseIntentContext) {
          setRaiseIntentError('Select a context first');
        } else {
          const intentTargetOptions: IntentTargetOption[] = await getTargetOptions(
            intentValue.value,
            toJS(raiseIntentContext)
          );

          if (intentTargetOptions.length === 0) {
            setUseTargets(false);
            clearTargets();
            return;
          }

          const menuItems: ReactElement[] = [];

          //check if there are any target options
          if (intentTargetOptions.length === 0) {
            menuItems.push(
              <MenuItem value="" key="no-target-apps-found" disabled>
                No target apps found
              </MenuItem>
            );
          } else {
            menuItems.push(
              <MenuItem key="none" value="None">
                None
              </MenuItem>
            );

            //add app targets
            menuItems.push(<ListSubheader key={`subheading-app-targets`}>Target apps</ListSubheader>);
            intentTargetOptions.forEach(option => {
              const targetLabel: string = option.metadata.title ?? option.appId;
              if (option.launchNew) {
                menuItems.push(
                  <MenuItem className="app" key={option.appId} value={JSON.stringify(option.metadata)}>
                    {targetLabel}
                  </MenuItem>
                );
              }
            });

            //check if there are any target options
            if (intentTargetOptions.find(value => value?.instances.length > 0)) {
              //add app instance targets
              menuItems.push(
                <ListSubheader key={`subheading-app-instance-targets`}>Target app instances</ListSubheader>
              );
              intentTargetOptions.forEach(option => {
                const targetLabel: string = option.metadata.title ?? option.appId;
                option?.instances.forEach(instance => {
                  menuItems.push(
                    <MenuItem className="instance" key={instance.instanceId} value={JSON.stringify(instance)}>
                      {`${targetLabel} (${instance.instanceId})`}
                    </MenuItem>
                  );
                });
              });
            }
          }

          setTargetOptions(menuItems);
        }
      };
      fetchAppsAndInstances();
    };

    const handleContextTargetMenuOpen = () => {
      const fetchIntents = async () => {
        const menuItems: ReactElement[] = [];
        try {
          if (!raiseIntentWithContextContext) {
            //no settable error at the moment... setRaiseIntentError("enter context name");
          } else {
            const contextTargetOptions = await getTargetOptionsForContext(toJS(raiseIntentWithContextContext));

            if (Object.keys(contextTargetOptions).length > 0) {
              menuItems.push(
                <MenuItem key="none" value="None">
                  None
                </MenuItem>
              );

              //add app targets
              menuItems.push(<ListSubheader key={`subheading-app-targets`}>Target apps</ListSubheader>);
              contextTargetOptions.forEach(option => {
                const targetLabel: string = option.metadata.title ?? option.appId;
                if (option.launchNew) {
                  menuItems.push(
                    <MenuItem className="app" key={option.appId} value={JSON.stringify(option.metadata)}>
                      {targetLabel}
                    </MenuItem>
                  );
                }
              });

              //check if there are any target options
              //check if there are any target options
              if (contextTargetOptions.find(value => value.instances.length > 0)) {
                //add app instance targets
                menuItems.push(
                  <ListSubheader key={`subheading-app-instance-targets`}>Target app instances</ListSubheader>
                );
                contextTargetOptions.forEach(option => {
                  const targetLabel: string = option.metadata.title ?? option.appId;
                  option?.instances.forEach(instance => {
                    menuItems.push(
                      <MenuItem className="instance" key={instance.instanceId} value={JSON.stringify(instance)}>
                        {`${targetLabel} (${instance.instanceId})`}
                      </MenuItem>
                    );
                  });
                });
              }
            }
          }
        } catch (e) {
          console.log(e);
        }

        if (menuItems.length === 0) {
          menuItems.push(
            <MenuItem value="" key="no-target-apps-found" disabled>
              No target apps found
            </MenuItem>
          );
        }
        setTargetOptionsforContext(menuItems);
      };
      fetchIntents();
    };

    const handleAddIntentListener = () => {
      if (!intentListener) {
        setIntentError('Enter intent');
        return;
      } else {
        intentStore.addIntentListener(
          intentListener.value,
          filterByContext ? toJS(listenerContext) : undefined,
          sendIntentResult && resultType === 'context-result' ? toJS(resultTypeContext) : null,
          sendIntentResult && resultType === 'channel-result' ? currentAppChannelId : undefined,
          sendIntentResult && resultType === 'channel-result' ? channelType === 'private-channel' : undefined,
          sendIntentResult && resultType === 'channel-result' ? resultOverChannelContextList : undefined,
          sendIntentResult && resultType === 'channel-result' ? resultOverChannelContextDelays : undefined
        );
        setIntentListener(null);
        setListenerContext(null);
        listenerContextRef.current?.reset();
      }
      setSendIntentResult(false);
    };

    const handleChannelTypeChange = (event: React.MouseEvent<HTMLElement>, nextView: string) => {
      setChannelType(nextView);
    };

    const handleTargetToggle = (event: ChangeEvent<HTMLInputElement>, checked: boolean) => {
      setUseTargets(checked);
      if (checked) {
        //forcing a new instance is an alternative to selecting a target
        setForceNewInstance(false);
      } else {
        clearTargets();
      }
    };

    const handleContextTargetToggle = (event: ChangeEvent<HTMLInputElement>, checked: boolean) => {
      setUseContextTargets(checked);
      if (checked) {
        setForceContextNewInstance(false);
      } else {
        clearContextTargets();
      }
    };

    const handleForceNewInstanceToggle = (event: ChangeEvent<HTMLInputElement>, checked: boolean) => {
      setForceNewInstance(checked);
      if (checked) {
        setUseTargets(false);
        clearTargets();
      }
    };

    const handleForceContextNewInstanceToggle = (event: ChangeEvent<HTMLInputElement>, checked: boolean) => {
      setForceContextNewInstance(checked);
      if (checked) {
        setUseContextTargets(false);
        clearContextTargets();
      }
    };

    const setChannelContextList = (context: ContextType, index: number) => {
      setResultOverChannelContextList((curr: Record<string, ContextType>) => {
        return { ...curr, [index]: context };
      });
    };

    const setChannelContextDelay = (delay: string, index: number) => {
      setResultOverChannelContextDelays((curr: Record<string, number>) => {
        const lastDelay = curr[index - 1] || 0;
        return { ...curr, [index]: lastDelay + Number(delay) };
      });
    };

    const handleAddContextField = () => {
      setContextFields(current => [
        ...current,
        <Grid container direction="row" key={contextFields.length}>
          <Grid item sx={styles.indentLeft}>
            <TextField
              variant="outlined"
              label="Delay (ms)"
              type="number"
              size="small"
              onChange={e => setChannelContextDelay(e.target.value, contextFields.length)}
            />
          </Grid>
          <Grid item sx={{ ...styles.indentLeft, ...styles.field }}>
            <ContextTemplates
              handleTabChange={handleTabChange}
              contextStateSetter={(context: ContextType | null) => {
                if (context) setChannelContextList(context, contextFields.length);
              }}
            />
          </Grid>
        </Grid>,
      ]);
    };

    useEffect(() => {
      //only offer forcing a new instance if the Desktop Agent reports FDC3 3.0+
      agentSupportsNewInstance().then(setSupportsNewInstance);
    }, []);

    useEffect(() => {
      setIntentValue(null);
      setForceNewInstance(false);
      const fetchIntents = async () => {
        try {
          if (!raiseIntentContext) {
            return;
          }
          setRaiseIntentError(false);
          const appIntents = await getWorkbenchAgent().then(agent =>
            agent.findIntentsByContext(toJS(raiseIntentContext))
          );

          setUseTargets(false);
          clearTargets();

          if (appIntents.length > 0) {
            const options = appIntents.map(({ intent }: { intent: { name: string } }) => {
              return {
                title: intent.name,
                value: intent.name,
              };
            });
            console.log(`got intent options: ${JSON.stringify(options, null, 2)}`);
            setIntentsForContext(options);
          }
        } catch {
          setIntentsForContext([]);
          setRaiseIntentError('no intents found');
        }
      };
      fetchIntents();
    }, [raiseIntentContext]);

    useEffect(() => {
      if (!intentValue) {
        setUseTargets(false);
        clearTargets();
        return;
      }
    }, [intentValue]);

    useEffect(() => {
      clearContextTargets();
      setForceContextNewInstance(false);
      if (!raiseIntentWithContextContext) {
        setUseContextTargets(false);
        return;
      }
    }, [raiseIntentWithContextContext]);

    useEffect(() => {
      if (sendResultOverChannel) {
        handleAddContextField();
      } else {
        setContextFields([]);
      }
    }, [sendResultOverChannel]);

    return (
      <div style={styles.root}>
        <Grid item xs={12}>
          <Typography variant="h5">Raise intent</Typography>
        </Grid>

        <form style={styles.form} noValidate autoComplete="off">
          <Grid container direction="row" spacing={2}>
            <Grid container item spacing={2} justifyContent="flex-end" sx={styles.spread}>
              <Grid item sx={styles.field}>
                <ContextTemplates handleTabChange={handleTabChange} contextStateSetter={setRaiseIntentContext} />
                <Autocomplete
                  sx={styles.rightPadding}
                  id="raise-intent"
                  size="small"
                  selectOnFocus
                  blurOnSelect
                  clearOnBlur
                  handleHomeEndKeys
                  value={intentValue}
                  onChange={handleChangeListener(setIntentValue, setRaiseIntentError)}
                  filterOptions={filterOptions}
                  options={intentsForContext ?? intentListenersOptions}
                  getOptionLabel={getOptionLabel}
                  renderInput={params => (
                    <TemplateTextField
                      label="INTENT TYPE"
                      placeholder="Enter Intent Type"
                      variant="outlined"
                      {...params}
                      error={!!raiseIntentError}
                      helperText={raiseIntentError}
                    />
                  )}
                />
                <Grid sx={styles.rightPadding}>
                  <FormGroup>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={useTargets}
                          onChange={handleTargetToggle}
                          color="primary"
                          disabled={!intentValue}
                        />
                      }
                      label="Select Target"
                    />
                    {supportsNewInstance && (
                      <FormControlLabel
                        control={
                          <Checkbox
                            sx={styles.input}
                            color="default"
                            checked={forceNewInstance}
                            onChange={handleForceNewInstanceToggle}
                            disabled={!intentValue}
                          />
                        }
                        label="Force new instance"
                      />
                    )}
                  </FormGroup>

                  {useTargets && (
                    <FormControl variant="outlined" size="small" sx={styles.targetSelect}>
                      <InputLabel id="intent-target-app">Target app (optional)</InputLabel>
                      <Select
                        labelId="intent-target-app"
                        id="intent-target-app-select"
                        value={targetApp ?? ''}
                        onChange={handleTargetChange}
                        onOpen={handleTargetMenuOpen}
                        label="Target App (optional)"
                        MenuProps={{
                          anchorOrigin: {
                            vertical: 'bottom',
                            horizontal: 'left',
                          },
                          transformOrigin: {
                            vertical: 'top',
                            horizontal: 'left',
                          },
                        }}
                      >
                        {targetOptions}
                      </Select>
                    </FormControl>
                  )}
                </Grid>
              </Grid>
              <Grid item sx={styles.controls}>
                <Button variant="contained" color="primary" onClick={handleRaiseIntent} disabled={!intentValue}>
                  Raise intent
                </Button>

                <Tooltip title="Copy code example" aria-label="Copy code example">
                  <IconButton
                    size="small"
                    aria-label="Copy code example"
                    color="primary"
                    onClick={() => {
                      const context = JSON.stringify(raiseIntentContext, null, 2);
                      const intent = intentValue?.value ?? 'null';

                      let exampleToUse = codeExamples.raiseIntent(context, intent);
                      if (supportsNewInstance && forceNewInstance) {
                        exampleToUse = codeExamples.raiseIntentNewInstance(context, intent);
                      } else if (targetApp.includes('instanceId')) {
                        exampleToUse = codeExamples.raiseIntentInstance(context, intent);
                      } else if (targetApp && targetApp != 'None') {
                        exampleToUse = codeExamples.raiseIntentTarget(context, intent);
                      }
                      copyToClipboard(exampleToUse, 'raiseIntent')();
                    }}
                  >
                    <FileCopyIcon />
                  </IconButton>
                </Tooltip>

                <Link
                  onClick={openApiDocsLink}
                  target="FDC3APIDocs"
                  href="https://fdc3.finos.org/docs/api/ref/DesktopAgent#raiseintent"
                >
                  <InfoOutlinedIcon />
                </Link>
              </Grid>
            </Grid>
            {intentResolution?.source && (
              <Grid container item spacing={2} justifyContent="flex-end" sx={styles.spread}>
                <Grid item sx={styles.textField}>
                  <IntentResolutionField data={intentResolution} handleTabChange={handleTabChange} />
                </Grid>
                <Grid item>
                  <Button variant="contained" color="secondary" onClick={() => setIntentResolution(null)}>
                    Clear result
                  </Button>
                </Grid>
              </Grid>
            )}
            <div style={styles.border}></div>

            <Grid container item spacing={2} justifyContent="flex-end" sx={styles.spread}>
              <Grid item xs={12} sx={styles.bottomMargin}>
                <Typography variant="h5">Raise intent for context</Typography>
              </Grid>
              <Grid item sx={{ ...styles.field, ...styles.removeSidePadding }}>
                <ContextTemplates
                  handleTabChange={handleTabChange}
                  contextStateSetter={setRaiseIntentWithContextContext}
                />
                <Grid sx={styles.rightPadding}>
                  <FormGroup>
                    <FormControlLabel
                      control={
                        <Switch checked={useContextTargets} color="primary" onChange={handleContextTargetToggle} />
                      }
                      label="Select Target"
                      disabled={!raiseIntentWithContextContext}
                    />
                    {supportsNewInstance && (
                      <FormControlLabel
                        control={
                          <Checkbox
                            sx={styles.input}
                            color="default"
                            checked={forceContextNewInstance}
                            onChange={handleForceContextNewInstanceToggle}
                            disabled={!raiseIntentWithContextContext}
                          />
                        }
                        label="Force new instance"
                      />
                    )}
                  </FormGroup>

                  {useContextTargets && (
                    <FormControl variant="outlined" size="small" sx={styles.targetSelect}>
                      <InputLabel id="intent-context-target-app">Target (optional)</InputLabel>
                      <Select
                        labelId="intent-context-target-app"
                        id="intent-context-target-app-select"
                        value={contextTargetApp ?? ''}
                        onChange={handleContextTargetChange}
                        onOpen={handleContextTargetMenuOpen}
                        label="Target App (optional)"
                        MenuProps={{
                          anchorOrigin: {
                            vertical: 'bottom',
                            horizontal: 'left',
                          },
                          transformOrigin: {
                            vertical: 'top',
                            horizontal: 'left',
                          },
                        }}
                      >
                        {targetOptionsforContext}
                      </Select>
                    </FormControl>
                  )}
                </Grid>
              </Grid>
              <Grid item sx={styles.controls}>
                <Button
                  disabled={!raiseIntentWithContextContext}
                  variant="contained"
                  color="primary"
                  onClick={handleRaiseIntentForContext}
                >
                  Raise intent for context
                </Button>

                <Tooltip title="Copy code example" aria-label="Copy code example">
                  <IconButton
                    size="small"
                    aria-label="Copy code example"
                    color="primary"
                    onClick={() => {
                      const context = JSON.stringify(raiseIntentWithContextContext, null, 2);
                      let exampleToUse = codeExamples.raiseIntentForContext(context);
                      if (supportsNewInstance && forceContextNewInstance) {
                        exampleToUse = codeExamples.raiseIntentForContextNewInstance(context);
                      } else if (contextTargetApp.includes('instanceId')) {
                        exampleToUse = codeExamples.raiseIntentForContextInstance(context);
                      } else if (contextTargetApp && contextTargetApp != 'None') {
                        exampleToUse = codeExamples.raiseIntentForContextTarget(context);
                      }
                      copyToClipboard(exampleToUse, 'raiseIntentForContext')();
                    }}
                  >
                    <FileCopyIcon />
                  </IconButton>
                </Tooltip>

                <Link
                  onClick={openApiDocsLink}
                  target="FDC3APIDocs"
                  href="https://fdc3.finos.org/docs/api/ref/DesktopAgent#raiseintentforcontext"
                >
                  <InfoOutlinedIcon />
                </Link>
              </Grid>
            </Grid>
            {intentForContextResolution?.source && (
              <Grid container item spacing={2} justifyContent="flex-end" sx={styles.spread}>
                <Grid item sx={styles.textField}>
                  <IntentResolutionField data={intentForContextResolution} handleTabChange={handleTabChange} />
                </Grid>
                <Grid item>
                  <Button variant="contained" color="secondary" onClick={() => setIntentForContextResolution(null)}>
                    Clear result
                  </Button>
                </Grid>
              </Grid>
            )}
            <div style={styles.border}></div>

            <Grid container item spacing={2} justifyContent="flex-end" sx={styles.spread}>
              <Grid item xs={12}>
                <Typography sx={styles.bottomMargin} variant="h5">
                  Add intent listener
                </Typography>
              </Grid>
              <Grid item sx={{ ...styles.field, ...styles.removeSidePadding }}>
                <Autocomplete
                  id="intent-listener"
                  size="small"
                  selectOnFocus
                  blurOnSelect
                  clearOnBlur
                  handleHomeEndKeys
                  value={intentListener}
                  onChange={handleChangeListener(setIntentListener, setIntentError)}
                  filterOptions={filterOptions}
                  options={intentListenersOptions}
                  getOptionLabel={getOptionLabel}
                  renderInput={params => (
                    <TemplateTextField
                      label="INTENT LISTENER"
                      placeholder="Enter Intent Type"
                      variant="outlined"
                      {...params}
                      error={!!intentError}
                      helperText={intentError}
                    />
                  )}
                />
              </Grid>

              <Grid item sx={styles.controls}>
                <Button
                  variant="contained"
                  color="primary"
                  onClick={handleAddIntentListener}
                  disabled={intentListener === null}
                >
                  Add listener
                </Button>

                <Tooltip title="Copy code example" aria-label="Copy code example">
                  <IconButton
                    size="small"
                    aria-label="Copy code example"
                    color="primary"
                    onClick={() => {
                      let exampleToUse = filterByContext
                        ? codeExamples.intentListenerWithContext
                        : codeExamples.intentListener;
                      if (resultType === 'context-result') {
                        exampleToUse = codeExamples.intentListenerWithContextResult;
                      } else if (resultType === 'channel-result') {
                        if (channelType === 'app-channel') {
                          exampleToUse = codeExamples.intentListenerWithAppChannel;
                        } else {
                          exampleToUse = codeExamples.intentListenerWithPrivateChannel;
                        }
                      }
                      copyToClipboard(exampleToUse, 'addIntentListener')();
                    }}
                  >
                    <FileCopyIcon />
                  </IconButton>
                </Tooltip>

                <Link
                  onClick={openApiDocsLink}
                  target="FDC3APIDocs"
                  href="https://fdc3.finos.org/docs/api/ref/DesktopAgent#addintentlistener"
                >
                  <InfoOutlinedIcon />
                </Link>
              </Grid>
            </Grid>
            <Grid item xs={12}>
              <FormGroup>
                <FormControlLabel
                  control={
                    <Checkbox
                      sx={styles.input}
                      color="default"
                      checked={filterByContext}
                      onChange={e => {
                        setFilterByContext(e.target.checked);
                        if (!e.target.checked) {
                          setListenerContext(null);
                        }
                      }}
                    />
                  }
                  label="Filter by context type"
                />
              </FormGroup>
            </Grid>
            {filterByContext && (
              <Grid item xs={12} sx={styles.indentLeft}>
                <ContextTemplates
                  ref={listenerContextRef}
                  handleTabChange={handleTabChange}
                  contextStateSetter={setListenerContext}
                />
              </Grid>
            )}
            {window.fdc3Version === '2.0' && (
              <Grid item xs={12}>
                <FormGroup>
                  <FormControlLabel
                    control={
                      <Checkbox
                        sx={styles.input}
                        color="default"
                        checked={sendIntentResult}
                        onChange={e => setSendIntentResult(e.target.checked)}
                      />
                    }
                    label="Send intent result"
                  />
                </FormGroup>
              </Grid>
            )}
            {sendIntentResult && (
              <Grid item xs={12} sx={styles.indentLeft}>
                <RadioGroup name="intent-result-type" value={resultType} onChange={e => setResultType(e.target.value)}>
                  <FormControlLabel
                    value="context-result"
                    control={<Radio sx={styles.input} />}
                    label="Context result"
                  />
                  {resultType === 'context-result' && (
                    <Grid item sx={styles.indentLeft}>
                      <ContextTemplates handleTabChange={handleTabChange} contextStateSetter={setResultTypeContext} />
                    </Grid>
                  )}
                  <FormControlLabel
                    value="channel-result"
                    control={<Radio sx={styles.input} />}
                    label="Channel result"
                  />
                  {resultType === 'channel-result' && (
                    <Grid item sx={styles.indentLeft}>
                      <ToggleButtonGroup
                        value={channelType}
                        exclusive
                        onChange={handleChannelTypeChange}
                        aria-label="result channel type"
                      >
                        <ToggleButton sx={styles.toggle} value="app-channel" aria-label="left aligned">
                          App channel
                        </ToggleButton>
                        <ToggleButton sx={styles.toggle} value="private-channel" aria-label="left aligned">
                          Private channel
                        </ToggleButton>
                      </ToggleButtonGroup>

                      {channelType === 'app-channel' && (
                        <Grid item sx={styles.field}>
                          <TextField
                            fullWidth
                            variant="outlined"
                            label="Channel Name"
                            type="text"
                            size="small"
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                              setCurrentAppChannelId(e.target.value)
                            }
                            value={currentAppChannelId}
                          />
                        </Grid>
                      )}
                      <FormGroup>
                        {channelType === 'private-channel' && (
                          <Typography variant="caption" sx={styles.caption}>
                            Context streaming will start AFTER a context listener is added to the channel
                          </Typography>
                        )}
                        <FormControlLabel
                          control={
                            <Checkbox
                              sx={styles.input}
                              color="default"
                              checked={sendResultOverChannel}
                              onChange={e => setSendResultOverChannel(e.target.checked)}
                            />
                          }
                          label="Send context result over channel"
                        />
                      </FormGroup>
                      {sendResultOverChannel && (
                        <>
                          {contextFields.map((field, index) => (
                            <React.Fragment key={index}>{field}</React.Fragment>
                          ))}
                          <Grid item sx={{ ...styles.indentLeft, ...styles.controls }}>
                            <Tooltip
                              title="Add context result (delays will trigger sequentially)"
                              aria-label="Add context result (delays will trigger sequentially)"
                            >
                              <IconButton
                                size="small"
                                aria-label="Add context result (delays will trigger sequentially)"
                                color="primary"
                                onClick={handleAddContextField}
                              >
                                <AddCircleOutlineIcon />
                              </IconButton>
                            </Tooltip>

                            <Link
                              target="FDC3APIDocs"
                              href="https://fdc3.finos.org/docs/api/ref/DesktopAgent#addintentlistener"
                            >
                              <InfoOutlinedIcon />
                            </Link>
                          </Grid>
                        </>
                      )}
                    </Grid>
                  )}
                </RadioGroup>
              </Grid>
            )}
            <Grid item xs={12}>
              <Alert severity="info">
                Desktop Agents often require apps that listen for intents to include the intent in their appD record.
                Refer to your Desktop Agent&apos;s documentation if the workbench doesn&apos;t appear in the intent
                resolver.
              </Alert>
            </Grid>
          </Grid>
        </form>
      </div>
    );
  }
);
