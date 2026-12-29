const DEFAULT_WINDOW_MS = 60000;
const DEFAULT_MAX_REQUESTS = 30;
const SUPPORTED_METHODS = new Set(["connect", "disconnect", "getSession", "switchChain", "sendTransaction"]);

function createSessionResult(snapshot) {
    return {
        connected: snapshot.connected,
        address: snapshot.address,
        chainId: snapshot.chainId,
        correctNetwork: snapshot.correctNetwork,
        ready: snapshot.ready
    };
}

export function createWalletBrokerRequestHandler({
    getWalletModule,
    sendResponse,
    showUi = () => {},
    hideUi = () => {},
    now = Date.now,
    windowMs = DEFAULT_WINDOW_MS,
    maxRequests = DEFAULT_MAX_REQUESTS
} = {}) {
    if (
        typeof getWalletModule !== "function" ||
        typeof sendResponse !== "function" ||
        typeof showUi !== "function" ||
        typeof hideUi !== "function" ||
        typeof now !== "function"
    ) {
        throw new TypeError("Wallet broker handler dependencies are invalid.");
    }

    if (
        !Number.isSafeInteger(windowMs) ||
        windowMs <= 0 ||
        !Number.isSafeInteger(maxRequests) ||
        maxRequests <= 0
    ) {
        throw new TypeError("Wallet broker rate limit configuration is invalid.");
    }

    return async function handleWalletBrokerRequest(client, request) {
        const timestamp = now();

        if (timestamp - client.rateWindowStartedAt >= windowMs) {
            client.rateWindowStartedAt = timestamp;
            client.requestCount = 0;
        }

        client.requestCount += 1;

        if (client.requestCount > maxRequests) {
            sendResponse(client, request.requestId, false, {
                code: "RATE_LIMITED",
                message: "Wallet broker request limit exceeded."
            });
            return;
        }

        if (!SUPPORTED_METHODS.has(request.method)) {
            sendResponse(client, request.requestId, false, {
                code: "NOT_IMPLEMENTED",
                message: "This wallet broker operation is not available yet."
            });
            return;
        }

        const shouldShowUi = request.method === "connect";

        try {
            const wallet = await getWalletModule();

            if (shouldShowUi) {
                showUi(client);
                await wallet.openConnectModal();
            } else if (request.method === "disconnect") {
                await wallet.disconnectWallet();
            } else if (request.method === "switchChain") {
                const result = await wallet.switchChain(request.params.chainId);
                sendResponse(client, request.requestId, true, result);
                return;
            } else if (request.method === "sendTransaction") {
                const result = await wallet.sendTransaction(request.params.transaction);
                sendResponse(client, request.requestId, true, result);
                return;
            }

            const snapshot = wallet.getSessionSnapshot();

            sendResponse(
                client,
                request.requestId,
                true,
                createSessionResult(snapshot)
            );
        } catch {
            sendResponse(client, request.requestId, false, {
                code: "WALLET_OPERATION_FAILED",
                message: "The central wallet operation could not be completed."
            });
        } finally {
            if (shouldShowUi) {
                hideUi(client);
            }
        }
    };
}
