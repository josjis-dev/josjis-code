# josjis Core

The `core/` directory contains the shared Web3 infrastructure used across the JosJis ecosystem. The implementation is adapted to the root-level layout of `josjis-code`.

## Architecture

```text
config/
  config-loader.js
       |
       v
core/
  public/             Selective application entry points
  index.js            Aggregate public entry point
  appkit-manager.js   Shared Reown AppKit integration
  rpc-manager.js      Read-only RPC and failover
  contract-registry.js
  wallet-manager.js
  token-manager.js
  data-manager.js
  transaction-manager.js
  error-manager.js
       |
       v
Application repositories
```

## Directory Structure

```text
core/
├── README.md
├── index.js
├── appkit-manager.js
├── contract-registry.js
├── data-manager.js
├── error-manager.js
├── rpc-manager.js
├── token-manager.js
├── transaction-manager.js
├── wallet-manager.js
├── public/
│   ├── README.md
│   ├── appkit.js
│   ├── data.js
│   ├── error.js
│   ├── registry.js
│   ├── rpc.js
│   ├── token.js
│   ├── transaction.js
│   └── wallet.js
├── registry/
│   ├── README.md
│   ├── abi-registry.js
│   ├── explorer.js
│   ├── network-registry.js
│   ├── protocol-registry.js
│   ├── smart-contract-registry.js
│   ├── token-registry.js
│   └── validators.js
├── error/
│   ├── README.md
│   ├── error-classifier.js
│   ├── error-constants.js
│   ├── error-logger.js
│   ├── error-normalizer.js
│   └── runtime-error-monitor.js
├── rpc/
│   └── README.md
├── token/
│   └── README.md
├── data/
│   └── README.md
├── wallet/
│   └── README.md
└── transaction/
    ├── README.md
    ├── approval-manager.js
    ├── diagnostics.js
    ├── explorer-helper.js
    ├── native-transactions.js
    ├── provider-manager.js
    ├── signer-manager.js
    ├── token-transactions.js
    ├── transaction-monitor.js
    └── validator.js
```

The `rpc/`, `token/`, `data/`, and `wallet/` directories currently contain documentation placeholders. Their active implementations remain in the corresponding parent-level manager modules. Add focused files only when a separate implementation is justified.

## Public API

### Aggregate entry point

Use `core/index.js` when an application intentionally needs the complete Core namespace surface.

```javascript
import {
  AppKit,
  RPC,
  Registry,
  Wallet,
  Token,
  Data,
  Transaction,
  Error
} from "../core/index.js";
```

The aggregate entry point uses static namespace exports. Importing it evaluates the dependency graph of all exported managers; it is not a lazy-loading interface.

### Selective entry points

Prefer selective imports when an application needs only one or two services.

```javascript
import { Registry } from "../core/public/registry.js";
import { RPC } from "../core/public/rpc.js";
```

Available namespaces are `AppKit`, `Data`, `Error`, `Registry`, `RPC`, `Token`, `Transaction`, and `Wallet`. Check each entry point for its exact export.

## Central Configuration

Core reads shared public settings through `config/config-loader.js`.

```javascript
import {
  configReady,
  getConfig
} from "../config/config-loader.js";

await configReady;

const APP_CONFIG = getConfig();
```

Rules:

- Do not duplicate shared network, token, contract, or RPC settings.
- Do not fetch configuration JSON directly from Core managers.
- Do not add hidden fallback addresses or RPC endpoints.
- Keep ABI definitions in JavaScript modules.
- Validate configuration before using blockchain services.
- Never place private keys, seed phrases, or secrets in public configuration.

## Module Responsibilities

| Module | Responsibility |
|---|---|
| `appkit-manager.js` | Shared Reown AppKit and adapter initialization. |
| `rpc-manager.js` | Read-only providers, health checks, retries, and endpoint failover. |
| `contract-registry.js` | Public facade for network, contract, token, protocol, ABI, and explorer registries. |
| `wallet-manager.js` | Wallet connection state, accounts, networks, and session events. |
| `token-manager.js` | Native and ERC-20 balances, supply, allowances, and token reads. |
| `data-manager.js` | Shared blockchain data retrieval and caching. |
| `transaction-manager.js` | Transaction provider, signer, validation, execution, approvals, and monitoring facade. |
| `error-manager.js` | Error classification, normalization, logging, and runtime monitoring facade. |

## Integration Rules

- Import only the services required by the consuming application.
- Prefer `core/public/` for application-facing imports.
- Internal Core modules may import other internal modules directly.
- Do not import `core/index.js` from an internal Core module.
- Do not create duplicate AppKit, wallet, RPC, signer, or transaction managers.
- Keep application-specific business logic outside this shared layer.
- Preserve documented public API compatibility when changing exports.

## Verification

A successful file transfer does not prove runtime compatibility. Before publishing a Core release, verify:

1. All relative imports resolve from the root-level `core/` directory.
2. The central configuration passes validation.
3. Selective and aggregate entry points load in a browser.
4. RPC reads work on the configured network.
5. Wallet connection and transaction flows are tested with a supported wallet.
6. Error handling and diagnostics behave as documented.

Diagnostic results must report only tests that were actually executed.
