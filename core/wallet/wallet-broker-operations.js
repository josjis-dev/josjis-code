import { NETWORK } from "../contract-registry.js";

const CONFIGURED_CHAIN_ID = Number(NETWORK?.CHAIN_ID);

function validateChainId(chainId) {
    if (!Number.isSafeInteger(chainId) || chainId <= 0) {
        throw new TypeError("A valid chain ID is required.");
    }

    if (chainId !== CONFIGURED_CHAIN_ID) {
        throw new Error("The requested chain is not enabled in central configuration.");
    }

    return chainId;
}

function validateTransaction(transaction, activeChainId) {
    if (!transaction || typeof transaction !== "object" || Array.isArray(transaction)) {
        throw new TypeError("A valid transaction is required.");
    }

    const allowed = new Set([
        "to", "data", "value", "gas", "gasLimit", "gasPrice",
        "maxFeePerGas", "maxPriorityFeePerGas", "chainId"
    ]);

    if (Object.keys(transaction).some(key => !allowed.has(key))) {
        throw new TypeError("Transaction contains unsupported fields.");
    }

    if (!/^0x[a-fA-F0-9]{40}$/.test(transaction.to || "")) {
        throw new TypeError("A valid transaction destination is required.");
    }

    if (transaction.chainId !== undefined && transaction.chainId !== activeChainId) {
        throw new Error("Transaction chain does not match the active wallet network.");
    }

    if (transaction.data !== undefined &&
        (typeof transaction.data !== "string" || !/^0x(?:[a-fA-F0-9]{2})*$/.test(transaction.data))) {
        throw new TypeError("Transaction data must be valid hexadecimal bytes.");
    }

    for (const key of ["value", "gas", "gasLimit", "gasPrice", "maxFeePerGas", "maxPriorityFeePerGas"]) {
        if (transaction[key] !== undefined &&
            (typeof transaction[key] !== "string" || !/^0x(?:0|[1-9a-fA-F][a-fA-F0-9]*)$/.test(transaction[key]))) {
            throw new TypeError(`Transaction ${key} must be a hexadecimal quantity.`);
        }
    }

    return { ...transaction };
}

async function getActiveProvider() {
    const { findWalletProvider } = await import("../transaction/provider-manager.js");
    return findWalletProvider();
}

export async function switchWalletChain(chainId) {
    validateChainId(chainId);
    const wallet = await import("../wallet-manager.js");

    if (!wallet.getAddress()) {
        throw new Error("Connect a wallet before switching networks.");
    }

    const provider = await getActiveProvider();
    await provider.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: `0x${chainId.toString(16)}` }]
    });

    const activeChainId = Number(wallet.getChainId());
    if (activeChainId !== chainId) {
        throw new Error("The wallet network did not update to the requested chain.");
    }

    return { chainId: activeChainId, switched: true };
}

export async function sendWalletTransaction(transaction) {
    const wallet = await import("../wallet-manager.js");
    const address = wallet.getAddress();
    const chainId = Number(wallet.getChainId());

    if (!address) {
        throw new Error("Connect a wallet before sending a transaction.");
    }

    if (chainId !== CONFIGURED_CHAIN_ID) {
        throw new Error("Switch to the configured network before sending a transaction.");
    }

    const validated = validateTransaction(transaction, chainId);
    const provider = await getActiveProvider();
    const accounts = await provider.request({ method: "eth_accounts" });

    if (!Array.isArray(accounts) || typeof accounts[0] !== "string" ||
        accounts[0].toLowerCase() !== address.toLowerCase()) {
        throw new Error("The active wallet account changed. Please retry the transaction.");
    }

    const rpcTransaction = { ...validated, from: address };
    delete rpcTransaction.chainId;
    delete rpcTransaction.gasLimit;
    if (validated.gasLimit !== undefined && validated.gas === undefined) {
        rpcTransaction.gas = validated.gasLimit;
    }

    const hash = await provider.request({
        method: "eth_sendTransaction",
        params: [rpcTransaction]
    });

    if (typeof hash !== "string" || !/^0x[a-fA-F0-9]{64}$/.test(hash)) {
        throw new Error("The wallet returned an invalid transaction hash.");
    }

    return { hash, chainId, from: address };
}
