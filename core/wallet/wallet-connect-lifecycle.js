const DEFAULT_CONNECT_TIMEOUT_MS = 120000;

function createUnsubscribe(subscription) {
    if (typeof subscription === "function") {
        return subscription;
    }

    if (subscription && typeof subscription.unsubscribe === "function") {
        return () => subscription.unsubscribe();
    }

    return () => {};
}

export function waitForWalletConnectCompletion(
    wallet,
    { timeoutMs = DEFAULT_CONNECT_TIMEOUT_MS } = {}
) {
    if (
        !wallet ||
        typeof wallet.openConnectModal !== "function" ||
        typeof wallet.getState !== "function" ||
        typeof wallet.getAddress !== "function" ||
        typeof wallet.subscribeState !== "function" ||
        typeof wallet.subscribeAccount !== "function"
    ) {
        return Promise.reject(
            new TypeError("Wallet connect lifecycle dependencies are unavailable.")
        );
    }

    if (!Number.isSafeInteger(timeoutMs) || timeoutMs <= 0) {
        return Promise.reject(
            new TypeError("Wallet connect timeout must be a positive integer.")
        );
    }

    return new Promise((resolve, reject) => {
        const cleanups = [];
        let settled = false;
        let modalWasOpened = false;
        let timeout = null;

        function cleanup() {
            if (timeout !== null) {
                clearTimeout(timeout);
                timeout = null;
            }

            for (const unsubscribe of cleanups.splice(0).reverse()) {
                try {
                    unsubscribe();
                } catch {
                    // Subscription cleanup must not change the operation result.
                }
            }
        }

        function finish(error) {
            if (settled) {
                return;
            }

            settled = true;
            cleanup();

            if (error) {
                reject(error);
            } else {
                resolve();
            }
        }

        function readModalState() {
            let state;

            try {
                state = wallet.getState();
            } catch (error) {
                finish(error);
                return;
            }

            if (state?.open === true) {
                modalWasOpened = true;
                return;
            }

            if (state?.open === false && modalWasOpened) {
                finish();
            }
        }

        try {
            cleanups.push(
                createUnsubscribe(wallet.subscribeState(readModalState))
            );

            cleanups.push(
                createUnsubscribe(wallet.subscribeAccount(() => {
                    try {
                        if (wallet.getAddress()) {
                            finish();
                        }
                    } catch (error) {
                        finish(error);
                    }
                }))
            );
        } catch (error) {
            finish(error);
            return;
        }

        timeout = setTimeout(() => {
            finish(new Error("Wallet connection was not completed before timeout."));
        }, timeoutMs);

        try {
            const opening = wallet.openConnectModal();

            readModalState();

            if (wallet.getAddress()) {
                finish();
                return;
            }

            if (opening && typeof opening.then === "function") {
                opening.catch(finish);
            }
        } catch (error) {
            finish(error);
        }
    });
}
