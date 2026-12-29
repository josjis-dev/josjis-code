export const WALLET_BRIDGE_PROTOCOL_VERSION = 1;

export const WALLET_BRIDGE_ALLOWED_ORIGINS = Object.freeze([
    "https://josjis.dev",
    "https://www.josjis.dev",
    "https://app.josjis.dev",
    "https://staking.josjis.dev",
    "https://liquidity.josjis.dev",
    "https://docs.josjis.dev",
    "https://wealth.josjis.dev"
]);

export const WALLET_BRIDGE_CHANNEL_NAME = "josjis-wallet-session-v1";

const ADDRESS_PATTERN = /^0x[a-fA-F0-9]{40}$/;
const NONCE_PATTERN = /^[a-fA-F0-9-]{16,128}$/;
const CLIENT_ID_PATTERN = /^[a-fA-F0-9-]{16,128}$/;

export function isAllowedWalletBridgeOrigin(origin) {
    return WALLET_BRIDGE_ALLOWED_ORIGINS.includes(origin);
}

export function isValidWalletSessionSnapshot(snapshot) {
    if (
        !snapshot ||
        typeof snapshot !== "object" ||
        Array.isArray(snapshot)
    ) {
        return false;
    }

    const {
        connected,
        address,
        chainId,
        correctNetwork,
        ready
    } = snapshot;

    if (
        typeof connected !== "boolean" ||
        typeof correctNetwork !== "boolean" ||
        typeof ready !== "boolean"
    ) {
        return false;
    }

    if (
        address !== null &&
        (typeof address !== "string" || !ADDRESS_PATTERN.test(address))
    ) {
        return false;
    }

    if (
        chainId !== null &&
        (!Number.isSafeInteger(chainId) || chainId <= 0)
    ) {
        return false;
    }

    if (connected !== Boolean(address)) {
        return false;
    }

    if (correctNetwork && chainId === null) {
        return false;
    }

    if (ready !== (connected && correctNetwork)) {
        return false;
    }

    return true;
}

export function normalizeWalletSessionSnapshot(snapshot) {
    if (!isValidWalletSessionSnapshot(snapshot)) {
        throw new TypeError("Invalid wallet session snapshot.");
    }

    return Object.freeze({
        connected: snapshot.connected,
        address: snapshot.address,
        chainId: snapshot.chainId,
        correctNetwork: snapshot.correctNetwork,
        ready: snapshot.ready
    });
}

export function isValidWalletBridgeHandshake(data, portCount) {
    return Boolean(
        data &&
        typeof data === "object" &&
        data.type === "JOSJIS_WALLET_BRIDGE_CONNECT" &&
        data.version === WALLET_BRIDGE_PROTOCOL_VERSION &&
        typeof data.nonce === "string" &&
        NONCE_PATTERN.test(data.nonce) &&
        typeof data.clientId === "string" &&
        CLIENT_ID_PATTERN.test(data.clientId) &&
        portCount === 1
    );
}

export function isValidWalletBridgeSessionMessage(data) {
    return Boolean(
        data &&
        typeof data === "object" &&
        data.type === "JOSJIS_WALLET_BRIDGE_PUBLISH" &&
        data.version === WALLET_BRIDGE_PROTOCOL_VERSION &&
        typeof data.nonce === "string" &&
        NONCE_PATTERN.test(data.nonce) &&
        typeof data.clientId === "string" &&
        CLIENT_ID_PATTERN.test(data.clientId) &&
        Number.isSafeInteger(data.revision) &&
        data.revision > 0 &&
        isValidWalletSessionSnapshot(data.snapshot)
    );
}

export function isValidWalletBridgeEvent(data) {
    return Boolean(
        data &&
        typeof data === "object" &&
        data.type === "JOSJIS_WALLET_BRIDGE_SESSION" &&
        data.version === WALLET_BRIDGE_PROTOCOL_VERSION &&
        typeof data.clientId === "string" &&
        CLIENT_ID_PATTERN.test(data.clientId) &&
        Number.isSafeInteger(data.revision) &&
        data.revision > 0 &&
        isAllowedWalletBridgeOrigin(data.origin) &&
        Number.isSafeInteger(data.timestamp) &&
        data.timestamp > 0 &&
        isValidWalletSessionSnapshot(data.snapshot)
    );
}
