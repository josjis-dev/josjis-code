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
    getWalletOperations,
    sendResponse,
    showUi = () => {},
    hideUi = () => {},
    now = Date.now,
    windowMs = DEFAULT_WINDOW_MS,
    maxRequests = DEFAULT_MAX_REQUESTS
} = {}) {
    if (
        typeof getWalletModule !== "function" ||
        typeof getWalletOperations !== "function" ||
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
            if (request.method === "switchChain" || request.method === "sendTransaction") {
                const operations = await getWalletOperations();
                const result = request.method === "switchChain"
                    ? await operations.switchWalletChain(request.params.chainId)
                    : await operations.sendWalletTransaction(request.params.transaction);

                sendResponse(client, request.requestId, true, result);
                return;
            }

            const wallet = await getWalletModule();

            if (shouldShowUi) {
                showUi(client);
                await wallet.openConnectModal();
            } else if (request.method === "disconnect") {
                await wallet.disconnectWallet();
            }

            sendResponse(
                client,
                request.requestId,
                true,
                createSessionResult(wallet.getSessionSnapshot())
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
