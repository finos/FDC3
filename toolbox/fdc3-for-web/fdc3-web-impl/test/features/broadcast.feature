Feature: Relaying Broadcast messages

  Background:
    Given schemas loaded
    And A newly instantiated FDC3 Server
    And "App1/a1" is opened with connection id "a1"
    And "App2/a2" is opened with connection id "a2"

  Scenario: Broadcast message to no-one
    When "App1/a1" broadcasts "fdc3.instrument" on "one"
    Then messaging will have outgoing posts
      | msg.matches_type  |
      | broadcastResponse |
    And messaging will have 1 posts

  Scenario: Broadcast message sent to one listener
    When "App2/a2" adds a context listener on "one" with type "fdc3.instrument"
    And we wait for a period of "100" ms
    And "App1/a1" broadcasts "fdc3.instrument" on "one"
    Then messaging will have outgoing posts
      | msg.matches_type           | msg.payload.channelId | msg.payload.context.type | msg.payload.context.id.ticker | msg.payload.metadata.source.appId | msg.payload.metadata.source.instanceId |
      | addContextListenerResponse | {null}                | {null}                   | {null}                        | {null}                            | {null}                                 |
      | broadcastEvent             | one                   | fdc3.instrument          | AAPL                          | App1                              | a1                                     |
      | broadcastResponse          | {null}                | {null}                   | {null}                        | {null}                            | {null}                                 |

  Scenario: Broadcast message sent but listener has unsubscribed
    When "App2/a2" adds a context listener on "one" with type "fdc3.instrument"
    And "App2/a2" removes context listener with id "uuid3"
    And "App1/a1" broadcasts "fdc3.instrument" on "one"
    Then messaging will have outgoing posts
      | msg.matches_type                   | to.appId | to.instanceId | msg.payload.listenerUUID |
      | addContextListenerResponse         | App2     | a2            | uuid3                    |
      | contextListenerUnsubscribeResponse | App2     | a2            | {null}                   |
      | broadcastResponse                  | App1     | a1            | {null}                   |

  Scenario: Broadcasting app does not receive its own broadcast by default
    When "App1/a1" adds a context listener on "one" with type "fdc3.instrument"
    And we wait for a period of "100" ms
    And "App1/a1" broadcasts "fdc3.instrument" on "one"
    Then messaging will have outgoing posts
      | msg.matches_type           | to.instanceId |
      | addContextListenerResponse | a1            |
      | broadcastResponse          | a1            |

  Scenario: Broadcasting app receives its own User Channel broadcast for a listed context type
    Given "App1" has selfDelivery "userChannels" set to "fdc3.country,fdc3.instrument"
    When "App1/a1" adds a context listener on "one" with type "fdc3.instrument"
    And we wait for a period of "100" ms
    And "App1/a1" broadcasts "fdc3.instrument" on "one"
    Then messaging will have outgoing posts
      | msg.matches_type           | msg.payload.channelId | msg.payload.context.type | to.instanceId | msg.payload.metadata.source.instanceId |
      | addContextListenerResponse | {null}                | {null}                   | a1            | {null}                                 |
      | broadcastEvent             | one                   | fdc3.instrument          | a1            | a1                                     |
      | broadcastResponse          | {null}                | {null}                   | a1            | {null}                                 |

  Scenario: Broadcasting app does not receive its own User Channel broadcast for an unlisted context type
    Given "App1" has selfDelivery "userChannels" set to "fdc3.country"
    When "App1/a1" adds a context listener on "one" with type "fdc3.instrument"
    And we wait for a period of "100" ms
    And "App1/a1" broadcasts "fdc3.instrument" on "one"
    Then messaging will have outgoing posts
      | msg.matches_type           | to.instanceId |
      | addContextListenerResponse | a1            |
      | broadcastResponse          | a1            |

  Scenario: Self delivery on User Channels does not affect other apps receiving the broadcast
    Given "App1" has selfDelivery "userChannels" set to "true"
    When "App2/a2" adds a context listener on "one" with type "fdc3.instrument"
    And we wait for a period of "100" ms
    And "App1/a1" broadcasts "fdc3.instrument" on "one"
    Then messaging will have outgoing posts
      | msg.matches_type           | msg.payload.channelId | to.instanceId | msg.payload.metadata.source.instanceId |
      | addContextListenerResponse | {null}                | a2            | {null}                                 |
      | broadcastEvent             | one                   | a2            | a1                                     |
      | broadcastResponse          | {null}                | a1            | {null}                                 |

  Scenario: Broadcasting app receives its own App Channel broadcast for a listed channel id
    Given "App1" has selfDelivery "appChannels" set to "app-one"
    When "App1/a1" creates or gets an app channel called "app-one"
    And "App1/a1" adds a context listener on "app-one" with type "fdc3.instrument"
    And we wait for a period of "100" ms
    And "App1/a1" broadcasts "fdc3.instrument" on "app-one"
    Then messaging will have outgoing posts
      | msg.matches_type           | msg.payload.channelId | to.instanceId |
      | getOrCreateChannelResponse | {null}                | a1            |
      | addContextListenerResponse | {null}                | a1            |
      | broadcastEvent             | app-one               | a1            |
      | broadcastResponse          | {null}                | a1            |

  Scenario: Broadcasting app does not receive its own App Channel broadcast for an unlisted channel id
    Given "App1" has selfDelivery "appChannels" set to "app-two"
    When "App1/a1" creates or gets an app channel called "app-one"
    And "App1/a1" adds a context listener on "app-one" with type "fdc3.instrument"
    And we wait for a period of "100" ms
    And "App1/a1" broadcasts "fdc3.instrument" on "app-one"
    Then messaging will have outgoing posts
      | msg.matches_type           | to.instanceId |
      | getOrCreateChannelResponse | a1            |
      | addContextListenerResponse | a1            |
      | broadcastResponse          | a1            |

  Scenario: Broadcasting app receives its own App Channel broadcasts when it opts in to all App Channels
    Given "App1" has selfDelivery "appChannels" set to "true"
    When "App1/a1" creates or gets an app channel called "app-one"
    And "App1/a1" adds a context listener on "app-one" with type "fdc3.instrument"
    And we wait for a period of "100" ms
    And "App1/a1" broadcasts "fdc3.instrument" on "app-one"
    Then messaging will have outgoing posts
      | msg.matches_type           | msg.payload.channelId | to.instanceId |
      | getOrCreateChannelResponse | {null}                | a1            |
      | addContextListenerResponse | {null}                | a1            |
      | broadcastEvent             | app-one               | a1            |
      | broadcastResponse          | {null}                | a1            |

  Scenario: Broadcasting app receives its own broadcast on a joined User Channel listener when it opts in
    Given "App1" has selfDelivery "userChannels" set to "fdc3.instrument"
    When "App1/a1" joins user channel "one"
    And "App1/a1" adds a user-channel context listener with type "fdc3.instrument"
    And we wait for a period of "100" ms
    And "App1/a1" broadcasts "fdc3.instrument" on "one"
    Then messaging will have outgoing posts
      | msg.matches_type           | msg.payload.channelId | to.instanceId | msg.payload.metadata.source.instanceId |
      | joinUserChannelResponse    | {null}                | a1            | {null}                                 |
      | addContextListenerResponse | {null}                | a1            | {null}                                 |
      | broadcastEvent             | one                   | a1            | a1                                     |
      | broadcastResponse          | {null}                | a1            | {null}                                 |

  Scenario: Self delivery on User Channels does not apply to App Channels
    Given "App1" has selfDelivery "userChannels" set to "true"
    When "App1/a1" creates or gets an app channel called "app-one"
    And "App1/a1" adds a context listener on "app-one" with type "fdc3.instrument"
    And we wait for a period of "100" ms
    And "App1/a1" broadcasts "fdc3.instrument" on "app-one"
    Then messaging will have outgoing posts
      | msg.matches_type           | to.instanceId |
      | getOrCreateChannelResponse | a1            |
      | addContextListenerResponse | a1            |
      | broadcastResponse          | a1            |

  Scenario: Retrieve an existing user channel via getOrCreateChannel
    When "App1/a1" creates or gets an app channel called "one"
    Then messaging will have outgoing posts
      | msg.matches_type           | to.instanceId | msg.payload.channel.id | msg.payload.channel.type | msg.payload.error |
      | getOrCreateChannelResponse | a1            | one                    | user                     | {null}            |

  Scenario: Retrieve a new app channel via getOrCreateChannel
    When "App1/a1" creates or gets an app channel called "myAppChannel"
    Then messaging will have outgoing posts
      | msg.matches_type           | to.instanceId | msg.payload.channel.id | msg.payload.channel.type | msg.payload.error |
      | getOrCreateChannelResponse | a1            | myAppChannel           | app                      | {null}            |

  Scenario: Get The Latest Context From A Channel
    Given "App1/a1" broadcasts "fdc3.instrument" on "one"
    And "App1/a1" asks for the latest context on "one" with type "fdc3.instrument"
    Then messaging will have outgoing posts
      | msg.matches_type          | to.appId | to.instanceId | msg.payload.context.id.ticker | msg.payload.context.type |
      | getCurrentContextResponse | App1     | a1            | AAPL                          | fdc3.instrument          |

  Scenario: Getting the latest context from an empty channel returns null context and null metadata
    When "App1/a1" asks for the latest context on "one" with type "fdc3.instrument"
    Then messaging will have outgoing posts
      | msg.matches_type          | to.appId | to.instanceId | msg.payload.context | msg.payload.metadata |
      | getCurrentContextResponse | App1     | a1            | {null}              | {null}               |

  Scenario: Broadcast with app-provided metadata forwards traceId, signature, antiReplay and custom
    When "App2/a2" adds a context listener on "one" with type "fdc3.instrument"
    And we wait for a period of "100" ms
    And "App1/a1" broadcasts "fdc3.instrument" on "one" with metadata traceId "my-trace" signature "my-sig" antiReplay claims "1234/2345/anti-replay-123" and custom key "EMEA"
    Then messaging will have outgoing posts
      | msg.matches_type           | msg.payload.channelId | msg.payload.context.type | msg.payload.metadata.source.appId | msg.payload.metadata.traceId | msg.payload.metadata.signature.signature |msg.payload.metadata.signature.protected |   msg.payload.metadata.antiReplay.exp | msg.payload.metadata.antiReplay.iat | msg.payload.metadata.antiReplay.jti | msg.payload.metadata.custom.region |
      | addContextListenerResponse | {null}                | {null}                   | {null}                            | {null}                       | {null}                         | {null}                         | {null}                             | {null}                         | {null}                         | {null}                             |
      | broadcastEvent             | one                   | fdc3.instrument          | App1                              | my-trace                     | my-sig (signature part)                        | my-sig (protected part)                        | 2345                             | 1234                             | anti-replay-123                    | EMEA                               |
      | broadcastResponse          | {null}                | {null}                   | {null}                            | {null}                       | {null}                         | {null}                         | {null}                             | {null}                         | {null}                         | {null}                             |

  Scenario: Broadcast without app-provided traceId gets a DA-generated traceId
    When "App2/a2" adds a context listener on "one" with type "fdc3.instrument"
    And we wait for a period of "100" ms
    And "App1/a1" broadcasts "fdc3.instrument" on "one" without metadata
    Then messaging will have outgoing posts
      | msg.matches_type           | msg.payload.channelId | msg.payload.context.type | msg.payload.metadata.source.appId |
      | addContextListenerResponse | {null}                | {null}                   | {null}                            |
      | broadcastEvent             | one                   | fdc3.instrument          | App1                              |
      | broadcastResponse          | {null}                | {null}                   | {null}                            |

  Scenario: getCurrentContext returns stored metadata after broadcast with app-provided metadata
    Given "App1/a1" broadcasts "fdc3.instrument" on "one" with metadata traceId "stored-trace" signature "stored-sig" antiReplay claims "1234/2345/anti-replay-123" and custom key "APAC"
    And "App1/a1" asks for the latest context on "one" with type "fdc3.instrument"
    Then messaging will have outgoing posts
      | msg.matches_type          | to.appId | to.instanceId | msg.payload.context.id.ticker | msg.payload.context.type | msg.payload.metadata.traceId | msg.payload.metadata.signature.signature | msg.payload.metadata.signature.protected | msg.payload.metadata.antiReplay.exp | msg.payload.metadata.antiReplay.iat | msg.payload.metadata.antiReplay.jti | msg.payload.metadata.custom.region |
      | getCurrentContextResponse | App1     | a1            | AAPL                          | fdc3.instrument          | stored-trace                 | stored-sig (signature part)                     | stored-sig (protected part)                     | 2345                             | 1234                             | anti-replay-123                    | APAC                               |

  Scenario: Array context listener receives matching types but not non-matching types
    When "App2/a2" adds a context listener on "one" with types "fdc3.instrument, fdc3.contact"
    And we wait for a period of "100" ms
    And "App1/a1" broadcasts "fdc3.instrument" on "one"
    And "App1/a1" broadcasts "fdc3.country" on "one"
    Then messaging will have outgoing posts
      | msg.matches_type           | to.instanceId | msg.payload.channelId | msg.payload.context.type |
      | addContextListenerResponse | a2            | {null}                | {null}                   |
      | broadcastEvent             | a2            | one                   | fdc3.instrument          |
      | broadcastResponse          | a1            | {null}                | {null}                   |
      | broadcastResponse          | a1            | {null}                | {null}                   |

  Scenario: Array context listener differs from null (all types) listener
    When "App2/a2" adds a context listener on "one" with types "fdc3.instrument"
    And we wait for a period of "100" ms
    And "App1/a1" broadcasts "fdc3.country" on "one"
    Then messaging will have outgoing posts
      | msg.matches_type           | to.instanceId | msg.payload.channelId | msg.payload.context.type |
      | addContextListenerResponse | a2            | {null}                | {null}                   |
      | broadcastResponse          | a1            | {null}                | {null}                   |
