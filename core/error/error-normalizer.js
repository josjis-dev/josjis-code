/**
 * ============================================================
 * Project: josjis-code
 * File: core/error/error-normalizer.js
 * Description: Shared Core error normalizer module.
 *
 * Responsibilities:
 * - Provide focused reusable Core functionality.
 * - Validate inputs and handle operational failures.
 *
 * Dependencies:
 * - See the explicit imports below.
 *
 * Public API:
 * - See the named exports in this module.
 *
 * Architecture:
 * - ES Module
 * - Shared infrastructure
 * ============================================================
 */


import {
    ERROR_MESSAGES,
    ERROR_TYPES
} from "./error-constants.js";

import {
    classifyError,
    getErrorCode,
    getOriginalMessage
} from "./error-classifier.js";

export function normalizeError(error) {
    const type = classifyError(error);

    return {
        type,
        message: ERROR_MESSAGES[type] || ERROR_MESSAGES[ERROR_TYPES.UNKNOWN],
        originalMessage: getOriginalMessage(error),
        code: getErrorCode(error),
        timestamp: Date.now()
    };
}

export function getFriendlyMessage(error) {
    return normalizeError(error).message;
}
