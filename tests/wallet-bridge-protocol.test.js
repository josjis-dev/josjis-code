import test from "node:test";
import assert from "node:assert/strict";

import {
    WALLET_BRIDGE_ALLOWED_ORIGINS,
    WALLET_BRIDGE_PROTOCOL_VERSION,
    isAllowedWalletBridgeOrigin,
    isValidWalletBridgeEvent,
    isValidWalletBridgeHandshake,
    isValidWalletBridgeSessionMessage,
    isValidWalletSessionSnapshot,
    normalizeWalletSessionSnapshot
} from "../core/wallet/wallet-bridge-protocol.js";

const connectedSnapshot = {
    connected: true,
    address: "0x52C8Ff13ada1431376b3E77E8219b644805122dF",
    chainId: 137,
    correctNetwork: true,
    ready: true
};

test("allows only explicitly configured JosJis origins", () => {
    for (const origin of WALLET_BRIDGE_ALLOWED_ORIGINS) {
        assert.equal(isAllowedWalletBridgeOrigin(origin), true);
    }

    assert.equal(isAllowedWalletBridgeOrigin("https://attacker.example"), false);
    assert.equal(isAllowedWalletBridgeOrigin("https://josjis.dev.attacker.example"), false);
    assert.equal(isAllowedWalletBridgeOrigin("http://josjis.dev"), false);
});

test("validates connected wallet snapshots", () => {
    assert.equal(isValidWalletSessionSnapshot(connectedSnapshot), true);
    assert.equal(
        normalizeWalletSessionSnapshot(connectedSnapshot).address,
        connectedSnapshot.address
    );
});

test("rejects inconsistent or malformed wallet snapshots", () => {
    assert.equal(isValidWalletSessionSnapshot(null), false);
    assert.equal(isValidWalletSessionSnapshot({ ...connectedSnapshot, ready: false }), false);
    assert.equal(isValidWalletSessionSnapshot({ ...connectedSnapshot, connected: false }), false);
    assert.equal(isValidWalletSessionSnapshot({ ...connectedSnapshot, address: "0x1234" }), false);
    assert.equal(isValidWalletSessionSnapshot({ ...connectedSnapshot, chainId: -1 }), false);
    assert.throws(
        () => normalizeWalletSessionSnapshot({ ...connectedSnapshot, ready: false }),
        /Invalid wallet session snapshot/
    );
});

test("accepts only a versioned handshake with exactly one message port", () => {
    const handshake = {
        type: "JOSJIS_WALLET_BRIDGE_CONNECT",
        version: WALLET_BRIDGE_PROTOCOL_VERSION,
        nonce: "a1234567-b123-4123-8123-a123456789ab",
        clientId: "b1234567-b123-4123-8123-b123456789ab"
    };

    assert.equal(isValidWalletBridgeHandshake(handshake, 1), true);
    assert.equal(isValidWalletBridgeHandshake(handshake, 0), false);
    assert.equal(isValidWalletBridgeHandshake({ ...handshake, version: 99 }, 1), false);
});

test("validates session publications and rejects replay-shaped revisions", () => {
    const message = {
        type: "JOSJIS_WALLET_BRIDGE_PUBLISH",
        version: WALLET_BRIDGE_PROTOCOL_VERSION,
        nonce: "a1234567-b123-4123-8123-a123456789ab",
        clientId: "b1234567-b123-4123-8123-b123456789ab",
        revision: 1,
        snapshot: connectedSnapshot
    };

    assert.equal(isValidWalletBridgeSessionMessage(message), true);
    assert.equal(isValidWalletBridgeSessionMessage({ ...message, revision: 0 }), false);
    assert.equal(isValidWalletBridgeSessionMessage({ ...message, snapshot: { ...connectedSnapshot, ready: false } }), false);
});

test("accepts events only from approved JosJis origins", () => {
    const event = {
        type: "JOSJIS_WALLET_BRIDGE_SESSION",
        version: WALLET_BRIDGE_PROTOCOL_VERSION,
        clientId: "b1234567-b123-4123-8123-b123456789ab",
        revision: 1,
        origin: "https://app.josjis.dev",
        timestamp: Date.now(),
        snapshot: connectedSnapshot
    };

    assert.equal(isValidWalletBridgeEvent(event), true);
    assert.equal(isValidWalletBridgeEvent({ ...event, origin: "https://attacker.example" }), false);
    assert.equal(isValidWalletBridgeEvent({ ...event, timestamp: "now" }), false);
});
