/**
 * ============================================================
 * Project: josjis-code
 * File: config/validators/app-validator.js
 * Description: Validates application configuration settings.
 *
 * Responsibilities:
 * - Validate application information and environment.
 * - Validate secure application URLs.
 * - Validate the default token and network settings.
 *
 * Dependencies:
 * - ../config-utils.js
 *
 * Public API:
 * - validateApp()
 * ============================================================
 */

import {
    isValidUrl,
    isPositiveInteger,
    isNonEmptyString,
    isPlainObject
} from "../config-utils.js";

const VALID_ENVIRONMENTS = new Set([
    "development",
    "staging",
    "production"
]);

const REQUIRED_STRING_FIELDS = Object.freeze([
    "name",
    "description",
    "tagline"
]);

const REQUIRED_URL_FIELDS = Object.freeze([
    "websiteUrl",
    "appUrl",
    "stakingUrl",
    "liquidityUrl",
    "docsUrl",
    "wealthUrl"
]);

export function validateApp(config) {
    if (!isPlainObject(config)) {
        throw new Error("Invalid application configuration.");
    }

    const app = config.app;

    if (!isPlainObject(app)) {
        throw new Error("Application settings are missing.");
    }

    for (const field of REQUIRED_STRING_FIELDS) {
        if (!isNonEmptyString(app[field])) {
            throw new Error(`Invalid application setting: ${field}.`);
        }
    }

    if (!VALID_ENVIRONMENTS.has(app.environment)) {
        throw new Error("Invalid application environment.");
    }

    if (app.defaultTokenSymbol !== "JJS") {
        throw new Error("Invalid default application token symbol.");
    }

    for (const field of REQUIRED_URL_FIELDS) {
        const value = app[field];

        if (!isValidUrl(value, ["https:"])) {
            throw new Error(`Invalid secure application URL: ${field}.`);
        }

        const url = new URL(value);

        if (url.search || url.hash) {
            throw new Error(
                `Application URL must not contain a query or fragment: ${field}.`
            );
        }
    }

    if (!isPositiveInteger(app.defaultChainId)) {
        throw new Error("Invalid default application chain ID.");
    }

    if (
        !isPlainObject(config.network) ||
        app.defaultChainId !== config.network.chainId
    ) {
        throw new Error(
            "Application and network chain IDs do not match."
        );
    }

    return true;
}

export default validateApp;
