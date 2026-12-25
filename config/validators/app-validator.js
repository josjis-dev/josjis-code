
/**
 * ============================================================
 * Project: josjis-code
 * File: config/validators/app-validator.js
 * Description: Validates application configuration settings.
 *
 * Responsibilities:
 * - Validate application configuration structure.
 * - Validate required application information.
 * - Validate application environment and token settings.
 * - Validate website URL and default chain ID.
 *
 * Dependencies:
 * - ../config-utils.js
 *
 * Public API:
 * - validateApp()
 *
 * Architecture:
 * - ES Module
 * - Modular design
 * - Configuration validation module
 * ============================================================
 */

// ------------------------------------------------------------
// Imports
// ------------------------------------------------------------

import {
    isValidUrl,
    isPositiveInteger,
    isNonEmptyString,
    isPlainObject
} from "../config-utils.js";

// ------------------------------------------------------------
// Constants
// ------------------------------------------------------------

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

// ------------------------------------------------------------
// Private State
// ------------------------------------------------------------

// No private state required.

// ------------------------------------------------------------
// Private Functions
// ------------------------------------------------------------

// No private functions required.

// ------------------------------------------------------------
// Public Functions
// ------------------------------------------------------------

/**
 * Validate application information.
 *
 * @param {Object} config
 * @returns {boolean}
 */
export function validateApp(config) {
    if (!isPlainObject(config)) {
        throw new Error(
            "Invalid application configuration."
        );
    }

    const app = config.app;

    if (!isPlainObject(app)) {
        throw new Error(
            "Application settings are missing."
        );
    }

    for (const field of REQUIRED_STRING_FIELDS) {
        if (!isNonEmptyString(app[field])) {
            throw new Error(
                `Invalid application setting: ${field}.`
            );
        }
    }

    if (!VALID_ENVIRONMENTS.has(app.environment)) {
        throw new Error(
            "Invalid application environment."
        );
    }

    if (app.defaultTokenSymbol !== "JJS") {
        throw new Error(
            "Invalid default application token symbol."
        );
    }

    if (!isValidUrl(app.websiteUrl, ["https:"])) {
        throw new Error(
            "Invalid application website URL."
        );
    }

    if (!isPositiveInteger(app.defaultChainId)) {
        throw new Error(
            "Invalid default application chain ID."
        );
    }

    return true;
}

// ------------------------------------------------------------
// Module Exports
// ------------------------------------------------------------

export default validateApp;
