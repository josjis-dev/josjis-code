export const WALLET_BROKER_PROTOCOL_VERSION = 1;

export const WALLET_BROKER_METHODS = Object.freeze([
    "connect",
    "disconnect",
    "getSession",
    "switchChain",
    "sendTransaction"
]);

const REQUEST_ID_PATTERN = /^[a-f0-9-]{36}$/i;
const ADDRESS_PATTERN = /^0x[a-fA-F0-9]{40}$/;
const HEX_DATA_PATTERN = /^0x(?:[a-fA-F0-9]{2})*$/;
const HEX_QUANTITY_PATTERN = /^0x(?:0|[1-9a-fA-F][a-fA-F0-9]*)$/;
const MAX_TRANSACTION_DATA_LENGTH = 32770;
const TRANSACTION_FIELDS = new Set([
    "to",
    "data",
    "value",
    "gas",
    "gasLimit",
    "gasPrice",
    "maxFeePerGas",
    "maxPriorityFeePerGas",
    "chainId"
]);

function isPlainObject(value) {
    if (!value || typeof value !== "object" || Array.isArray(value)) {
        return false;
    }

    const prototype = Object.getPrototypeOf(value);

    return prototype === Object.prototype || prototype === null;
}

function isHexQuantity(value) {
    return typeof value === "string" && HEX_QUANTITY_PATTERN.test(value);
}

export function isValidWalletBrokerTransaction(transaction) {
    if (!isPlainObject(transaction)) {
        return false;
    }

    const entries = Object.entries(transaction);

    if (
        entries.length === 0 ||
        entries.some(([key]) => !TRANSACTION_FIELDS.has(key)) ||
        !ADDRESS_PATTERN.test(transaction.to || "")
    ) {
        return false;
    }

    if (
        transaction.data !== undefined &&
        (
            typeof transaction.data !== "string" ||
            transaction.data.length > MAX_TRANSACTION_DATA_LENGTH ||
            !HEX_DATA_PATTERN.test(transaction.data)
        )
    ) {
        return false;
    }

    for (const key of [
        "value",
        "gas",
        "gasLimit",
        "gasPrice",
        "maxFeePerGas",
        "maxPriorityFeePerGas"
    ]) {
        if (
            transaction[key] !== undefined &&
            !isHexQuantity(transaction[key])
        ) {
            return false;
        }
    }

    if (
        transaction.chainId !== undefined &&
        (!Number.isSafeInteger(transaction.chainId) || transaction.chainId <= 0)
    ) {
        return false;
    }

    return true;
}

function isValidRequestParams(method, params) {
    if (!isPlainObject(params)) {
        return false;
    }

    const keys = Object.keys(params);

    switch (method) {
        case "connect":
        case "disconnect":
        case "getSession":
            return keys.length === 0;

        case "switchChain":
            return (
                keys.length === 1 &&
                Number.isSafeInteger(params.chainId) &&
                params.chainId > 0
            );

        case "sendTransaction":
            return (
                keys.length === 1 &&
                isValidWalletBrokerTransaction(params.transaction)
            );

        default:
            return false;
    }
}

export function isValidWalletBrokerRequest(message) {
    return Boolean(
        isPlainObject(message) &&
        message.type === "JOSJIS_WALLET_BROKER_REQUEST" &&
        message.version === WALLET_BROKER_PROTOCOL_VERSION &&
        typeof message.requestId === "string" &&
        REQUEST_ID_PATTERN.test(message.requestId) &&
        WALLET_BROKER_METHODS.includes(message.method) &&
        isValidRequestParams(message.method, message.params)
    );
}

export function createWalletBrokerRequest(requestId, method, params = {}) {
    const request = {
        type: "JOSJIS_WALLET_BROKER_REQUEST",
        version: WALLET_BROKER_PROTOCOL_VERSION,
        requestId,
        method,
        params
    };

    if (!isValidWalletBrokerRequest(request)) {
        throw new TypeError("Invalid wallet broker request.");
    }

    return Object.freeze(request);
}

export function isValidWalletBrokerResponse(message) {
    return Boolean(
        isPlainObject(message) &&
        message.type === "JOSJIS_WALLET_BROKER_RESPONSE" &&
        message.version === WALLET_BROKER_PROTOCOL_VERSION &&
        typeof message.requestId === "string" &&
        REQUEST_ID_PATTERN.test(message.requestId) &&
        typeof message.ok === "boolean" &&
        (
            message.ok
                ? Object.hasOwn(message, "result") && !Object.hasOwn(message, "error")
                : isPlainObject(message.error) &&
                  typeof message.error.code === "string" &&
                  typeof message.error.message === "string" &&
                  !Object.hasOwn(message, "result")
        )
    );
}
