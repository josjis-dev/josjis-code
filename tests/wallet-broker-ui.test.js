import test from "node:test";
import assert from "node:assert/strict";

import {
    createWalletBrokerRequest,
    isValidWalletBrokerRequest,
    isValidWalletBrokerResponse,
    WALLET_BROKER_METHODS,
    WALLET_BROKER_PROTOCOL_VERSION
} from "../core/wallet/wallet-broker-protocol.js";

const requestId = "a1234567-b123-4123-8123-a123456789ab";

test("broker request method allowlist remains explicit", () => {
    assert.deepEqual(WALLET_BROKER_METHODS, [
        "connect",
        "disconnect",
        "getSession",
        "switchChain",
        "sendTransaction"
    ]);
});

test("broker request requires a valid request envelope", () => {
    const request = createWalletBrokerRequest(requestId, "getSession");
    assert.equal(isValidWalletBrokerRequest(request), true);
    assert.equal(isValidWalletBrokerRequest({
        ...request,
        origin: "https://attacker.example"
    }), true);
});

test("broker rejects unsupported method names and malformed params", () => {
    const request = createWalletBrokerRequest(requestId, "getSession");
    assert.equal(isValidWalletBrokerRequest({
        ...request,
        method: "eth_sendRawTransaction"
    }), false);
    assert.throws(() => createWalletBrokerRequest(
        requestId,
        "getSession",
        { extra: true }
    ));
});

test("broker response envelopes preserve request correlation", () => {
    assert.equal(isValidWalletBrokerResponse({
        type: "JOSJIS_WALLET_BROKER_RESPONSE",
        version: WALLET_BROKER_PROTOCOL_VERSION,
        requestId,
        ok: true,
        result: {
            connected: false,
            address: null,
            chainId: 137,
            correctNetwork: true,
            ready: false
        }
    }), true);

    assert.equal(isValidWalletBrokerResponse({
        type: "JOSJIS_WALLET_BROKER_RESPONSE",
        version: WALLET_BROKER_PROTOCOL_VERSION,
        requestId,
        ok: false,
        error: {
            code: "NOT_IMPLEMENTED",
            message: "This wallet broker operation is not available yet."
        }
    }), true);
});

test("broker response rejects mismatched or malformed envelopes", () => {
    assert.equal(isValidWalletBrokerResponse({
        type: "JOSJIS_WALLET_BROKER_RESPONSE",
        version: WALLET_BROKER_PROTOCOL_VERSION,
        requestId: "bad",
        ok: true,
        result: null
    }), false);
});


test("connect and disconnect requests are valid broker operations", () => {
    for (const method of ["connect", "disconnect"]) {
        const request = createWalletBrokerRequest(requestId, method);
        assert.equal(isValidWalletBrokerRequest(request), true);
    }
});
