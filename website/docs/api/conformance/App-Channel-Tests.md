---
id: App-Channel-Tests
sidebar_label: App Channel Tests
title: App Channel Tests
hide_title: true
---

# App Channel Tests  
<!-- markdownlint-disable MD033 -->

## Channel Errors

- `ChannelErrorMalformedContext` ![2.0+](https://img.shields.io/badge/FDC3-2.0+-blue): Retrieve an App Channel and call `broadcast` with a context that has no string `type`. The promise rejects with `ChannelError.MalformedContext`.
- `ChannelErrorInvalidArguments` ![2.0+](https://img.shields.io/badge/FDC3-2.0+-blue): Call `getOrCreateChannel` with a non-string channel id. The promise rejects with `ChannelError.InvalidArguments`.

## Basic Broadcast

| App | Step                    | Details                                                                    |
|-----|-------------------------|----------------------------------------------------------------------------|
| A   | 1. Retrieve `Channel`   | Retrieve a `Channel` object representing an 'App' channel called `test-channel` using: <br />`const testChannel = await fdc3.getOrCreateChannel("test-channel")` |
| A   | 2. Add Context Listener | Add an _untyped_ context listener to the channel, using: <br /> !`await testChannel.addContextListener(null,handler)` |
| B   | 3. Retrieve `Channel`   | Retrieve a `Channel` object representing the same 'App' channel A did (`test-channel`)|
| B   | 4. Broadcast            | Broadcast an `fdc3.instrument` Context to the channel with: <br />`testChannel.broadcast(<fdc3.instrument>)`|
| A   | 5. Receive Context      | The handler added in step 2 will receive the instrument context. Ensure that the instrument received by A is identical to that sent by B.  |

- `ACBasicUsage1` ![2.0+](https://img.shields.io/badge/FDC3-2.0+-blue) Perform above test.

## Current Context

| App | Step                        | Details                                                                    |
|-----|-----------------------------|----------------------------------------------------------------------------|
| B   | 1. Retrieve `Channel`       |Retrieve a `Channel` object representing an 'App' channel called `test-channel` using: <br />`const testChannel = await fdc3.getOrCreateChannel("test-channel")` |
| B   | 2. Broadcast                | Broadcast an `fdc3.instrument` to the channel using: <br />`testChannel.broadcast(<fdc3.instrument>)`|
| A   | 3. Retrieve `Channel`       |Retrieve a `Channel` object representing the same 'App' channel B did (`test-channel`)|
| A   | 4. Retrieve Current Context | A gets the _current context_ of the user channel. via:  `await testChannel.getCurrentContext()` <br />Ensure that the instrument received by A is identical to that sent by B    |

- `ACBasicUsage2` ![2.0+](https://img.shields.io/badge/FDC3-2.0+-blue) Perform above test

## Filtered Context

| App | Step                    | Details                                                         |
|-----|-------------------------|-----------------------------------------------------------------|
| A   | 1. Retrieve `Channel`   | Retrieve a `Channel` object representing an 'App' channel called `test-channel` using: <br />`const testChannel = await fdc3.getOrCreateChannel("test-channel")` |
| A   | 2. Add Context Listener | Add an _typed_ context listener for `fdc3.instrument`, using: <br />`await testChannel.addContextListener("fdc3.instrument",handler)`|
| B   | 3. Retrieve `Channel`   | Retrieve a `Channel` object representing the same 'App' channel A did (`test-channel`)|
| B   | 4. Broadcast            | B broadcasts both an `fdc3.instrument` context and an `fdc3.contact` context, using: <br /> `testChannel.broadcast(<fdc3.instrument>)` <br /> `testChannel.broadcast(<fdc3.contact>)`|
| A   | 5. Receive Context      | An fdc3.instrument context is received by the handler added in step 2.<br />Ensure that the fdc3.instrument received by A is identical to that sent by B<br />Ensure that the fdc3.contact context is NOT received.                                                                   |

- `ACFilteredContext1` ![2.0+](https://img.shields.io/badge/FDC3-2.0+-blue): Perform above test.
- `ACFilteredContext2` ![2.0+](https://img.shields.io/badge/FDC3-2.0+-blue): Perform above test, but add listeners for both `fdc3.instrument` and `fdc3.contact` in step2.  Ensure that both context objects are received.
- `ACFilteredContext3` ![2.0+](https://img.shields.io/badge/FDC3-2.0+-blue): Perform above test, except creating a _different_ channel in app B. Check that you _don't_ receive anything (as the channels don't match).
- `ACFilteredContext4` ![2.0+](https://img.shields.io/badge/FDC3-2.0+-blue): Perform above test, except that after creating the channel **A** creates another channel with a further _different_ channel id and adds a further context listener to it.  Ensure that **A** is still able to receive context on the first channel (i.e. it is unaffected by the additional channel) and does NOT receive anything on the second channel.
- `ACUnsubscribe` ![2.0+](https://img.shields.io/badge/FDC3-2.0+-blue): Perform above test, except that after creating the channel **A** then `unsubscribe()`s the listener it added to the channel. Check that **A** does NOT receive anything.

## Array Context Listeners

In FDC3 3.0, support for arrays of context types was added to `addContextListener`, allowing applications to listen for multiple specific context types with a single listener registration.

### Array Context Listeners

| App | Step                    | Details                                                         |
|-----|-------------------------|-----------------------------------------------------------------|
| A   | 1. Retrieve `Channel`   | Retrieve a `Channel` object representing an 'App' channel called `test-channel` using: <br />`const testChannel = await fdc3.getOrCreateChannel("test-channel")` |
| A   | 2. Add Context Listener  | Add a context listener for multiple types: <br/>`await testChannel.addContextListener(["fdc3.instrument", "fdc3.contact"],handler)` |
| B   | 3. Retrieve `Channel`   | Retrieve a `Channel` object representing the same 'App' channel A did (`test-channel`)|
| B   | 4. Broadcast            | B broadcasts: <br/> 1.`testChannel.broadcast(<fdc3.instrument>)` <br/> 2. `testChannel.broadcast(<fdc3.contact>)` <br/> 3. `testChannel.broadcast(<fdc3.portfolio>)`|
| A   | 5. Receive Context      | Handler receives `fdc3.instrument` and `fdc3.contact` contexts only.<br/>Verify that `fdc3.portfolio` is NOT received.                                                                   |

- `ACArrayContextListeners1`: Perform above test to verify array filtering works correctly.
- `ACArrayNullContext1`: Call `await testChannel.addContextListener(["fdc3.instrument", null],handler)` and verify that the returned promise rejects with `ChannelError.InvalidArguments` because arrays may contain only strings.
- `ACArrayEmptyContext1`: Call `await testChannel.addContextListener([],handler)` and verify that the returned promise rejects with `ChannelError.InvalidArguments` because arrays must contain at least one context type.

### App Channel History

| App | Step                        | Details                                                 |
|-----|-----------------------------|---------------------------------------------------------|
| A   | 1. Retrieve `Channel`       | Retrieve a `Channel` object representing an 'App' channel called `test-channel` using: <br />`const testChannel = await fdc3.getOrCreateChannel("test-channel")` |
| B   | 2. Retrieve `Channel`       | Retrieve a `Channel` object representing the same 'App' channel A did (`test-channel`)|
| B   | 3. Broadcast                | B broadcasts both the instrument context and a contact context, using: <br /> `testChannel.broadcast(<fdc3.instrument>)` <br /> `testChannel.broadcast(<fdc3.contact>)` |
| A   | 4. Add Context Listener     | A adds a context listener to the channel _after_ B has completed all its broadcasts, via: <br />`await testChannel.addContextListener("fdc3.instrument", handler)` <br /> Ensure that A does NOT receive any context via these listeners (past context is only retrieved via a `getCurrentContext()` call on App channels). |
| A   | 5. Retrieve Current Context | A is able to retrieve the most recent context of each context type from the `Channel`  via: <br />`const instrument = await testChannel.getCurrentContext("fdc3.instrument")`<br />`const contact = await testChannel.getCurrentContext("fdc3.contact")`<br />Ensure that both contexts retrieved by A are identical to those sent by B|

- `ACContextHistoryTyped` ![2.0+](https://img.shields.io/badge/FDC3-2.0+-blue): Perform above test.
- `ACContextHistoryMultiple` ![2.0+](https://img.shields.io/badge/FDC3-2.0+-blue): **B** Broadcasts multiple history items of both types.  Ensure that only the last version of each type is received by **A**.
- `ACContextHistoryLast` ![2.0+](https://img.shields.io/badge/FDC3-2.0+-blue): In step 5. **A** retrieves the _untyped_ current context of the channel via `const currentContext = await testChannel.getCurrentContext()`. Ensure that A receives only the very last broadcast context item _of any type_.

## Basic Broadcast - Destructured

| App | Step                    | Details                                                                    |
|-----|-------------------------|----------------------------------------------------------------------------|
| A   | 1. Retrieve `Channel`   | Retrieve a `Channel` object representing an 'App' channel called `test-channel` using: <br />`const testChannel = await fdc3.getOrCreateChannel("test-channel")` |
| A   | 2. Destructure Methods  | Destructure channel methods using: <br />`const { addContextListener, broadcast } = testChannel` |
| A   | 3. Add Context Listener | Add an _untyped_ context listener to the channel, using destructured method: <br />`await addContextListener(null,handler)` |
| B   | 4. Retrieve `Channel`   | Retrieve a `Channel` object representing the same 'App' channel A did (`test-channel`)|
| B   | 5. Destructure & Broadcast | Destructure broadcast method and broadcast context: <br />`const { broadcast } = testChannel`<br />`broadcast(<fdc3.instrument>)`|
| A   | 6. Receive Context      | The handler added in step 3 will receive the instrument context. Ensure that the instrument received by A is identical to that sent by B.  |

- `ACBasicUsage1-Destructured` ![2.0+](https://img.shields.io/badge/FDC3-2.0+-blue) Perform above test to verify destructured methods work correctly.

## Current Context - Destructured

| App | Step                        | Details                                                                    |
|-----|-----------------------------|----------------------------------------------------------------------------|
| B   | 1. Retrieve `Channel`       |Retrieve a `Channel` object representing an 'App' channel called `test-channel` using: <br />`const testChannel = await fdc3.getOrCreateChannel("test-channel")` |
| B   | 2. Destructure & Broadcast  | Destructure broadcast method and broadcast context: <br />`const { broadcast } = testChannel`<br />`broadcast(<fdc3.instrument>)`|
| A   | 3. Retrieve `Channel`       |Retrieve a `Channel` object representing the same 'App' channel B did (`test-channel`)|
| A   | 4. Destructured & Get Context | Destructure getCurrentContext and retrieve context: <br />`const { getCurrentContext } = testChannel`<br />`await getCurrentContext()` <br />Ensure that the instrument received by A is identical to that sent by B    |

- `ACBasicUsage2-Destructured` ![2.0+](https://img.shields.io/badge/FDC3-2.0+-blue) Perform above test to verify destructured getCurrentContext works correctly.

## Clearing Context

| App | Step                    | Details                                                         |
|-----|-------------------------|-----------------------------------------------------------------|
| A   | 1. Retrieve `Channel`   | Retrieve a `Channel` object representing an 'App' channel called `test-channel` using: <br />`const testChannel = await fdc3.getOrCreateChannel("test-channel")` |
| A   | 2. Add Context Listener | Add a _typed_ context listener for `fdc3.instrument`, using: <br />`await testChannel.addContextListener("fdc3.instrument",handler)`|
| B   | 3. Retrieve `Channel`   | Retrieve a `Channel` object representing the same 'App' channel A did (`test-channel`)|
| B   | 4. Broadcast            | B broadcasts both an `fdc3.instrument` context and an `fdc3.contact` context, using: <br /> `testChannel.broadcast(<fdc3.instrument>)` <br /> `testChannel.broadcast(<fdc3.contact>)`|
| A   | 5. Receive Context      | An fdc3.instrument context is received by the handler added in step 2.<br />Ensure that the fdc3.instrument received by A is identical to that sent by B<br />Ensure that the fdc3.contact context is NOT received.                                                                   |
| A   | 6. Add Event Listener   | Add an event listener for `contextCleared` event, using: <br />`await testChannel.addEventListener("contextCleared",handler)`  |
| B   | 7. Clear Context        | B clears context using `testChannel.clearContext()`|
| A   | 8. Received Event       | A receives event added in step 6 |

- `ACClearContext1` ![3.0+](https://img.shields.io/badge/FDC3-3.0+-purple): Perform above test.
- `ACClearContext2` ![3.0+](https://img.shields.io/badge/FDC3-3.0+-purple): Perform above test, but add specific type of the context type to the `testChannel.clearContext()`.


## Multiple listeners On The Same Or Overlapping Context types  

| App | Step                    | Details                                                                    |
|-----|-------------------------|----------------------------------------------------------------------------|
| A   | 1. Retrieve `Channel`   | Retrieve a `Channel` object representing an 'App' channel called `test-channel` using: <br/>`const testChannel = await fdc3.getOrCreateChannel("test-channel")` |
| A   | 2. Add Context Listener | Add an _untyped_ context listener to the channel, using: <br/> ![2.0](https://img.shields.io/badge/FDC3-2.0-blue) `await testChannel.addContextListener(null, handler1)` <br/>![1.2](https://img.shields.io/badge/FDC3-1.2-green) `testChannel.addContextListener(null, handler1)` |
| A   | 3. Add Context Listener | Add a _typed_ context listener for `fdc3.instrument` with a different handler, using: <br/> ![2.0](https://img.shields.io/badge/FDC3-2.0-blue) `await testChannel.addContextListener("fdc3.instrument", handler2)` <br/>![1.2](https://img.shields.io/badge/FDC3-1.2-green) `testChannel.addContextListener("fdc3.instrument", handler2)`|
| B   | 4. Retrieve `Channel`   | Retrieve a `Channel` object representing the same 'App' channel A did (`test-channel`)|
| B   | 5. Broadcast            | Broadcast an `fdc3.instrument` Context to the channel with: <br/>`testChannel.broadcast(<fdc3.instrument context>)`|
| A   | 6. Receive Context      | The handlers added in step 2 and 3 will receive the instrument context. Ensure that the instrument received by A is identical to that sent by B.  |

- ACMultipleOverlappingListeners1: Perform above test
- ACMultipleOverlappingListeners2: Perform above test, but instead of _untyped_ context listener, in step 2, use `fdc3.instrument` (handler should remain different)

## No Self Delivery

A Desktop Agent MUST NOT deliver context broadcast by an application on an App Channel back to that same application, unless it has opted in via the `interop.selfDelivery` field of its AppD record. A's AppD record must not set `interop.selfDelivery`.

| App | Step                    | Details                                                                    |
|-----|-------------------------|----------------------------------------------------------------------------|
| A   | 1. Retrieve `Channel`   | Retrieve a `Channel` object representing an 'App' channel with a unique name using: <br/>`const testChannel = await fdc3.getOrCreateChannel("<uniqueChannelName>")` |
| A   | 2. Add Context Listener | Add a context listener for a test-specific context type to the channel, using: <br/>`await testChannel.addContextListener("<testContextType>", handler)` |
| A   | 3. Broadcast            | Broadcast a context of that type to the channel with: <br/>`testChannel.broadcast(<context>)` |
| A   | 4. Check                | Wait at least 1 second. A's handler is NOT called with the context broadcast in step 3. |

- `ACNoSelfDelivery` ![3.1+](https://img.shields.io/badge/FDC3-3.1+-purple): Perform above test.
