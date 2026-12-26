# Central Configuration

The `config/` directory contains the shared configuration files, loading utilities, schema definitions, and validation modules used by the josjis-code ecosystem.

Its purpose is to provide one validated source for application settings and supported blockchain integration metadata.

## Directory Structure

```text
config/
├── README.md
├── app-config.json
├── version.json
├── config-loader.js
├── config-schema.js
├── config-utils.js
├── config-validator.js
└── validators/
    ├── app-validator.js
    ├── appkit-validator.js
    ├── contract-validator.js
    ├── dependency-validator.js
    ├── donation-validator.js
    ├── liquidity-validator.js
    ├── network-validator.js
    ├── rpc-validator.js
    ├── schema-validator.js
    ├── social-validator.js
    ├── staking-validator.js
    ├── token-validator.js
    └── version-validator.js
```

The list above includes all configuration validators, including `version-validator.js`. Keep this tree synchronized whenever a configuration file is added, removed, or moved.

## Main Files

| File | Responsibility |
|---|---|
| `app-config.json` | Stores application settings and shared integration metadata. |
| `version.json` | Stores configuration version and loader compatibility metadata. |
| `config-loader.js` | Fetches, validates, activates, and caches configuration. |
| `config-schema.js` | Defines the supported configuration structure and data constraints. |
| `config-validator.js` | Coordinates configuration validation. |
| `config-utils.js` | Provides reusable validation and configuration utilities, including EIP-55 checks for mixed-case Ethereum addresses. |
| `validators/` | Contains focused validators for individual configuration domains. |

## Configuration Data

The central configuration currently covers these areas:

- Application identity, environment, URLs, and default network.
- Blockchain network and explorer settings.
- RPC endpoint configuration.
- External dependency settings.
- Wallet connection settings.
- Contract metadata.
- Token metadata.
- Optional integration settings, including staking, liquidity, donations, and social links.

The exact supported properties and constraints are defined by `config-schema.js` and the relevant validator modules. Do not add undocumented properties without updating the schema and validation logic.

## Loading Lifecycle

The configuration loader follows this general process:

1. Load `app-config.json` and `version.json` from the configuration directory.
2. Validate the data before activating it.
3. Activate a cleaned, deeply frozen configuration object.
4. Save validated data in browser local storage when available.
5. If remote loading fails, retain an existing active configuration or use a valid, non-expired local cache when available.
6. Reject invalid or expired cached data.

Remote configuration is the primary source. The local cache is a fallback and must pass validation before use.

## Using the Configuration Loader

Import the required methods from the loader:

```javascript
import {
    loadConfig,
    getConfig,
    getConfigValue
} from "../config/config-loader.js";

await loadConfig();

const config = getConfig();
const defaultChainId = getConfigValue(
    "app.defaultChainId"
);
```

Adjust the relative import path based on the location of the importing module.

The loader also exports `configReady`, `getConfigVersion()`, `getLoaderVersion()`, `clearConfigMemory()`, and `clearConfigCache()`. Refer to the implementation for exact behavior and error conditions.

Do not access configuration before it has been initialized. Applications that use the loader's `configReady` promise should await it before reading configuration.

## Validation Architecture

Validation is divided by responsibility:

- `config-schema.js` defines the structural schema.
- `validators/schema-validator.js` validates values against the schema.
- Domain validators check application, network, RPC, contract, token, dependency, AppKit, staking, liquidity, donation, social, and version settings.
- `config-validator.js` coordinates the validation process.

Keep validation rules in the relevant validator rather than duplicating them across application modules. When changing a configuration property, update its schema and domain validation as needed.

## Development Rules

### Centralized Values

- Read shared settings from the central configuration system.
- Do not duplicate shared contract addresses, RPC endpoints, token metadata, or application URLs in consuming applications.
- Do not introduce hidden fallback addresses or undocumented network defaults.
- Keep ABI definitions in JavaScript modules rather than JSON configuration.

### Configuration Safety

- Never store private keys, seed phrases, passwords, or other secrets in these public files.
- Treat remote configuration as untrusted input until validation succeeds.
- Reject unsupported or malformed values instead of silently accepting them.
- Validate mixed-case Ethereum addresses against EIP-55; uniformly lowercase or uppercase hexadecimal addresses are also accepted.
- Mixed-case checksum validation uses native JavaScript BigInt support. If checksum calculation is unavailable in the runtime, validation fails closed rather than throwing an uncaught error.
- Keep internal schema references local to the root schema. External references and unsupported JSON Schema keywords must be rejected.
- Keep active configuration immutable after activation.
- Do not log sensitive values.

### Version Compatibility

- Keep `configVersion` and `schemaVersion` consistent between `app-config.json` and `version.json`.
- Update version metadata deliberately when configuration changes require it.
- Ensure `minimumLoaderVersion` is compatible with the loader version used by consuming applications.
- Do not change schema requirements without checking existing configuration and application consumers.

### Validator Design

- Keep each validator focused on one configuration domain.
- Reuse helpers from `config-utils.js`.
- Use clear error messages.
- Avoid duplicating configuration data unless a fixed security policy intentionally constrains accepted values.
- Keep imports and exports aligned with the actual module API.

## Change Checklist

Before committing a configuration change:

- [ ] Update `app-config.json` when configuration data changes.
- [ ] Update `config-schema.js` when the supported structure changes.
- [ ] Update the relevant domain validator.
- [ ] Review `version.json` and loader compatibility requirements.
- [ ] Check all consuming applications for compatibility.
- [ ] Verify imports, exports, and configuration paths.
- [ ] Run the relevant configuration diagnostics and tests.
- [ ] Update this README if the architecture or usage changes.

Do not report validation or tests as passing unless they have actually been run.

## Related Documentation

- [Repository README](../README.md)
- [Development Guide](../docs/development/README.md)
- [JavaScript Template](../docs/development/javascript-template.md)
- [Coding Standards](../docs/development/coding-standards.md)
