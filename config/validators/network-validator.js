
/**
 * ============================================================
 * Project: josjis-code
 * File: config/validators/network-validator.js
 * Description: Validates blockchain network configuration.
 *
 * Responsibilities:
 * - Validate blockchain network settings.
 * - Verify network chain ID and hexadecimal value.
 * - Validate native currency configuration.
 * - Validate official blockchain explorer endpoints.
 * - Verify application and network chain ID consistency.
 *
 * Dependencies:
 * - ../config-utils.js
 *
 * Public API:
 * - validateNetwork()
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
    isNonNegativeInteger,
    isNonEmptyString,
    isPlainObject
} from "../config-utils.js";

// ------------------------------------------------------------
// Constants
// ------------------------------------------------------------

/**
 * Immutable trust anchor for the production deployment.
 *
 * app-config.json remains the source of operational network settings. This
 * independent policy intentionally pins the supported chain identity,
 * native currency, and explorer origin so remote configuration cannot
 * redirect the application to an untrusted network or explorer.
 *
 * Update this policy only through a reviewed network migration, together
 * with the corresponding central configuration and regression tests.
 */
const POLYGON_TRUST_POLICY = Object.freeze({
    name: "Polygon Mainnet",
    chainId: 137,
    chainHex: "0x89",
    rpcNetwork: "polygon",
    nativeCurrency: Object.freeze({
        name: "POL",
        symbol: "POL",
        decimals: 18
    }),
    explorer: Object.freeze({
        name: "Polygonscan",
        hostname: "polygonscan.com",
        baseUrl: "https://polygonscan.com",
        paths: Object.freeze({
            addressUrl: "/address/",
            tokenUrl: "/token/",
            transactionUrl: "/tx/"
        })
    })
});

// ------------------------------------------------------------
// Public Functions
// ------------------------------------------------------------

/**
 * Validate blockchain network configuration.
 *
 * @param {Object} config
 * @returns {boolean}
 */
export function validateNetwork(config) {
    if (!isPlainObject(config)) {
        throw new Error(
            "Invalid application configuration."
        );
    }

    const network = config.network;

    if (
        !isPlainObject(network) ||
        !isNonEmptyString(network.name) ||
        !isPositiveInteger(network.chainId) ||
        !isNonEmptyString(network.chainHex) ||
        !/^0x[0-9a-f]+$/i.test(network.chainHex) ||
        !isNonEmptyString(network.rpcNetwork)
    ) {
        throw new Error(
            "Invalid blockchain network configuration."
        );
    }

    let hexChainId;

    try {
        hexChainId = BigInt(network.chainHex);
    } catch {
        throw new Error(
            "Invalid network chain ID hexadecimal value."
        );
    }

    if (
        hexChainId <= 0n ||
        hexChainId !== BigInt(network.chainId)
    ) {
        throw new Error(
            "Network chain ID and hexadecimal value do not match."
        );
    }

    if (
        network.name !== POLYGON_TRUST_POLICY.name ||
        network.chainId !== POLYGON_TRUST_POLICY.chainId ||
        network.chainHex.toLowerCase() !== POLYGON_TRUST_POLICY.chainHex ||
        network.rpcNetwork !== POLYGON_TRUST_POLICY.rpcNetwork
    ) {
        throw new Error(
            "Unsupported blockchain network. Polygon Mainnet is required."
        );
    }

    const nativeCurrency = network.nativeCurrency;

    if (
        !isPlainObject(nativeCurrency) ||
        nativeCurrency.name !== POLYGON_TRUST_POLICY.nativeCurrency.name ||
        nativeCurrency.symbol !== POLYGON_TRUST_POLICY.nativeCurrency.symbol ||
        !isNonNegativeInteger(nativeCurrency.decimals) ||
        nativeCurrency.decimals !== POLYGON_TRUST_POLICY.nativeCurrency.decimals
    ) {
        throw new Error(
            "Invalid Polygon native currency configuration."
        );
    }

    const explorer = network.explorer;

    if (
        !isPlainObject(explorer) ||
        explorer.name !== POLYGON_TRUST_POLICY.explorer.name ||
        !isValidUrl(explorer.baseUrl) ||
        !isValidUrl(explorer.addressUrl) ||
        !isValidUrl(explorer.tokenUrl) ||
        !isValidUrl(explorer.transactionUrl)
    ) {
        throw new Error(
            "Invalid blockchain explorer configuration."
        );
    }

    let baseUrl;

    try {
        baseUrl = new URL(explorer.baseUrl);
    } catch {
        throw new Error(
            "Invalid blockchain explorer base URL."
        );
    }

    if (
        baseUrl.protocol !== "https:" ||
        baseUrl.hostname !== POLYGON_TRUST_POLICY.explorer.hostname ||
        baseUrl.port ||
        baseUrl.username ||
        baseUrl.password ||
        baseUrl.pathname !== "/" ||
        baseUrl.search ||
        baseUrl.hash
    ) {
        throw new Error(
            "Polygon Mainnet requires the official Polygonscan explorer."
        );
    }

    for (const [key, expectedPath] of Object.entries(
        POLYGON_TRUST_POLICY.explorer.paths
    )) {
        let explorerUrl;

        try {
            explorerUrl = new URL(explorer[key]);
        } catch {
            throw new Error(
                `Invalid explorer URL: ${key}.`
            );
        }

        if (
            explorerUrl.protocol !== "https:" ||
            explorerUrl.origin !== baseUrl.origin ||
            explorerUrl.hostname !== POLYGON_TRUST_POLICY.explorer.hostname ||
            explorerUrl.port ||
            explorerUrl.username ||
            explorerUrl.password ||
            explorerUrl.pathname !== expectedPath ||
            explorerUrl.search ||
            explorerUrl.hash
        ) {
            throw new Error(
                `Invalid Polygonscan explorer endpoint: ${key}.`
            );
        }
    }

    if (
        !isPlainObject(config.app) ||
        config.app.defaultChainId !== network.chainId
    ) {
        throw new Error(
            "Application and network chain IDs do not match."
        );
    }

    return true;
}

// ------------------------------------------------------------
// Module Exports
// ------------------------------------------------------------

export default validateNetwork;
