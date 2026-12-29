import test from "node:test";
import assert from "node:assert/strict";

import {
    createWalletBrokerRequest,
    isValidWalletBrokerRequest
} from "../core/wallet/wallet-broker-protocol.js";

const requestId = "a1234567-b123-4123-8123-a123456789ab";

test("central connect and disconnect requests use valid broker envelopes", () => {
    for (const method of ["connect", "disconnect"]) {
        const request = createWalletBrokerRequest(requestId, method);

        assert.equal(isValidWalletBrokerRequest(request), true);
        assert.equal(request.method, method);
        assert.deepEqual(request.params, {});
    }
});
