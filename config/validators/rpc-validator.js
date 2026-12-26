/**
 * ============================================================
 * Project: josjis-code
 * File: config/validators/rpc-validator.js
 * Description: Validates RPC configuration and endpoints.
 *
 * Responsibilities:
 * - Validate RPC settings and endpoint URLs.
 * - Prevent duplicate endpoint names, URLs, and priorities.
 * - Ensure at least one RPC endpoint is enabled.
 * - Enforce RPC configuration limits.
 *
 * Dependencies:
 * - ../config-utils.js
 *
 * Public API:
 * - validateRPC()
 * ============================================================
 */

import {
    isValidUrl,
    isPositiveInteger,
    isNonNegativeInteger,
    isNonEmptyString,
    isPlainObject
} from "../config-utils.js";

const RPC_LIMITS = Object.freeze({
    retryAttempts: 5,
    timeout: 120000,
    retryDelay: 300000,
    healthCheckInterval: 3600000,
    failureThreshold: 100,
    cooldownPeriod: 3600000,
    endpoints: 10
});

const NON_NEGATIVE_SETTINGS = Object.freeze([
    "retryAttempts",
    "retryDelay"
]);

const POSITIVE_SETTINGS = Object.freeze([
    "healthCheckInterval",
    "failureThreshold",
    "cooldownPeriod"
]);

export function validateRPC(config) {
    const rpc = config?.rpc;

    if (
        !isPlainObject(rpc) ||
        !Array.isArray(rpc.endpoints) ||
        rpc.endpoints.length === 0 ||
        rpc.endpoints.length > RPC_LIMITS.endpoints ||
        !isPositiveInteger(rpc.timeout) ||
        rpc.timeout > RPC_LIMITS.timeout
    ) {
        throw new Error("Invalid RPC configuration.");
    }

    const names = new Set();
    const urls = new Set();
    const priorities = new Set();
    let enabledCount = 0;
    let enabledIndex = 0;

    for (const endpoint of rpc.endpoints) {
        if (
            !isPlainObject(endpoint) ||
            !isNonEmptyString(endpoint.name) ||
            endpoint.name.length > 64 ||
            !isValidUrl(endpoint.url, ["https:"]) ||
            typeof endpoint.enabled !== "boolean"
        ) {
            throw new Error("Invalid RPC endpoint.");
        }

        const normalizedName = endpoint.name.trim().toLowerCase();

        if (!normalizedName || names.has(normalizedName)) {
            throw new Error("Duplicate or invalid RPC endpoint name.");
        }

        names.add(normalizedName);

        const parsedUrl = new URL(endpoint.url);

        if (parsedUrl.hash) {
            throw new Error(
                "RPC endpoint URLs must not contain fragments."
            );
        }

        const normalizedUrl = parsedUrl.href;

        if (urls.has(normalizedUrl)) {
            throw new Error("Duplicate RPC endpoint URL.");
        }

        urls.add(normalizedUrl);

        if (
            endpoint.priority !== undefined &&
            !isPositiveInteger(endpoint.priority)
        ) {
            throw new Error("Invalid RPC endpoint priority.");
        }

        if (endpoint.enabled) {
            enabledCount++;

            const effectivePriority = endpoint.priority ?? enabledIndex + 1;

            if (priorities.has(effectivePriority)) {
                throw new Error("Duplicate effective RPC endpoint priority.");
            }

            priorities.add(effectivePriority);
            enabledIndex++;
        }
    }

    if (enabledCount === 0) {
        throw new Error("No enabled RPC endpoint is available.");
    }

    for (const key of NON_NEGATIVE_SETTINGS) {
        const value = rpc[key];

        if (value === undefined) {
            continue;
        }

        if (!isNonNegativeInteger(value)) {
            throw new Error(`Invalid RPC setting: ${key}.`);
        }

        if (value > RPC_LIMITS[key]) {
            throw new Error(
                `RPC setting exceeds the allowed limit: ${key}.`
            );
        }
    }

    for (const key of POSITIVE_SETTINGS) {
        const value = rpc[key];

        if (value === undefined) {
            continue;
        }

        if (!isPositiveInteger(value)) {
            throw new Error(`Invalid RPC setting: ${key}.`);
        }

        if (value > RPC_LIMITS[key]) {
            throw new Error(
                `RPC setting exceeds the allowed limit: ${key}.`
            );
        }
    }

    return true;
}

export default validateRPC;
