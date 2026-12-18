import { IntentResultRequest, IntentResultResponse } from '@finos/fdc3-schema/dist/generated/api/BrowserTypes.js';
import { AutomaticResponse, TestMessaging } from '../TestMessaging.js';

export class IntentResult implements AutomaticResponse {
  filter(t: string) {
    return t == 'intentResultRequest';
  }

  createIntentResultResponseMessage(intentRequest: IntentResultRequest, m: TestMessaging): IntentResultResponse {
    const out: IntentResultResponse = {
      meta: {
        ...intentRequest.meta,
        responseUuid: m.createUUID(),
      },
      payload: m.intentResultShouldFail ? { error: 'AgentDisconnected' } : {},
      type: 'intentResultResponse',
    };

    return out;
  }

  action(input: object, m: TestMessaging) {
    const intentRequest = input as IntentResultRequest;
    const payload = intentRequest.payload;

    m.setIntentResult(payload.error ? { resultError: payload.error } : (payload.intentResult ?? {}));

    // next, send the result response
    const out2 = this.createIntentResultResponseMessage(intentRequest, m);
    setTimeout(() => {
      m.receive(out2);
    }, 100);
    return Promise.resolve();
  }
}
