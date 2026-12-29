import {
    WALLET_BRIDGE_PROTOCOL_VERSION,
    WALLET_BRIDGE_ALLOWED_ORIGINS,
    isAllowedWalletBridgeOrigin,
    isValidWalletBridgeEvent,
    normalizeWalletSessionSnapshot
} from "./wallet-bridge-protocol.js";
import {
    WALLET_BROKER_PROTOCOL_VERSION,
    createWalletBrokerRequest,
    isValidWalletBrokerResponse
} from "./wallet-broker-protocol.js";

const BRIDGE_ORIGIN = new URL("../..", import.meta.url).origin;
const HANDSHAKE_TIMEOUT_MS = 10000;
const BROKER_REQUEST_TIMEOUT_MS = 15000;
const BROKER_MAX_PENDING_REQUESTS = 20;

function createIdentifier() {
    if (typeof globalThis.crypto?.randomUUID !== "function") {
        throw new Error("Secure random identifiers are unavailable.");
    }

    return globalThis.crypto.randomUUID();
}

function validateBrowserEnvironment() {
    if (
        typeof window === "undefined" ||
        typeof document === "undefined" ||
        typeof MessageChannel === "undefined"
    ) {
        throw new Error("Cross-origin wallet bridge requires a browser environment.");
    }

    if (!isAllowedWalletBridgeOrigin(window.location.origin)) {
        throw new Error("This origin is not approved for wallet session coordination.");
    }

    if (window.location.protocol !== "https:") {
        throw new Error("Wallet session coordination requires HTTPS.");
    }
}

export function createCrossOriginWalletBridge(options = {}) {
    validateBrowserEnvironment();

    if (
        options === null ||
        typeof options !== "object" ||
        Array.isArray(options)
    ) {
        throw new TypeError("Wallet bridge options must be an object.");
    }

    const onSession = options.onSession;

    if (onSession !== undefined && typeof onSession !== "function") {
        throw new TypeError("onSession must be a function.");
    }

    const clientId = createIdentifier();
    const nonce = createIdentifier();
    const iframe = document.createElement("iframe");
    const channel = new MessageChannel();

    let active = true;
    let connected = false;
    let revision = 0;
    let pendingSnapshot = null;
    let handshakeTimer = null;
    let resolveReady;
    let rejectReady;

    const seenRevisions = new Map();
    const listeners = new Set();
    const pendingRequests = new Map();

    if (onSession) {
        listeners.add(onSession);
    }

    const ready = new Promise((resolve, reject) => {
        resolveReady = resolve;
        rejectReady = reject;
    });

    iframe.hidden = true;
    iframe.setAttribute("aria-hidden", "true");
    iframe.tabIndex = -1;
    iframe.referrerPolicy = "no-referrer";
    iframe.title = "JosJis wallet session bridge";
    iframe.src = new URL("../../wallet-bridge.html", import.meta.url).href;

    function emit(snapshot, metadata) {
        for (const listener of [...listeners]) {
            try {
                listener(snapshot, metadata);
            } catch (error) {
                console.error("[josjis] Wallet bridge listener failed:", error);
            }
        }
    }

    function settleRequest(requestId, error, result) {
        const pending = pendingRequests.get(requestId);

        if (!pending) {
            return;
        }

        pendingRequests.delete(requestId);
        clearTimeout(pending.timer);

        if (error) {
            pending.reject(error);
        } else {
            pending.resolve(result);
        }
    }

    function handlePortMessage(event) {
        if (!active || !event?.data) {
            return;
        }

        const data = event.data;

        if (
            data.type === "JOSJIS_WALLET_BROKER_UI" &&
            data.version === WALLET_BROKER_PROTOCOL_VERSION &&
            (data.action === "show" || data.action === "hide")
        ) {
            if (data.action === "show") {
                iframe.hidden = false;
                iframe.style.cssText = [
                    "position:fixed",
                    "inset:0",
                    "display:block",
                    "width:100vw",
                    "height:100dvh",
                    "max-width:none",
                    "max-height:none",
                    "border:0",
                    "margin:0",
                    "padding:0",
                    "z-index:2147483647",
                    "background:transparent",
                    "visibility:visible"
                ].join(";");
            } else {
                iframe.hidden = true;
                iframe.removeAttribute("style");
            }

            return;
        }

        if (
            data.type === "JOSJIS_WALLET_BRIDGE_READY" &&
            data.version === WALLET_BRIDGE_PROTOCOL_VERSION &&
            data.nonce === nonce
        ) {
            connected = true;
            clearTimeout(handshakeTimer);
            resolveReady(api);

            if (pendingSnapshot) {
                publishSession(pendingSnapshot);
                pendingSnapshot = null;
            }

            return;
        }

        if (isValidWalletBrokerResponse(data)) {
            if (data.ok) {
                settleRequest(data.requestId, null, data.result);
            } else {
                const error = new Error(data.error.message);
                error.code = data.error.code;
                settleRequest(data.requestId, error);
            }

            return;
        }

        if (!isValidWalletBridgeEvent(data) || data.clientId === clientId) {
            return;
        }

        const previousRevision = seenRevisions.get(data.clientId) || 0;

        if (data.revision <= previousRevision) {
            return;
        }

        seenRevisions.set(data.clientId, data.revision);

        emit(
            Object.freeze({ ...data.snapshot }),
            Object.freeze({
                origin: data.origin,
                timestamp: data.timestamp,
                clientId: data.clientId,
                revision: data.revision
            })
        );
    }

    channel.port1.addEventListener("message", handlePortMessage);
    channel.port1.start();

    function handleFrameLoad() {
        if (!active) {
            return;
        }

        try {
            iframe.contentWindow.postMessage(
                {
                    type: "JOSJIS_WALLET_BRIDGE_CONNECT",
                    version: WALLET_BRIDGE_PROTOCOL_VERSION,
                    nonce,
                    clientId
                },
                BRIDGE_ORIGIN,
                [channel.port2]
            );
        } catch (error) {
            clearTimeout(handshakeTimer);
            rejectReady(error);
        }
    }

    function handleFrameError() {
        clearTimeout(handshakeTimer);
        rejectReady(new Error("Unable to load the JosJis wallet bridge."));
    }

    iframe.addEventListener("load", handleFrameLoad, { once: true });
    iframe.addEventListener("error", handleFrameError, { once: true });

    handshakeTimer = setTimeout(() => {
        rejectReady(new Error("JosJis wallet bridge handshake timed out."));
    }, HANDSHAKE_TIMEOUT_MS);

    document.body.appendChild(iframe);

    function publishSession(snapshot) {
        const normalized = normalizeWalletSessionSnapshot(snapshot);

        if (!active) {
            return false;
        }

        if (!connected) {
            pendingSnapshot = normalized;
            return true;
        }

        revision += 1;

        channel.port1.postMessage({
            type: "JOSJIS_WALLET_BRIDGE_PUBLISH",
            version: WALLET_BRIDGE_PROTOCOL_VERSION,
            nonce,
            clientId,
            revision,
            snapshot: normalized
        });

        return true;
    }

    function request(method, params = {}) {
        if (!active) {
            return Promise.reject(new Error("Wallet bridge has been destroyed."));
        }

        if (!connected) {
            return Promise.reject(new Error("Wallet bridge is not ready."));
        }

        if (pendingRequests.size >= BROKER_MAX_PENDING_REQUESTS) {
            return Promise.reject(new Error("Too many pending wallet broker requests."));
        }

        const requestId = createIdentifier();
        let message;

        try {
            message = createWalletBrokerRequest(requestId, method, params);
        } catch (error) {
            return Promise.reject(error);
        }

        return new Promise((resolve, reject) => {
            const timer = setTimeout(() => {
                settleRequest(
                    requestId,
                    new Error("Wallet broker request timed out.")
                );
            }, BROKER_REQUEST_TIMEOUT_MS);

            pendingRequests.set(requestId, { resolve, reject, timer });

            try {
                channel.port1.postMessage(message);
            } catch (error) {
                settleRequest(requestId, error);
            }
        });
    }

    function subscribe(callback) {
        if (typeof callback !== "function") {
            throw new TypeError("Wallet bridge subscriber must be a function.");
        }

        if (!active) {
            throw new Error("Wallet bridge has been destroyed.");
        }

        listeners.add(callback);
        return () => listeners.delete(callback);
    }

    function destroy() {
        if (!active) {
            return;
        }

        active = false;
        connected = false;
        clearTimeout(handshakeTimer);

        for (const [requestId] of pendingRequests) {
            settleRequest(
                requestId,
                new Error("Wallet bridge has been destroyed.")
            );
        }

        iframe.hidden = true;
        iframe.removeAttribute("style");
        iframe.removeEventListener("load", handleFrameLoad);
        iframe.removeEventListener("error", handleFrameError);
        channel.port1.removeEventListener("message", handlePortMessage);
        channel.port1.close();
        channel.port2.close();
        iframe.remove();
        listeners.clear();
        seenRevisions.clear();
    }

    const api = Object.freeze({
        ready,
        publishSession,
        subscribe,
        request,
        destroy,
        get connected() {
            return connected;
        },
        get allowedOrigins() {
            return WALLET_BRIDGE_ALLOWED_ORIGINS;
        }
    });

    return api;
}
