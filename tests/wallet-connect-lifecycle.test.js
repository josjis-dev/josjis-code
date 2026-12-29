import test from "node:test";
import assert from "node:assert/strict";

import {
    waitForWalletConnectCompletion
} from "../core/wallet/wallet-connect-lifecycle.js";

function createWallet() {
    let state = { open: false };
    let address = null;
    const stateListeners = new Set();
    const accountListeners = new Set();

    return {
        getState: () => state,
        getAddress: () => address,
        subscribeState(callback) {
            stateListeners.add(callback);
            return () => stateListeners.delete(callback);
        },
        subscribeAccount(callback) {
            accountListeners.add(callback);
            return () => accountListeners.delete(callback);
        },
        openConnectModal() {
            state = { open: true };
            for (const listener of stateListeners) listener(state);
        },
        setAddress(value) {
            address = value;
            for (const listener of accountListeners) listener({ address: value });
        },
        closeModal() {
            state = { open: false };
            for (const listener of stateListeners) listener(state);
        },
        get activeSubscriptions() {
            return stateListeners.size + accountListeners.size;
        }
    };
}

test("connect lifecycle waits until a wallet account is connected", async () => {
    const wallet = createWallet();
    const completed = waitForWalletConnectCompletion(wallet, { timeoutMs: 1000 });

    assert.equal(wallet.activeSubscriptions, 2);
    wallet.setAddress("0x1234567890123456789012345678901234567890");

    await completed;
    assert.equal(wallet.activeSubscriptions, 0);
});

test("connect lifecycle resolves when the user closes the modal without connecting", async () => {
    const wallet = createWallet();
    const completed = waitForWalletConnectCompletion(wallet, { timeoutMs: 1000 });

    wallet.closeModal();
    await completed;
    assert.equal(wallet.activeSubscriptions, 0);
});

test("connect lifecycle rejects when the modal does not finish before timeout", async () => {
    const wallet = createWallet();

    await assert.rejects(
        waitForWalletConnectCompletion(wallet, { timeoutMs: 10 }),
        /before timeout/
    );

    assert.equal(wallet.activeSubscriptions, 0);
});

test("connect lifecycle rejects invalid dependencies and timeout values", async () => {
    await assert.rejects(
        waitForWalletConnectCompletion({}, { timeoutMs: 100 }),
        /dependencies are unavailable/
    );

    const wallet = createWallet();

    await assert.rejects(
        waitForWalletConnectCompletion(wallet, { timeoutMs: 0 }),
        /positive integer/
    );
});
