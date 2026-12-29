import test from "node:test";
import assert from "node:assert/strict";

import {
    createWalletBrokerRequest,
    isValidWalletBrokerRequest,
    isValidWalletBrokerResponse,
    isValidWalletBrokerTransaction,
    WALLET_BROKER_METHODS,
    WALLET_BROKER_PROTOCOL_VERSION
} from "../core/wallet/wallet-broker-protocol.js";

const requestId = "a1234567-b123-4123-8123-a123456789ab";

test("exposes only the explicit wallet broker method allowlist", () => {
    assert.deepEqual(WALLET_BROKER_METHODS, [
        "connect",
        "disconnect",
        "getSession",
        "switchChain",
        "sendTransaction"
    ]);
});

test("validates connection and session requests", () => {
    for (const method of ["connect", "disconnect", "getSession"]) {
        assert.equal(isValidWalletBrokerRequest({
            type: "JOSJIS_WALLET_BROKER_REQUEST",
            version: WALLET_BROKER_PROTOCOL_VERSION,
            requestId,
            method,
            params: {}
        }), true);
    }
});

test("validates chain switching requests", () => {
    const request = createWalletBrokerRequest(requestId, "switchChain", {
        chainId: 137
    });

    assert.equal(isValidWalletBrokerRequest(request), true);
    assert.throws(
        () => createWalletBrokerRequest(requestId, "switchChain", { chainId: "137" }),
        /Invalid wallet broker request/
    );
});

test("validates bounded transaction requests without arbitrary RPC fields", () => {
    const transaction = {
        to: "0x52C8Ff13ada1431376b3E77E8219b644805122dF",
        data: "0xa9059cbb",
        value: "0x0",
        chainId: 137
    };

    assert.equal(isValidWalletBrokerTransaction(transaction), true);
    assert.equal(isValidWalletBrokerRequest({
        type: "JOSJIS_WALLET_BROKER_REQUEST",
        version: WALLET_BROKER_PROTOCOL_VERSION,
        requestId,
        method: "sendTransaction",
        params: { transaction }
    }), true);

    assert.equal(isValidWalletBrokerTransaction({
        ...transaction,
        from: "0x52C8Ff13ada1431376b3E77E8219b644805122dF"
    }), false);
    assert.equal(isValidWalletBrokerTransaction({
        ...transaction,
        to: "not-an-address"
    }), false);
    assert.equal(isValidWalletBrokerTransaction({
        ...transaction,
        data: "0x123"
    }), false);
});

test("rejects unknown methods, malformed IDs, extra parameters, and wrong versions", () => {
    const base = {
        type: "JOSJIS_WALLET_BROKER_REQUEST",
        version: WALLET_BROKER_PROTOCOL_VERSION,
        requestId,
        method: "getSession",
        params: {}
    };

    assert.equal(isValidWalletBrokerRequest({ ...base, method: "eth_sendRawTransaction" }), false);
    assert.equal(isValidWalletBrokerRequest({ ...base, requestId: "invalid" }), false);
    assert.equal(isValidWalletBrokerRequest({ ...base, version: 99 }), false);
    assert.equal(isValidWalletBrokerRequest({ ...base, params: { arbitrary: true } }), false);
});

test("validates success and error response envelopes", () => {
    assert.equal(isValidWalletBrokerResponse({
        type: "JOSJIS_WALLET_BROKER_RESPONSE",
        version: WALLET_BROKER_PROTOCOL_VERSION,
        requestId,
        ok: true,
        result: null
    }), true);

    assert.equal(isValidWalletBrokerResponse({
        type: "JOSJIS_WALLET_BROKER_RESPONSE",
        version: WALLET_BROKER_PROTOCOL_VERSION,
        requestId,
        ok: false,
        error: { code: "USER_REJECTED", message: "The request was rejected." }
    }), true);

    assert.equal(isValidWalletBrokerResponse({
        type: "JOSJIS_WALLET_BROKER_RESPONSE",
        version: WALLET_BROKER_PROTOCOL_VERSION,
        requestId,
        ok: false,
        error: "failed"
    }), false);
});
