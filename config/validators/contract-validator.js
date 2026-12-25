
/**
 * ============================================================
 * Project: josjis-code
 * File: config/validators/contract-validator.js
 * Description: Validates smart contract configuration.
 *
 * Responsibilities:
 * - Validate contract configuration structure.
 * - Validate required contract addresses.
 * - Validate optional contract addresses.
 *
 * Dependencies:
 * - ../config-utils.js
 *
 * Public API:
 * - validateContracts()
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
    isValidAddress,
    isPlainObject
} from "../config-utils.js";

// ------------------------------------------------------------
// Constants
// ------------------------------------------------------------

const REQUIRED_CONTRACTS = Object.freeze([
    "JJS_TOKEN",
    "JJS_STAKING"
]);

const OPTIONAL_CONTRACTS = Object.freeze([
    "JJS_LOCKER",
    "JJS_LIQUIDITY"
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
 * Validate smart contract configuration.
 *
 * @param {Object} config
 * @returns {boolean}
 */
export function validateContracts(config) {
    const contracts = config?.contracts;

    if (!isPlainObject(contracts)) {
        throw new Error(
            "Contract configuration is missing or invalid."
        );
    }

    for (const key of REQUIRED_CONTRACTS) {
        const address = contracts[key];

        if (!isValidAddress(address)) {
            throw new Error(
                `Invalid required contract address: ${key}.`
            );
        }
    }

    for (const key of OPTIONAL_CONTRACTS) {
        const address = contracts[key];

        if (
            address !== null &&
            address !== undefined &&
            !isValidAddress(address)
        ) {
            throw new Error(
                `Invalid optional contract address: ${key}.`
            );
        }
    }

    return true;
}

// ------------------------------------------------------------
// Module Exports
// ------------------------------------------------------------

export default validateContracts;
