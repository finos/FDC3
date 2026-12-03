import { StandardIntent } from '../intents/Intents.js';
import { exhaustiveStringTuple } from './typeHelpers.js';

const STANDARD_INTENTS = exhaustiveStringTuple<StandardIntent>()(
  'AskAgent',
  'CancelApproval',
  'CreateInteraction',
  'CreateOrUpdateProfile',
  'GetApproval',
  'GetCapabilities',
  'GetData',
  'QueryData',
  'ReviewApproval',
  'SendChatMessage',
  'StartCall',
  'StartChat',
  'StartEmail',
  'StartPayment',
  'UpdateApproval',
  'ViewAnalysis',
  'ViewApproval',
  'ViewChat',
  'ViewChart',
  'ViewContact',
  'ViewData',
  'ViewHoldings',
  'ViewInstrument',
  'ViewInteractions',
  'ViewMessages',
  'ViewNews',
  'ViewOrders',
  'ViewProfile',
  'ViewQuote',
  'ViewResearch'
);

// used internally to check if a given intent/context is a standard one
export const StandardIntentsSet = new Set(STANDARD_INTENTS);
