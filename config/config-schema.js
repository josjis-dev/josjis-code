
/**
 * ============================================================
 * Project: josjis-code
 * File: config/config-schema.js
 * Description: Defines the JSON schema for centralized application configuration.
 *
 * Responsibilities:
 * - Define configuration structure and required properties.
 * - Validate configuration data types and formats.
 * - Define reusable schema components.
 * - Prevent unsupported configuration properties.
 *
 * Dependencies:
 * - ./config-utils.js
 *
 * Public API:
 * - CONFIG_SCHEMA_VERSION
 * - CONFIG_SCHEMA
 * - default CONFIG_SCHEMA
 *
 * Architecture:
 * - ES Module
 * - Modular schema definitions
 * - Central configuration validation
 * ============================================================
 */

// ------------------------------------------------------------
// Imports
// ------------------------------------------------------------

import { deepFreeze } from "./config-utils.js";

// ------------------------------------------------------------
// Constants
// ------------------------------------------------------------

export const CONFIG_SCHEMA_VERSION = 1;

const VERSION_PATTERN =
    "^(0|[1-9]\\d*)\\.(0|[1-9]\\d*)\\.(0|[1-9]\\d*)$";

// ------------------------------------------------------------
// Private Functions
// ------------------------------------------------------------

function objectSchema(required, properties) {
    return {
        type: "object",
        required,
        properties,
        additionalProperties: false
    };
}

function stringSchema(options = {}) {
    return {
        type: "string",
        minLength: 1,
        ...options
    };
}

function positiveIntegerSchema(options = {}) {
    return {
        type: "integer",
        minimum: 1,
        ...options
    };
}

function urlSchema() {
    return {
        type: "string",
        format: "uri",
        minLength: 1
    };
}

function contractAddressSchema() {
    return {
        $ref: "#/$defs/contractAddress"
    };
}

function nullableContractAddressSchema() {
    return {
        anyOf: [
            contractAddressSchema(),
            { type: "null" }
        ]
    };
}

// ------------------------------------------------------------
// Constants
// ------------------------------------------------------------

export const CONFIG_SCHEMA = deepFreeze({
    $schema: "https://json-schema.org/draft/2020-12/schema",
    $id: "https://josjis.dev/config/config-schema.json",
    title: "JosJis Application Configuration",
    description: "Schema for the centralized JosJis Web3 ecosystem configuration.",
    type: "object",

    required: [
        "schemaVersion",
        "configVersion",
        "updatedAt",
        "app",
        "network",
        "rpc",
        "dependencies",
        "appKit",
        "contracts",
        "tokens"
    ],

    properties: {
        schemaVersion: {
            type: "integer",
            const: CONFIG_SCHEMA_VERSION
        },

        configVersion: {
            type: "string",
            pattern: VERSION_PATTERN
        },

        updatedAt: {
            type: "string",
            format: "date"
        },

        app: objectSchema(
            [
                "name",
                "description",
                "environment",
                "tagline",
                "websiteUrl",
                "appUrl",
                "stakingUrl",
                "liquidityUrl",
                "docsUrl",
                "wealthUrl",
                "defaultChainId",
                "defaultTokenSymbol"
            ],
            {
                name: stringSchema(),
                description: stringSchema(),
                environment: {
                    type: "string",
                    enum: ["development", "staging", "production"]
                },
                tagline: stringSchema(),

                websiteUrl: urlSchema(),
                appUrl: urlSchema(),
                stakingUrl: urlSchema(),
                liquidityUrl: urlSchema(),
                docsUrl: urlSchema(),
                wealthUrl: urlSchema(),

                defaultChainId: positiveIntegerSchema(),
                defaultTokenSymbol: {
                    type: "string",
                    const: "JJS"
                }
            }
        ),

        network: objectSchema(
            [
                "name",
                "chainId",
                "chainHex",
                "rpcNetwork",
                "nativeCurrency",
                "explorer"
            ],
            {
                name: stringSchema(),
                chainId: positiveIntegerSchema(),

                chainHex: {
                    type: "string",
                    pattern: "^0x[0-9a-fA-F]+$"
                },

                rpcNetwork: stringSchema(),

                nativeCurrency: objectSchema(
                    ["name", "symbol", "decimals"],
                    {
                        name: stringSchema(),
                        symbol: stringSchema(),
                        decimals: {
                            type: "integer",
                            minimum: 0,
                            maximum: 255
                        }
                    }
                ),

                explorer: objectSchema(
                    [
                        "name",
                        "baseUrl",
                        "addressUrl",
                        "tokenUrl",
                        "transactionUrl"
                    ],
                    {
                        name: stringSchema(),
                        baseUrl: urlSchema(),
                        addressUrl: urlSchema(),
                        tokenUrl: urlSchema(),
                        transactionUrl: urlSchema()
                    }
                )
            }
        ),

        rpc: objectSchema(
            ["timeout", "endpoints"],
            {
                timeout: positiveIntegerSchema({ maximum: 120000 }),

                retryAttempts: {
                    type: "integer",
                    minimum: 0,
                    maximum: 10
                },

                retryDelay: {
                    type: "integer",
                    minimum: 0,
                    maximum: 300000
                },

                healthCheckInterval: {
                    type: "integer",
                    minimum: 0,
                    maximum: 3600000
                },

                failureThreshold: {
                    type: "integer",
                    minimum: 0,
                    maximum: 100
                },

                cooldownPeriod: {
                    type: "integer",
                    minimum: 0,
                    maximum: 3600000
                },

                endpoints: {
                    type: "array",
                    minItems: 1,
                    maxItems: 10,
                    items: objectSchema(
                        ["name", "url", "enabled"],
                        {
                            name: stringSchema({ maxLength: 64 }),
                            url: urlSchema(),
                            enabled: {
                                type: "boolean"
                            },
                            priority: positiveIntegerSchema()
                        }
                    )
                }
            }
        ),

        dependencies: objectSchema(
            ["ethers", "reownAppKit", "reownEthersAdapter"],
            {
                ethers: {
                    $ref: "#/$defs/dependency"
                },
                reownAppKit: {
                    $ref: "#/$defs/dependency"
                },
                reownEthersAdapter: {
                    $ref: "#/$defs/dependency"
                }
            }
        ),

        contracts: objectSchema(
            ["JJS_TOKEN", "JJS_STAKING"],
            {
                JJS_TOKEN: contractAddressSchema(),
                JJS_STAKING: contractAddressSchema(),
                JJS_LOCKER: nullableContractAddressSchema(),
                JJS_LIQUIDITY: nullableContractAddressSchema()
            }
        ),

        tokens: objectSchema(
            ["JJS", "USDT0", "POL"],
            {
                JJS: {
                    $ref: "#/$defs/token"
                },
                USDT0: {
                    $ref: "#/$defs/token"
                },
                POL: {
                    $ref: "#/$defs/token"
                }
            }
        ),

        staking: objectSchema(
            [
                "contractAddress",
                "deploymentBlock",
                "autoRefresh",
                "logChunkSize",
                "positionBatchSize",
                "cacheDuration",
                "transaction"
            ],
            {
                contractAddress: contractAddressSchema(),
                deploymentBlock: positiveIntegerSchema(),
                autoRefresh: positiveIntegerSchema({ maximum: 3600000 }),
                logChunkSize: positiveIntegerSchema({ maximum: 10000 }),
                eventScanOverlap: positiveIntegerSchema({ maximum: 1000 }),
                eventScanConcurrency: positiveIntegerSchema({ maximum: 20 }),
                positionBatchSize: positiveIntegerSchema({ maximum: 100 }),
                cacheDuration: positiveIntegerSchema({ maximum: 3600000 }),

                transaction: objectSchema(
                    ["confirmations", "timeout"],
                    {
                        confirmations: positiveIntegerSchema({ maximum: 100 }),
                        timeout: positiveIntegerSchema({ maximum: 600000 })
                    }
                )
            }
        ),

        liquidity: objectSchema(
            [
                "chainId",
                "poolManager",
                "reservesLens",
                "expectedPoolId",
                "refreshInterval",
                "poolKey"
            ],
            {
                chainId: positiveIntegerSchema(),
                poolManager: contractAddressSchema(),
                reservesLens: contractAddressSchema(),

                expectedPoolId: {
                    type: "string",
                    pattern: "^0x[a-fA-F0-9]{64}$"
                },

                refreshInterval: positiveIntegerSchema({ maximum: 3600000 }),

                poolKey: objectSchema(
                    [
                        "currency0",
                        "currency1",
                        "fee",
                        "tickSpacing",
                        "hooks"
                    ],
                    {
                        currency0: contractAddressSchema(),
                        currency1: contractAddressSchema(),

                        fee: {
                            type: "integer",
                            minimum: 0,
                            maximum: 1000000
                        },

                        tickSpacing: {
                            type: "integer",
                            minimum: 1,
                            maximum: 32767
                        },

                        hooks: {
                            $ref: "#/$defs/anyAddress"
                        }
                    }
                )
            }
        ),

        donations: objectSchema(
            ["walletAddress", "supportedTokens"],
            {
                walletAddress: contractAddressSchema(),

                supportedTokens: {
                    type: "array",
                    minItems: 1,
                    uniqueItems: true,
                    items: stringSchema()
                }
            }
        ),

        appKit: objectSchema(
            [
                "projectId",
                "network",
                "enableReconnect",
                "enableAnalytics",
                "metadata"
            ],
            {
                projectId: {
                    type: "string",
                    pattern: "^[a-fA-F0-9]{32}$"
                },

                network: stringSchema(),

                enableReconnect: {
                    type: "boolean"
                },

                enableAnalytics: {
                    type: "boolean"
                },

                metadata: objectSchema(
                    ["name", "description", "url", "icons"],
                    {
                        name: stringSchema(),
                        description: stringSchema(),
                        url: urlSchema(),

                        icons: {
                            type: "array",
                            minItems: 1,
                            items: urlSchema()
                        }
                    }
                )
            }
        ),

        social: objectSchema(
            [],
            {
                x: urlSchema(),
                telegram: urlSchema(),
                tiktok: urlSchema()
            }
        )
    },

    $defs: {
        dependency: objectSchema(
            ["name", "version", "source"],
            {
                name: stringSchema(),

                version: {
                    type: "string",
                    pattern: VERSION_PATTERN
                },

                source: urlSchema()
            }
        ),

        contractAddress: {
            type: "string",
            pattern: "^0x[a-fA-F0-9]{40}$"
        },

        anyAddress: {
            type: "string",
            pattern: "^0x[a-fA-F0-9]{40}$"
        },

        token: objectSchema(
            ["name", "symbol", "address", "decimals", "standard"],
            {
                name: stringSchema(),
                symbol: stringSchema(),
                address: nullableContractAddressSchema(),

                decimals: {
                    type: "integer",
                    minimum: 0,
                    maximum: 255
                },

                standard: {
                    enum: ["ERC20", "NATIVE"]
                }
            }
        )
    },

    additionalProperties: false
});

// ------------------------------------------------------------
// Module Exports
// ------------------------------------------------------------

export default CONFIG_SCHEMA;
