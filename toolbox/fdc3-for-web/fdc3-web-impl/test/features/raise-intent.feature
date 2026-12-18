Feature: Raising Intents

  Background:
    Given schemas loaded
    And "libraryApp" is an app with the following intents
      | Intent Name  | Context Type    | Result Type |
      | returnBook   | fdc3.book       | {empty}     |
      | borrowBook   | fdc3.book       | {empty}     |
      | sleepyIntent | fdc3.periodical | {empty}     |
    And "listenerApp" is an app with the following intents
      | Intent Name | Context Type | Result Type |
      | borrowBook  | fdc3.book    | {empty}     |
    And "uniqueIntentApp" is an app with the following intents
      | Intent Name  | Context Type  | Result Type |
      | uniqueIntent | fdc3.magazine | {empty}     |
    And "unusedApp" is an app with the following intents
      | Intent Name | Context Type | Result Type |
    And A newly instantiated FDC3 Server
    And "uniqueIntentApp/c1" is opened with connection id "c1"
    And "uniqueIntentApp/c1" registers an intent listener for "uniqueIntent"
    And "App1/a1" is opened with connection id "a1"
    And "listenerApp/b1" is opened with connection id "b1"
    And "listenerApp/b1" registers an intent listener for "returnBook"

  Scenario: An app is not offered its own instance to resolve an intent it raised
    When "unusedApp/u1" is opened with connection id "u1"
    And "unusedApp/u1" registers an intent listener for "selfServiceIntent"
    And "unusedApp/u1" raises an intent for "selfServiceIntent" with contextType "fdc3.book"
    Then messaging will have outgoing posts
      | msg.type                  | msg.payload.error | to.instanceId |
      | addIntentListenerResponse | {null}            | u1            |
      | raiseIntentResponse       | NoAppsFound       | u1            |

  Scenario: An app can resolve an intent it raised to its own instance when it opts in to all intents
    Given "unusedApp" has selfDelivery "intents" set to "true"
    When "unusedApp/u1" is opened with connection id "u1"
    And "unusedApp/u1" registers an intent listener for "selfServiceIntent"
    And "unusedApp/u1" raises an intent for "selfServiceIntent" with contextType "fdc3.book"
    Then messaging will have outgoing posts
      | msg.matches_type          | msg.payload.intent | msg.payload.metadata.source.instanceId | msg.payload.intentResolution.intent | to.instanceId | msg.payload.intentResolution.source.appId |
      | addIntentListenerResponse | {null}             | {null}                                 | {null}                              | u1            | {null}                                    |
      | intentEvent               | selfServiceIntent  | u1                                     | {null}                              | u1            | {null}                                    |
      | raiseIntentResponse       | {null}             | {null}                                 | selfServiceIntent                   | u1            | unusedApp                                 |

  Scenario: An app can resolve an intent it raised to its own instance when the intent is listed
    Given "unusedApp" has selfDelivery "intents" set to "otherIntent,selfServiceIntent"
    When "unusedApp/u1" is opened with connection id "u1"
    And "unusedApp/u1" registers an intent listener for "selfServiceIntent"
    And "unusedApp/u1" raises an intent for "selfServiceIntent" with contextType "fdc3.book"
    Then messaging will have outgoing posts
      | msg.matches_type          | msg.payload.intent | to.instanceId |
      | addIntentListenerResponse | {null}             | u1            |
      | intentEvent               | selfServiceIntent  | u1            |
      | raiseIntentResponse       | {null}             | u1            |

  Scenario: An app is not offered its own instance for an intent it did not list
    Given "unusedApp" has selfDelivery "intents" set to "otherIntent"
    When "unusedApp/u1" is opened with connection id "u1"
    And "unusedApp/u1" registers an intent listener for "selfServiceIntent"
    And "unusedApp/u1" raises an intent for "selfServiceIntent" with contextType "fdc3.book"
    Then messaging will have outgoing posts
      | msg.type                  | msg.payload.error | to.instanceId |
      | addIntentListenerResponse | {null}            | u1            |
      | raiseIntentResponse       | NoAppsFound       | u1            |

  Scenario: Another instance of the raising app can resolve an intent it raised
    When "unusedApp/u1" is opened with connection id "u1"
    And "unusedApp/u2" is opened with connection id "u2"
    And "unusedApp/u1" registers an intent listener for "selfServiceIntent"
    And "unusedApp/u2" registers an intent listener for "selfServiceIntent"
    And "unusedApp/u1" raises an intent for "selfServiceIntent" with contextType "fdc3.book"
    Then messaging will have outgoing posts
      | msg.matches_type    | msg.payload.intent | msg.payload.metadata.source.instanceId | msg.payload.intentResolution.source.instanceId | to.instanceId |
      | intentEvent         | selfServiceIntent  | u1                                     | {null}                                         | u2            |
      | raiseIntentResponse | {null}             | {null}                                 | u2                                             | u1            |

  Scenario: The raising instance cannot accept the pending intent when a new instance of its own app is launched
    When "libraryApp/l1" is opened with connection id "l1"
    And "libraryApp/l1" raises an intent for "sleepyIntent" with contextType "fdc3.periodical"
    And "libraryApp/l1" registers an intent listener for "sleepyIntent"
    And "uuid-0" sends validate
    And "libraryApp/0" registers an intent listener for "sleepyIntent"
    Then messaging will have outgoing posts
      | msg.matches_type          | msg.payload.intent | to.instanceId | to.appId   | msg.payload.intentResolution.source.instanceId |
      | addIntentListenerResponse | {null}             | 0             | libraryApp | {null}                                         |
      | intentEvent               | sleepyIntent       | 0             | libraryApp | {null}                                         |
      | raiseIntentResponse       | {null}             | l1            | libraryApp | 0                                              |

  Scenario: newInstance false with no target fails when the raising instance is the only running instance
    When "libraryApp/l1" is opened with connection id "l1"
    And "libraryApp/l1" registers an intent listener for "sleepyIntent"
    And "libraryApp/l1" raises an intent for "sleepyIntent" with contextType "fdc3.periodical" requiring an existing instance
    Then messaging will have outgoing posts
      | msg.type                  | msg.payload.error         | to.instanceId |
      | addIntentListenerResponse | {null}                    | l1            |
      | raiseIntentResponse       | TargetInstanceUnavailable | l1            |

  Scenario: newInstance false targeting the raising app with a single instance delivers to the raising instance
    When "unusedApp/u1" is opened with connection id "u1"
    And "unusedApp/u1" registers an intent listener for "selfServiceIntent"
    And "unusedApp/u1" raises an intent for "selfServiceIntent" with contextType "fdc3.book" on app "unusedApp" requiring an existing instance
    Then messaging will have outgoing posts
      | msg.matches_type    | msg.payload.intent | msg.payload.intentResolution.source.instanceId | to.instanceId |
      | intentEvent         | selfServiceIntent  | {null}                                         | u1            |
      | raiseIntentResponse | {null}             | u1                                             | u1            |

  Scenario: Targeting the raising instance explicitly delivers to the raising instance
    When "unusedApp/u1" is opened with connection id "u1"
    And "unusedApp/u1" registers an intent listener for "selfServiceIntent"
    And "unusedApp/u1" raises an intent for "selfServiceIntent" with contextType "fdc3.book" on app "unusedApp/u1"
    Then messaging will have outgoing posts
      | msg.matches_type    | msg.payload.intent | msg.payload.intentResolution.source.instanceId | to.instanceId |
      | intentEvent         | selfServiceIntent  | {null}                                         | u1            |
      | raiseIntentResponse | {null}             | u1                                             | u1            |

  Scenario: Context Not Handled By App
    When "App1/a1" raises an intent for "borrowBook" with contextType "fdc3.magazine" on app "listenerApp/b1"
    Then messaging will have outgoing posts
      | msg.type            | msg.payload.error | to.instanceId |
      | raiseIntentResponse | NoAppsFound       | a1            |

  Scenario: Raising an Intent that should auto-resolve (only one option)
    And "App1/a1" raises an intent for "uniqueIntent" with contextType "fdc3.magazine"
    Then messaging will have outgoing posts
      | msg.matches_type    | msg.payload.context.type | msg.payload.intent | msg.payload.metadata.source.appId | msg.payload.metadata.source.instanceId | msg.payload.intentResolution.intent | to.instanceId | to.appId        | msg.payload.intentResolution.source.appId |
      | intentEvent         | fdc3.magazine            | uniqueIntent       | App1                              | a1                                     | {null}                              | c1            | uniqueIntentApp | {null}                                    |
      | raiseIntentResponse | {null}                   | {null}             | {null}                            | {null}                                 | uniqueIntent                        | a1            | App1            | uniqueIntentApp                           |

  Scenario: Raising an Intent to a Non-Existent App
    And "App1/a1" raises an intent for "returnBook" with contextType "fdc3.book" on app "completelyMadeUp"
    Then messaging will have outgoing posts
      | msg.type            | msg.payload.error    | to.instanceId | to.appId |
      | raiseIntentResponse | TargetAppUnavailable | a1            | App1     |

  Scenario: Raising An Intent To A Non-Existent App Instance
    When "App1/a1" raises an intent for "returnBook" with contextType "fdc3.book" on app "libraryApp/unknownInstance"
    Then messaging will have outgoing posts
      | msg.type            | msg.payload.error         | to.instanceId |
      | raiseIntentResponse | TargetInstanceUnavailable | a1            |

  Scenario: Raising An Intent To A Running App instance by instanceId
    When "App1/a1" raises an intent for "returnBook" with contextType "fdc3.book" on app "listenerApp/b1"
    Then messaging will have outgoing posts
      | msg.matches_type    | msg.payload.context.type | msg.payload.intent | msg.payload.metadata.source.appId | msg.payload.metadata.source.instanceId | msg.payload.intentResolution.intent | to.instanceId | to.appId    | msg.payload.intentResolution.source.appId |
      | intentEvent         | fdc3.book                | returnBook         | App1                              | a1                                     | {null}                              | b1            | listenerApp | {null}                                    |
      | raiseIntentResponse | {null}                   | {null}             | {null}                            | {null}                                 | returnBook                          | a1            | App1        | listenerApp                               |

  Scenario: Raising an intent with app-provided metadata forwards to intent listener
    When "App1/a1" raises an intent for "uniqueIntent" with contextType "fdc3.magazine" with metadata traceId "intent-trace" signature "intent-sig" and custom key "EMEA"
    Then messaging will have outgoing posts
      | msg.matches_type    | msg.payload.context.type | msg.payload.intent | msg.payload.metadata.source.appId | msg.payload.metadata.traceId | msg.payload.metadata.signature.signature | msg.payload.metadata.signature.protected | msg.payload.metadata.custom.region | to.instanceId | to.appId        |
      | intentEvent         | fdc3.magazine            | uniqueIntent       | App1                              | intent-trace                 | intent-sig (signature part)                     | intent-sig (protected part)                     | EMEA                               | c1            | uniqueIntentApp |
      | raiseIntentResponse | {null}                   | {null}             | {null}                            | {null}                       | {null}                         | {null}                             | {null}                             | a1            | App1            |

  Scenario: Raising An Intent To A Non-Running App
    When "App1/a1" raises an intent for "returnBook" with contextType "fdc3.book" on app "libraryApp"
    And "uuid-0" sends validate
    And "libraryApp/0" registers an intent listener for "returnBook"
    Then messaging will have outgoing posts
      | msg.matches_type          | msg.payload.intent | to.instanceId | to.appId   | msg.payload.context.type |
      | addIntentListenerResponse | {null}             |             0 | libraryApp | {null}                   |
      | intentEvent               | returnBook         |             0 | libraryApp | fdc3.book                |
      | raiseIntentResponse       | {null}             | a1            | App1       | {null}                   |

  Scenario: Raising An Intent That Appplies to A Non-Running But Uniquely Identifiable App
    When "App1/a1" raises an intent for "sleepyIntent" with contextType "fdc3.periodical"
    And "uuid-0" sends validate
    And "libraryApp/0" registers an intent listener for "sleepyIntent"
    Then messaging will have outgoing posts
      | msg.matches_type          | msg.payload.intent | to.instanceId | to.appId   | msg.payload.context.type |
      | addIntentListenerResponse | {null}             |             0 | libraryApp | {null}                   |
      | intentEvent               | sleepyIntent       |             0 | libraryApp | fdc3.periodical          |
      | raiseIntentResponse       | {null}             | a1            | App1       | {null}                   |

  Scenario: Raising an Intent to a Non-Existent App Instance
    And "App1/a1" raises an intent for "returnBook" with contextType "fdc3.book" on app "unusedApp/u1"
    Then messaging will have outgoing posts
      | msg.type            | msg.payload.error         | to.instanceId | to.appId |
      | raiseIntentResponse | TargetInstanceUnavailable | a1            | App1     |

  Scenario: Raising an Intent to an invalid App Instance
    And "App1/a1" raises an intent for "returnBook" with contextType "fdc3.book" on an invalid app instance
    Then messaging will have outgoing posts
      | msg.type            | msg.payload.error    | to.instanceId | to.appId |
      | raiseIntentResponse | TargetAppUnavailable | a1            | App1     |

  Scenario: Raising An Intent To A Non-Running App without A Context Type in the listener
    When "App1/a1" raises an intent for "stampBook" with contextType "fdc3.book" on app "libraryApp"
    Then messaging will have outgoing posts
      | msg.payload.error | msg.type            |
      | NoAppsFound       | raiseIntentResponse |

  Scenario: Raising An Intent To A Broken App that doesn't add an intent listener
    When "App1/a1" raises an intent for "returnBook" with contextType "fdc3.book" on app "libraryApp"
    And "uuid-0" sends validate
    And we wait for the intent timeout
    Then running apps will be
      | appId           | instanceId |
      | uniqueIntentApp | c1         |
      | listenerApp     | b1         |
      | App1            | a1         |
      | libraryApp      | uuid-0     |
    Then messaging will have outgoing posts
      | msg.type            | msg.payload.error    | to.instanceId | to.appId |
      | raiseIntentResponse | IntentDeliveryFailed | a1            | App1     |

  Scenario: User Must Choose An Intent using The Intent Resolver
    When "App1/a1" raises an intent for "borrowBook" with contextType "fdc3.book"
    Then messaging will have outgoing posts
      | msg.type            | msg.payload.appIntent.intent.name | msg.payload.appIntent.intent.displayName | to.instanceId | to.appId |
      | raiseIntentResponse | borrowBook                        | borrowBook                               | a1            | App1     |
    Then messaging will have outgoing posts
      | msg.payload.appIntent.apps[0].appId | msg.payload.appIntent.apps[0].instanceId |
      | listenerApp                         | b1                                       |
    Then messaging will have outgoing posts
      | msg.payload.appIntent.apps[1].appId | msg.payload.appIntent.apps[1].instanceId |
      | libraryApp                          | {null}                                   |
    Then messaging will have outgoing posts
      | msg.payload.appIntent.apps[2].appId | msg.payload.appIntent.apps[2].instanceId |
      | listenerApp                         | {null}                                   |


  Scenario: Dynamic registrations are displayed in the app resolver
    When "App2/a2" registers an intent listener for "borrowBook" with contextType "fdc3.book"
    When "App1/a1" raises an intent for "borrowBook" with contextType "fdc3.book"
    Then messaging will have outgoing posts
      | msg.type            | msg.payload.appIntent.intent.name | msg.payload.appIntent.intent.displayName | to.instanceId | to.appId |
      | raiseIntentResponse | borrowBook                        | borrowBook                               | a1            | App1     |
    Then messaging will have outgoing posts
      | msg.payload.appIntent.apps[0].appId | msg.payload.appIntent.apps[0].instanceId |
      | listenerApp                         | b1                                       |
    Then messaging will have outgoing posts
      | msg.payload.appIntent.apps[1].appId | msg.payload.appIntent.apps[1].instanceId |
      | App2                                | a2                                       |
    Then messaging will have outgoing posts
      | msg.payload.appIntent.apps[2].appId | msg.payload.appIntent.apps[2].instanceId |
      | libraryApp                          | {null}                                   |
    Then messaging will have outgoing posts
      | msg.payload.appIntent.apps[3].appId | msg.payload.appIntent.apps[3].instanceId |
      | listenerApp                         | {null}                                   |

  Scenario: Raising An Invalid Intent to the server (no instance)
    When "App1/a1" raises an intent for "borrowBook" with contextType "fdc3.book" on app "listenerApp/z1"
    Then messaging will have outgoing posts
      | msg.payload.error         | msg.type            |
      | TargetInstanceUnavailable | raiseIntentResponse |

  Scenario: Raising An Invalid Intent (no app)
    When "App1/a1" raises an intent for "borrowBook" with contextType "fdc3.book" on app "nonExistentApp"
    Then messaging will have outgoing posts
      | msg.payload.error    | msg.type            |
      | TargetAppUnavailable | raiseIntentResponse |

  Scenario: Raising An Invalid Intent (non existent intent)
    When "App1/a1" raises an intent for "nonExistentIntent" with contextType "fdc3.book"
    Then messaging will have outgoing posts
      | msg.payload.error | msg.type            |
      | NoAppsFound       | raiseIntentResponse |

  Scenario: Raising An Invalid Intent (non existent intent but valid app)
    When "App1/a1" raises an intent for "nonExistentIntent" with contextType "fdc3.book" on app "listenerApp/b1"
    Then messaging will have outgoing posts
      | msg.payload.error | msg.type            |
      | NoAppsFound       | raiseIntentResponse |

  Scenario: Listener registered with matching contextType receives the raised intent
    When "App2/a2" registers an intent listener for "borrowBook" with contextType "fdc3.book"
    And "App1/a1" raises an intent for "borrowBook" with contextType "fdc3.book" on app "App2/a2"
    Then messaging will have outgoing posts
      | msg.matches_type    | msg.payload.context.type | msg.payload.intent | to.instanceId | to.appId |
      | intentEvent         | fdc3.book                | borrowBook         | a2            | App2     |
      | raiseIntentResponse | {null}                   | {null}             | a1            | App1     |

  Scenario: Listener registered with non-matching contextType is skipped during direct intent delivery
    When "App2/a2" registers an intent listener for "borrowBook" with contextType "fdc3.magazine"
    And "App1/a1" raises an intent for "borrowBook" with contextType "fdc3.book" on app "App2/a2"
    Then messaging will have outgoing posts
      | msg.type            | msg.payload.error |
      | raiseIntentResponse | NoAppsFound       |

  Scenario: Listener registered with multiple contextTypes receives the raised intent for any of them
    When "App2/a2" registers an intent listener for "borrowBook" with contextTypes "fdc3.book" and "fdc3.magazine"
    And "App1/a1" raises an intent for "borrowBook" with contextType "fdc3.magazine" on app "App2/a2"
    Then messaging will have outgoing posts
      | msg.matches_type    | msg.payload.context.type | msg.payload.intent | to.instanceId | to.appId |
      | intentEvent         | fdc3.magazine            | borrowBook         | a2            | App2     |
      | raiseIntentResponse | {null}                   | {null}             | a1            | App1     |

  # --- newInstance: false (require an existing instance, never launch a new one) ---

  Scenario: newInstance false targeting an app with a running instance delivers to the existing instance
    When "App1/a1" raises an intent for "returnBook" with contextType "fdc3.book" on app "listenerApp" requiring an existing instance
    Then messaging will have outgoing posts
      | msg.matches_type    | msg.payload.context.type | msg.payload.intent | msg.payload.intentResolution.source.appId | to.instanceId | to.appId    |
      | intentEvent         | fdc3.book                | returnBook         | {null}                                    | b1            | listenerApp |
      | raiseIntentResponse | {null}                   | {null}             | listenerApp                               | a1            | App1        |

  Scenario: newInstance false targeting an app with no running instance fails with TargetInstanceUnavailable
    When "App1/a1" raises an intent for "returnBook" with contextType "fdc3.book" on app "libraryApp" requiring an existing instance
    Then messaging will have outgoing posts
      | msg.type            | msg.payload.error         | to.instanceId | to.appId |
      | raiseIntentResponse | TargetInstanceUnavailable | a1            | App1     |

  Scenario: newInstance false with no target delivers to the running instance
    When "App1/a1" raises an intent for "uniqueIntent" with contextType "fdc3.magazine" requiring an existing instance
    Then messaging will have outgoing posts
      | msg.matches_type    | msg.payload.context.type | msg.payload.intent | to.instanceId | to.appId        |
      | intentEvent         | fdc3.magazine            | uniqueIntent       | c1            | uniqueIntentApp |
      | raiseIntentResponse | {null}                   | {null}             | a1            | App1            |

  Scenario: newInstance false with no target fails when no instance is running
    When "App1/a1" raises an intent for "sleepyIntent" with contextType "fdc3.periodical" requiring an existing instance
    Then messaging will have outgoing posts
      | msg.type            | msg.payload.error         | to.instanceId | to.appId |
      | raiseIntentResponse | TargetInstanceUnavailable | a1            | App1     |

  # --- newInstance: true (always launch a new instance, even if instances are running) ---

  Scenario: newInstance true with no target launches a new instance even though one is already running
    When "App1/a1" raises an intent for "uniqueIntent" with contextType "fdc3.magazine" forcing a new instance
    And "uuid-0" sends validate
    And "uniqueIntentApp/0" registers an intent listener for "uniqueIntent"
    Then messaging will have outgoing posts
      | msg.matches_type          | msg.payload.intent | to.instanceId | to.appId        | msg.payload.context.type |
      | addIntentListenerResponse | {null}             | 0             | uniqueIntentApp | {null}                   |
      | intentEvent               | uniqueIntent       | 0             | uniqueIntentApp | fdc3.magazine            |
      | raiseIntentResponse       | {null}             | a1            | App1            | {null}                   |

  Scenario: newInstance true targeting an app launches a new instance
    When "App1/a1" raises an intent for "returnBook" with contextType "fdc3.book" on app "libraryApp" forcing a new instance
    And "uuid-0" sends validate
    And "libraryApp/0" registers an intent listener for "returnBook"
    Then messaging will have outgoing posts
      | msg.matches_type          | msg.payload.intent | to.instanceId | to.appId   | msg.payload.context.type |
      | addIntentListenerResponse | {null}             | 0             | libraryApp | {null}                   |
      | intentEvent               | returnBook         | 0             | libraryApp | fdc3.book                |
      | raiseIntentResponse       | {null}             | a1            | App1       | {null}                   |