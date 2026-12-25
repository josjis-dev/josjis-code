
/**
 * ============================================================
 * Project: josjis-code
 * File: config/validators/appkit-validator.js
 * Description: Validates Reown AppKit configuration.
 *
 * Responsibilities:
 * - Validate AppKit project ID.
 * - Verify AppKit network consistency.
 * - Validate AppKit feature settings.
 * - Validate application metadata.
 * - Validate metadata URLs and icon URLs.
 * - Verify metadata URL against website configuration.
 *
 * Dependencies:
 * - ../config-utils.js
 *
 * Public API:
 * - validateAppKit()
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
    isNonEmptyString,
    isPlainObject
} from "../config-utils.js";

// ------------------------------------------------------------
// Constants
// ------------------------------------------------------------

const PROJECT_ID_PATTERN = /^[a-fA-F0-9]{32}$/;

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
 * Validate Reown AppKit configuration.
 *
 * @param {Object} config
 * @returns {boolean}
 */
export function validateAppKit(config) {
    if (!isPlainObject(config)) {
        throw new Error(
            "Invalid application configuration."
        );
    }

    const appKit = config.appKit;

    if (!isPlainObject(appKit)) {
        throw new Error(
            "AppKit configuration is missing."
        );
    }

    if (
        !isNonEmptyString(appKit.projectId) ||
        !PROJECT_ID_PATTERN.test(appKit.projectId)
    ) {
        throw new Error(
            "Invalid AppKit project ID."
        );
    }

    if (
        !isNonEmptyString(appKit.network) ||
        appKit.network !== config.network?.rpcNetwork
    ) {
        throw new Error(
            "AppKit network does not match the configured network."
        );
    }

    if (
        typeof appKit.enableReconnect !== "boolean" ||
        typeof appKit.enableAnalytics !== "boolean"
    ) {
        throw new Error(
            "Invalid AppKit feature configuration."
        );
    }

    const metadata = appKit.metadata;

    if (
        !isPlainObject(metadata) ||
        !isNonEmptyString(metadata.name) ||
        !isNonEmptyString(metadata.description)
    ) {
        throw new Error(
            "Invalid AppKit metadata."
        );
    }

    if (!isValidUrl(metadata.url, ["https:"])) {
        throw new Error(
            "Invalid AppKit metadata URL."
        );
    }

    if (
        !Array.isArray(metadata.icons) ||
        metadata.icons.length === 0
    ) {
        throw new Error(
            "Invalid AppKit metadata icons."
        );
    }

    for (const iconUrl of metadata.icons) {
        if (!isValidUrl(iconUrl, ["https:"])) {
            throw new Error(
                "Invalid AppKit metadata icon URL."
            );
        }
    }

    const metadataUrl = metadata.url.replace(/\/+$/, "");
    const websiteUrl = config.app?.websiteUrl?.replace(/\/+$/, "");

    if (
        !websiteUrl ||
        metadataUrl !== websiteUrl
    ) {
        throw new Error(
            "AppKit metadata URL does not match website URL."
        );
    }

    return true;
}

// ------------------------------------------------------------
// Module Exports
// ------------------------------------------------------------

export default validateAppKit;
