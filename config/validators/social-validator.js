/**
 * ============================================================
 * Project: josjis-code
 * File: config/validators/social-validator.js
 * Description: Validates social media links.
 *
 * Responsibilities:
 * - Validate social configuration structure.
 * - Validate social media URLs.
 * - Allow optional social configuration.
 * - Allow an empty social configuration object.
 *
 * Dependencies:
 * - ../config-utils.js
 *
 * Public API:
 * - validateSocial()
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
    isPlainObject
} from "../config-utils.js";

// ------------------------------------------------------------
// Constants
// ------------------------------------------------------------

// No constants required.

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
 * Validate social media links.
 *
 * An empty social object is allowed.
 *
 * @param {Object} config
 * @returns {boolean}
 */
export function validateSocial(config) {
    if (config?.social === undefined) {
        return true;
    }

    if (!isPlainObject(config.social)) {
        throw new Error(
            "Invalid social configuration."
        );
    }

    for (const [key, url] of Object.entries(config.social)) {
        if (!isValidUrl(url)) {
            throw new Error(
                `Invalid social link: ${key}.`
            );
        }
    }

    return true;
}

// ------------------------------------------------------------
// Module Exports
// ------------------------------------------------------------

export default validateSocial;
