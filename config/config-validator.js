
/**
 * ============================================================
 * Project: josjis-code
 * File: config/config-validator.js
 * Description: Coordinates validation of the complete
 * application configuration.
 *
 * Responsibilities:
 * - Validate the configuration object structure.
 * - Validate configuration version compatibility.
 * - Run dedicated configuration validators.
 * - Provide non-throwing configuration validation.
 * - Export configuration schema metadata.
 *
 * Dependencies:
 * - ./config-schema.js
 * - ./config-utils.js
 * - ./validators/schema-validator.js
 * - ./validators/version-validator.js
 * - ./validators/app-validator.js
 * - ./validators/network-validator.js
 * - ./validators/rpc-validator.js
 * - ./validators/contract-validator.js
 * - ./validators/token-validator.js
 * - ./validators/dependency-validator.js
 * - ./validators/staking-validator.js
 * - ./validators/liquidity-validator.js
 * - ./validators/donation-validator.js
 * - ./validators/appkit-validator.js
 * - ./validators/social-validator.js
 *
 * Public API:
 * - validateConfig()
 * - checkConfig()
 * - CONFIG_SCHEMA
 * - CONFIG_SCHEMA_VERSION
 *
 * Architecture:
 * - ES Module
 * - Modular design
 * - Configuration-integrated validation
 * ============================================================
 */

// ------------------------------------------------------------
// Imports
// ------------------------------------------------------------

import {
    CONFIG_SCHEMA,
    CONFIG_SCHEMA_VERSION
} from "./config-schema.js";

import {
    removeDocumentationProperties,
    isPlainObject
} from "./config-utils.js";

import {
    validateSchema
} from "./validators/schema-validator.js";

import {
    resolveLoaderVersion,
    validateVersion
} from "./validators/version-validator.js";

import {
    validateApp
} from "./validators/app-validator.js";

import {
    validateNetwork
} from "./validators/network-validator.js";

import {
    validateRPC
} from "./validators/rpc-validator.js";

import {
    validateContracts
} from "./validators/contract-validator.js";

import {
    validateTokens
} from "./validators/token-validator.js";

import {
    validateDependencies
} from "./validators/dependency-validator.js";

import {
    validateStaking
} from "./validators/staking-validator.js";

import {
    validateLiquidity
} from "./validators/liquidity-validator.js";

import {
    validateDonations
} from "./validators/donation-validator.js";

import {
    validateAppKit
} from "./validators/appkit-validator.js";

import {
    validateSocial
} from "./validators/social-validator.js";

// ------------------------------------------------------------
// Constants
// ------------------------------------------------------------

const CONFIG_VALIDATORS = Object.freeze([
    validateApp,
    validateNetwork,
    validateRPC,
    validateContracts,
    validateTokens,
    validateDependencies,
    validateStaking,
    validateLiquidity,
    validateDonations,
    validateAppKit,
    validateSocial
]);

// ------------------------------------------------------------
// Private Functions
// ------------------------------------------------------------

/**
 * Convert an unknown validation error into a safe message.
 *
 * @param {*} error
 * @returns {string}
 */
function getValidationErrorMessage(error) {
    if (
        error instanceof Error &&
        typeof error.message === "string" &&
        error.message.trim().length > 0
    ) {
        return error.message;
    }

    return "Unknown configuration validation error.";
}

// ------------------------------------------------------------
// Public Functions
// ------------------------------------------------------------

/**
 * Validate the complete application configuration.
 *
 * @param {Object} rawConfig
 * @param {Object} rawVersion
 * @param {Object} options
 * @returns {boolean}
 */
export function validateConfig(
    rawConfig,
    rawVersion,
    options = {}
) {
    if (!isPlainObject(rawConfig)) {
        throw new Error(
            "Invalid application configuration."
        );
    }

    if (!isPlainObject(rawVersion)) {
        throw new Error(
            "Invalid configuration version metadata."
        );
    }

    if (!isPlainObject(options)) {
        throw new Error(
            "Invalid configuration validation options."
        );
    }

    const loaderVersion = resolveLoaderVersion(options);

    const config = removeDocumentationProperties(
        rawConfig
    );

    const version = removeDocumentationProperties(
        rawVersion
    );

    if (
        !isPlainObject(config) ||
        !isPlainObject(version)
    ) {
        throw new Error(
            "Unable to normalize configuration data."
        );
    }

    if (
        config.schemaVersion !== CONFIG_SCHEMA_VERSION
    ) {
        throw new Error(
            "Unsupported configuration schema version."
        );
    }

    if (
        validateSchema(
            config,
            CONFIG_SCHEMA
        ) !== true
    ) {
        throw new Error(
            "Configuration schema validation did not complete successfully."
        );
    }

    if (
        validateVersion(
            config,
            version,
            loaderVersion
        ) !== true
    ) {
        throw new Error(
            "Configuration version validation did not complete successfully."
        );
    }

    for (const validator of CONFIG_VALIDATORS) {
        if (validator(config) !== true) {
            throw new Error(
                `Configuration validator did not complete successfully: ${validator.name || "unknown"}.`
            );
        }
    }

    return true;
}

/**
 * Validate configuration without throwing an error.
 *
 * @param {Object} config
 * @param {Object} version
 * @param {Object} options
 * @returns {{ valid: boolean, error: string | null }}
 */
export function checkConfig(
    config,
    version,
    options = {}
) {
    try {
        validateConfig(
            config,
            version,
            options
        );

        return {
            valid: true,
            error: null
        };
    } catch (error) {
        return {
            valid: false,
            error: getValidationErrorMessage(error)
        };
    }
}

// ------------------------------------------------------------
// Module Exports
// ------------------------------------------------------------

export {
    CONFIG_SCHEMA,
    CONFIG_SCHEMA_VERSION
};

export default validateConfig;
