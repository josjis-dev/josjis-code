import test from "node:test";
import assert from "node:assert/strict";

import {
    createWalletBrokerRequestHandler
} from "../core/wallet/wallet-broker-handler.js";

const connectedSnapshot = {
    connected: true,
    address: "0x1234567890123456789012345678901234567890",
    chainId: 137,
    correctNetwork: true,
    ready: true,
    state: { privateInternalState: "must-not-leak" },
    provider: { secret: "must-not-leak" }
};

function createHarness(overrides = {}) {
    const responses = [];
    const uiEvents = [];
    const client = {
        clientId: "client-1",
        rateWindowStartedAt: 1000,
        requestCount: 0
    };

    const wallet = {
        openConnectModal: async () => {},
        disconnectWallet: async () => {},
        getSessionSnapshot: () => connectedSnapshot,
        ...overrides.wallet
    };

    const operations = {
        switchWalletChain: async chainId => ({ chainId, switched: true }),
        sendWalletTransaction: async () => ({
            hash: "0x" + "a".repeat(64),
            chainId: 137
        }),
        ...overrides.operations
    };

    const handler = createWalletBrokerRequestHandler({
        getWalletModule: async () => wallet,
        getWalletOperations: async () => operations,
        sendResponse: (...args) => responses.push(args),
        showUi: target => uiEvents.push(["show", target.clientId]),
        hideUi: target => uiEvents.push(["hide", target.clientId]),
        now: () => 1000,
        ...overrides.handler
    });

    return { handler, client, responses, uiEvents, wallet, operations };
}

function request(method, requestId = "a1234567-b123-4123-8123-a123456789ab") {
    return { method, requestId };
}

test("connect opens central UI and returns only the sanitized wallet session", async () => {
    const harness = createHarness();

    await harness.handler(harness.client, request("connect"));

    assert.deepEqual(harness.uiEvents, [
        ["show", "client-1"],
        ["hide", "client-1"]
    ]);
    assert.equal(harness.responses.length, 1);
    assert.deepEqual(harness.responses[0].slice(1), [
        "a1234567-b123-4123-8123-a123456789ab",
        true,
        {
            connected: true,
            address: connectedSnapshot.address,
            chainId: 137,
            correctNetwork: true,
            ready: true
        }
    ]);
    assert.equal(Object.hasOwn(harness.responses[0][3], "provider"), false);
    assert.equal(Object.hasOwn(harness.responses[0][3], "state"), false);
});

test("getSession reads the current session without showing central UI", async () => {
    const harness = createHarness();

    await harness.handler(harness.client, request("getSession"));

    assert.deepEqual(harness.uiEvents, []);
    assert.equal(harness.responses[0][2], true);
    assert.equal(harness.responses[0][3].address, connectedSnapshot.address);
});

test("disconnect invokes the wallet manager and returns the updated snapshot", async () => {
    let disconnected = false;
    const harness = createHarness({
        wallet: {
            disconnectWallet: async () => {
                disconnected = true;
            },
            getSessionSnapshot: () => ({
                connected: false,
                address: null,
                chainId: 137,
                correctNetwork: true,
                ready: false
            })
        }
    });

    await harness.handler(harness.client, request("disconnect"));

    assert.equal(disconnected, true);
    assert.equal(harness.responses[0][2], true);
    assert.equal(harness.responses[0][3].connected, false);
    assert.equal(harness.responses[0][3].address, null);
});

test("switchChain delegates to the central wallet operations module", async () => {
    const harness = createHarness();
    const chainIds = [];

    harness.operations.switchWalletChain = async chainId => {
        chainIds.push(chainId);
        return { chainId, switched: true };
    };

    await harness.handler(harness.client, {
        ...request("switchChain"),
        params: { chainId: 137 }
    });

    assert.deepEqual(chainIds, [137]);
    assert.equal(harness.responses[0][2], true);
    assert.deepEqual(harness.responses[0][3], {
        chainId: 137,
        switched: true
    });
    assert.deepEqual(harness.uiEvents, []);
});

test("sendTransaction delegates only the transaction payload to central wallet operations", async () => {
    const harness = createHarness();
    const transaction = {
        to: "0x1234567890123456789012345678901234567890",
        data: "0x1234",
        value: "0x0"
    };
    let receivedTransaction;

    harness.operations.sendWalletTransaction = async value => {
        receivedTransaction = value;
        return {
            hash: "0x" + "b".repeat(64),
            chainId: 137
        };
    };

    await harness.handler(harness.client, {
        ...request("sendTransaction", "b1234567-b123-4123-8123-a123456789ab"),
        params: { transaction }
    });

    assert.deepEqual(receivedTransaction, transaction);
    assert.equal(harness.responses[0][2], true);
    assert.equal(harness.responses[0][3].hash, "0x" + "b".repeat(64));
    assert.deepEqual(harness.uiEvents, []);
});

test("wallet operation failures return a generic broker error", async () => {
    const harness = createHarness({
        operations: {
            switchWalletChain: async () => {
                throw new Error("sensitive provider detail");
            }
        }
    });

    await harness.handler(harness.client, {
        ...request("switchChain"),
        params: { chainId: 137 }
    });

    assert.equal(harness.responses[0][2], false);
    assert.deepEqual(harness.responses[0][3], {
        code: "WALLET_OPERATION_FAILED",
        message: "The central wallet operation could not be completed."
    });
});

test("unsupported broker operations return NOT_IMPLEMENTED", async () => {
    const harness = createHarness();

    await harness.handler(harness.client, request("unsupported"));

    assert.equal(harness.responses[0][2], false);
    assert.equal(harness.responses[0][3].code, "NOT_IMPLEMENTED");
    assert.deepEqual(harness.uiEvents, []);
});

test("wallet failures return a generic error and always hide the connect UI", async () => {
    const harness = createHarness({
        wallet: {
            openConnectModal: async () => {
                throw new Error("sensitive provider detail");
            }
        }
    });

    await harness.handler(harness.client, request("connect"));

    assert.deepEqual(harness.uiEvents, [
        ["show", "client-1"],
        ["hide", "client-1"]
    ]);
    assert.equal(harness.responses[0][2], false);
    assert.deepEqual(harness.responses[0][3], {
        code: "WALLET_OPERATION_FAILED",
        message: "The central wallet operation could not be completed."
    });
});

test("broker requests are rate limited per client and reset after the window", async () => {
    let timestamp = 1000;
    const harness = createHarness({
        handler: {
            maxRequests: 2,
            windowMs: 100,
            now: () => timestamp
        }
    });

    await harness.handler(harness.client, request("getSession", "a1234567-b123-4123-8123-a123456789a1"));
    await harness.handler(harness.client, request("getSession", "a1234567-b123-4123-8123-a123456789a2"));
    await harness.handler(harness.client, request("getSession", "a1234567-b123-4123-8123-a123456789a3"));

    assert.equal(harness.responses[2][2], false);
    assert.equal(harness.responses[2][3].code, "RATE_LIMITED");

    timestamp = 1100;
    await harness.handler(harness.client, request("getSession", "a1234567-b123-4123-8123-a123456789a4"));

    assert.equal(harness.responses[3][2], true);
    assert.equal(harness.client.requestCount, 1);
});

test("handler validates dependencies and rate limit configuration", () => {
    assert.throws(() => createWalletBrokerRequestHandler({}), /dependencies are invalid/);
    assert.throws(() => createWalletBrokerRequestHandler({
        getWalletModule: async () => ({}),
        getWalletOperations: async () => ({}),
        sendResponse: () => {},
        maxRequests: 0
    }), /rate limit configuration is invalid/);
});
