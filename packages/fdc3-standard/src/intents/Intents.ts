/**
 * SPDX-License-Identifier: Apache-2.0
 * Copyright FINOS FDC3 contributors - see NOTICE file
 */

/**
 * @see https://fdc3.finos.org/docs/intents/spec#standard-intents
 */
export type StandardIntent =
  | 'AskAgent'
  | 'CancelApproval'
  | 'CreateInteraction'
  | 'CreateOrUpdateProfile'
  | 'GetApproval'
  | 'GetCapabilities'
  | 'GetData'
  | 'QueryData'
  | 'ReviewApproval'
  | 'SendChatMessage'
  | 'StartCall'
  | 'StartChat'
  | 'StartEmail'
  | 'StartPayment'
  | 'UpdateApproval'
  | 'ViewAnalysis'
  | 'ViewApproval'
  | 'ViewChat'
  | 'ViewChart'
  | 'ViewContact'
  | 'ViewData'
  | 'ViewHoldings'
  | 'ViewInstrument'
  | 'ViewInteractions'
  | 'ViewMessages'
  | 'ViewNews'
  | 'ViewOrders'
  | 'ViewProfile'
  | 'ViewQuote'
  | 'ViewResearch';

/**
 * @see https://fdc3.finos.org/docs/intents/spec
 */
export type Intent = StandardIntent | (string & {});

/**
 * @deprecated Since FDC3 2.2. Use {@link StandardIntent} instead.
 */
export enum Intents {
  AskAgent = 'AskAgent',
  CancelApproval = 'CancelApproval',
  CreateInteraction = 'CreateInteraction',
  CreateOrUpdateProfile = 'CreateOrUpdateProfile',
  GetApproval = 'GetApproval',
  GetCapabilities = 'GetCapabilities',
  GetData = 'GetData',
  QueryData = 'QueryData',
  ReviewApproval = 'ReviewApproval',
  SendChatMessage = 'SendChatMessage',
  StartCall = 'StartCall',
  StartChat = 'StartChat',
  StartEmail = 'StartEmail',
  StartPayment = 'StartPayment',
  UpdateApproval = 'UpdateApproval',
  ViewAnalysis = 'ViewAnalysis',
  ViewApproval = 'ViewApproval',
  ViewChat = 'ViewChat',
  ViewChart = 'ViewChart',
  ViewContact = 'ViewContact',
  ViewData = 'ViewData',
  ViewHoldings = 'ViewHoldings',
  ViewInstrument = 'ViewInstrument',
  ViewInteractions = 'ViewInteractions',
  ViewMessages = 'ViewMessages',
  ViewNews = 'ViewNews',
  ViewOrders = 'ViewOrders',
  ViewProfile = 'ViewProfile',
  ViewQuote = 'ViewQuote',
  ViewResearch = 'ViewResearch',
}
