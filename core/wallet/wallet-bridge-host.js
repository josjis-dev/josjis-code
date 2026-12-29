import {
    WALLET_BRIDGE_CHANNEL_NAME,
    WALLET_BRIDGE_PROTOCOL_VERSION,
    isAllowedWalletBridgeOrigin,
    isValidWalletBridgeHandshake,
    isValidWalletBridgeSessionMessage,
    normalizeWalletSessionSnapshot
} from "./wallet-bridge-protocol.js";
import {
    WALLET_BROKER_PROTOCOL_VERSION,
    isValidWalletBrokerRequest
} from "./wallet-broker-protocol.js";
import {
    createWalletBrokerRequestHandler
} from "./wallet-broker-handler.js";

const sessions = new Map();
const channel = typeof BroadcastChannel === "function"
    ? new BroadcastChannel(WALLET_BRIDGE_CHANNEL_NAME)
    : null;
let walletModulePromise = null;

function post(port, message) {
    try {
        port.postMessage(message);
        return true;
    } catch {
        return false;
    }
}

function closeClient(clientId) {
    const client = sessions.get(clientId);

    if (!client) {
        return;
    }

    sessions.delete(clientId);

    try {
        client.port.close();
    } catch {
        // Port may already be closed.
    }
}

function sendBrokerResponse(client, requestId, ok, value) {
    if (sessions.get(client.clientId) !== client) {
        return;
    }

    const response = {
        type: "JOSJIS_WALLET_BROKER_RESPONSE",
        version: WALLET_BROKER_PROTOCOL_VERSION,
        requestId,
        ok,
        ...(ok ? { result: value } : { error: value })
    };

    if (!post(client.port, response)) {
        closeClient(client.clientId);
    }
}

async function getWalletModule() {
    if (!walletModulePromise) {
        walletModulePromise = import("../wallet-manager.js").catch(error => {
            walletModulePromise = null;
            throw error;
        });
    }

    return walletModulePromise;
}

async function getWalletOperations() {
    return import("./wallet-broker-operations.js");
}

const handleBrokerRequest = createWalletBrokerRequestHandler({
    getWalletModule,
    getWalletOperations,
    sendResponse: sendBrokerResponse,
    showUi(client) {
        post(client.port, {
            type: "JOSJIS_WALLET_BROKER_UI",
            version: WALLET_BROKER_PROTOCOL_VERSION,
            action: "show"
        });
    },
    hideUi(client) {
        if (sessions.get(client.clientId) !== client) {
            return;
        }

        post(client.port, {
            type: "JOSJIS_WALLET_BROKER_UI",
            version: WALLET_BROKER_PROTOCOL_VERSION,
            action: "hide"
        });
    }
});

function handleClientMessage(client, event) {
    const data = event?.data;

    if (isValidWalletBridgeSessionMessage(data)) {
        if (
            data.nonce !== client.nonce ||
            data.clientId !== client.clientId ||
            data.revision <= client.lastRevision
        ) {
            return;
        }

        client.lastRevision = data.revision;

        const message = {
            type: "JOSJIS_WALLET_BRIDGE_SESSION",
            version: WALLET_BRIDGE_PROTOCOL_VERSION,
            clientId: client.clientId,
            revision: data.revision,
            origin: client.origin,
            timestamp: Date.now(),
            snapshot: normalizeWalletSessionSnapshot(data.snapshot)
        };

        if (channel) {
            channel.postMessage({
                ...message,
                sourceClientId: client.clientId
            });
        }

        return;
    }

    if (isValidWalletBrokerRequest(data)) {
        void handleBrokerRequest(client, data);
    }
}

function handleConnect(event) {
    if (!channel) {
        return;
    }

    if (
        event.source !== window.parent ||
        !isAllowedWalletBridgeOrigin(event.origin) ||
        !isValidWalletBridgeHandshake(event.data, event.ports?.length)
    ) {
        return;
    }

    const { nonce, clientId } = event.data;
    const port = event.ports[0];

    closeClient(clientId);

    const client = {
        clientId,
        nonce,
        origin: event.origin,
        port,
        lastRevision: 0,
        rateWindowStartedAt: Date.now(),
        requestCount: 0
    };

    sessions.set(clientId, client);

    port.addEventListener("message", message => {
        handleClientMessage(client, message);
    });

    port.addEventListener("messageerror", () => {
        closeClient(clientId);
    });

    port.start();

    post(port, {
        type: "JOSJIS_WALLET_BRIDGE_READY",
        version: WALLET_BRIDGE_PROTOCOL_VERSION,
        nonce
    });
}

function handleBroadcast(event) {
    const data = event?.data;

    if (
        !data ||
        data.type !== "JOSJIS_WALLET_BRIDGE_SESSION" ||
        data.version !== WALLET_BRIDGE_PROTOCOL_VERSION ||
        !isAllowedWalletBridgeOrigin(data.origin) ||
        typeof data.sourceClientId !== "string"
    ) {
        return;
    }

    for (const [clientId, client] of sessions) {
        if (clientId === data.sourceClientId) {
            continue;
        }

        if (!post(client.port, data)) {
            closeClient(clientId);
        }
    }
}

window.addEventListener("message", handleConnect);

if (channel) {
    channel.addEventListener("message", handleBroadcast);
}

window.addEventListener("pagehide", () => {
    window.removeEventListener("message", handleConnect);

    if (channel) {
        channel.removeEventListener("message", handleBroadcast);
        channel.close();
    }

    for (const clientId of sessions.keys()) {
        closeClient(clientId);
    }
}, { once: true });
