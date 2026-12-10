Feature: Opening and Requesting App Details

  Background:
    Given schemas loaded
    And "libraryApp" is an app with the following intents
      | Intent Name | Context Type | Result Type |
      | returnBook  | fdc3.book    | {empty}     |
    And "storageApp" is an app with the following intents
      | Intent Name | Context Type | Result Type |
      | loanBook    | fdc3.book    | fdc3.loan   |
    And A newly instantiated FDC3 Server
    And "libraryApp/a1" is opened with connection id "a1"

  Scenario: Looking up app metadata
    When "libraryApp/a1" requests metadata for "storageApp"
    Then messaging will have outgoing posts
      | msg.payload.appMetadata.appId | to.instanceId | msg.matches_type       |
      | storageApp                    | a1            | getAppMetadataResponse |

  Scenario: Looking up app metadata from missing app
    When "libraryApp/a1" requests metadata for "unknownApp"
    Then messaging will have outgoing posts
      | msg.payload.error    | to.instanceId | msg.type               |
      | TargetAppUnavailable | a1            | getAppMetadataResponse |

  Scenario: Looking up DesktopAgent metadata
    When "libraryApp/a1" requests info on the DesktopAgent
    Then messaging will have outgoing posts
      | msg.payload.implementationMetadata.provider | to.instanceId | msg.matches_type       |
      | cucumber-provider                           | a1            | getInfoResponse        |

  Scenario: Opening An App
    When "libraryApp/a1" opens app "storageApp"
    And "uuid-0" sends validate
    Then messaging will have outgoing posts
      | msg.matches_type                | msg.payload.appIdentifier.appId | msg.payload.appIdentifier.instanceId | msg.payload.appId | msg.payload.instanceId | to.instanceId | to.appId   |
      | WCP5ValidateAppIdentityResponse | {null}                          | {null}                               | storageApp        | uuid-0                 | uuid-0        | storageApp |
      | openResponse                    | storageApp                      | uuid-0                               | {null}            | {null}                 | a1            | libraryApp |

  Scenario: Self-interaction options supplied during validation are stored against the instance
    When "libraryApp/a1" opens app "storageApp"
    And "uuid-0" sends validate opting in to "receiveOwnBroadcasts"
    Then messaging will have outgoing posts
      | msg.matches_type                | msg.payload.appId | to.instanceId | to.appId   |
      | WCP5ValidateAppIdentityResponse | storageApp        | uuid-0        | storageApp |
      | openResponse                    | {null}            | a1            | libraryApp |
    And instance "uuid-0" has "receiveOwnBroadcasts" equal to "true"
    And instance "uuid-0" has "resolveOwnIntents" equal to "false"

  Scenario: Opening An App Without Context, But App Does Not Initialize FDC3
    When "libraryApp/a1" opens app "storageApp"
    And we wait for the listener timeout
    Then messaging will have outgoing posts
      | msg.type     | msg.payload.error | to.instanceId | to.appId   |
      | openResponse | ApiTimeout        | a1            | libraryApp |

  Scenario: Opening An App With Context, But App Does Not Initialize FDC3
    When "libraryApp/a1" opens app "storageApp" with context data "fdc3.instrument"
    And we wait for the listener timeout
    Then messaging will have outgoing posts
      | msg.type     | msg.payload.error | to.instanceId | to.appId   |
      | openResponse | ApiTimeout        | a1            | libraryApp |

  Scenario: Storage App Reconnects
    When "libraryApp/a1" opens app "storageApp"
    And "uuid-0" sends validate
    And we wait for a period of "100" ms
    And "uuid-0" revalidates
    Then messaging will have outgoing posts
      | msg.matches_type                | msg.payload.appIdentifier.appId | msg.payload.appIdentifier.instanceId | msg.payload.appId | msg.payload.instanceId | to.instanceId | to.appId   |
      | WCP5ValidateAppIdentityResponse | {null}                          | {null}                               | storageApp        | uuid-0                 | uuid-0        | storageApp |
      | openResponse                    | storageApp                      | uuid-0                               | {null}            | {null}                 | a1            | libraryApp |
      | WCP5ValidateAppIdentityResponse | {null}                          | {null}                               | storageApp        | uuid-0                 | uuid-0        | storageApp |

  Scenario: Opening An App With Context
    When "libraryApp/a1" opens app "storageApp" with context data "fdc3.instrument"
    And "uuid-0" sends validate
    And we wait for a period of "100" ms
    And "storageApp/uuid-0" adds a context listener on "{null}" with type "fdc3.instrument"
    Then messaging will have outgoing posts
      | msg.matches_type                | msg.payload.channelId | msg.payload.context.type | to.instanceId | to.appId   | msg.payload.metadata.source.appId | msg.payload.metadata.source.instanceId |
      | WCP5ValidateAppIdentityResponse | {null}                | {null}                   | uuid-0        | storageApp | {null}                            | {null}                                 |
      | addContextListenerResponse      | {empty}               | {empty}                  | uuid-0        | storageApp | {null}                            | {null}                                 |
      | openResponse                    | {empty}               | {empty}                  | a1            | libraryApp | {null}                            | {null}                                 |
      | broadcastEvent                  | {null}                | fdc3.instrument          | uuid-0        | storageApp | libraryApp                        | a1                                     |

  Scenario: Opening An App With Context, But No Listener Added
    When "libraryApp/a1" opens app "storageApp" with context data "fdc3.instrument"
    And "uuid-0" sends validate
    And we wait for the listener timeout
    Then messaging will have outgoing posts
      | msg.type                        | msg.payload.error | to.instanceId | to.appId   |
      | WCP5ValidateAppIdentityResponse | {null}            | uuid-0        | storageApp |
      | openResponse                    | AppTimeout        | a1            | libraryApp |

  Scenario: Opening A Missing App
    When "libraryApp/a1" opens app "missingApp"
    Then messaging will have outgoing posts
      | msg.type     | msg.payload.error | to.instanceId |
      | openResponse | AppNotFound       | a1            |

  Scenario: Find Instances with No Apps Running
    And "libraryApp/a1" findsInstances of "App1"
    Then messaging will have outgoing posts
      | msg.matches_type      | msg.payload.appIdentifiers.length | to.instanceId |
      | findInstancesResponse |                                 0 | a1            |

  Scenario: Find Instances with Some Apps Running
    When "storageApp/b1" is opened with connection id "b1"
    And "storageApp/b2" is opened with connection id "b2"
    And "libraryApp/a1" findsInstances of "storageApp"
    And we wait for a period of "100" ms
    Then messaging will have outgoing posts
      | msg.matches_type      | msg.payload.appIdentifiers.length | msg.payload.appIdentifiers[0].instanceId | msg.payload.appIdentifiers[1].instanceId | to.instanceId | msg.payload.appId |
      | findInstancesResponse |                                 2 | b1                                       | b2                                       | a1            | {null}            |

  Scenario: Unknown App Attempts Reconnect
    When "uuid-0" revalidates
    Then messaging will have outgoing posts
      | msg.type                              | msg.payload.message    |
      | WCP5ValidateAppIdentityFailedResponse | App Instance not found |

  Scenario: App requests close
    When "libraryApp/a1" requests close
    Then no apps are connected

  Scenario: Close when not connected
    Given "libraryApp/a2" is opened with connection id "a2"
    When "libraryApp/a2" requests close before connected
    Then messaging will have outgoing posts
      | msg.type        | msg.payload.error | to.instanceId |
      | closeResponse   | ErrorOnClose      | a2            |
