# Core Infrastructure

The `core/` directory is intended to provide shared Web3 infrastructure for JosJis applications.

## Planned Architecture

| Module | Intended responsibility |
|---|---|
| `appkit-manager.js` | Wallet connection integration and lifecycle coordination. |
| `contract-registry.js` | Aggregate contract and protocol registry access. |
| `data-manager.js` | Shared blockchain data retrieval. |
| `error-manager.js` | Shared error handling and monitoring facade. |
| `rpc-manager.js` | RPC provider selection and management. |
| `token-manager.js` | Token metadata and balance operations. |
| `transaction-manager.js` | Transaction preparation, execution, and monitoring. |
| `wallet-manager.js` | Wallet and account state management. |
| `index.js` | Aggregate public Core entry point. |

Supporting modules are organized into focused subdirectories, including `public/`, `registry/`, `rpc/`, `wallet/`, `token/`, `data/`, `transaction/`, and `error/`.

## Implementation Status

The JavaScript files currently present directly in this directory are empty placeholders. The architecture table describes intended responsibilities, not verified working APIs. Check each implementation and its exports before importing it.

## Integration Rules

- Import only the Core services an application needs.
- Prefer documented selective entry points in `public/` when available.
- Avoid importing the aggregate entry point from internal Core modules.
- Avoid duplicate wallet, RPC, provider, or transaction managers.
- Keep application-specific business logic in application repositories.
- Use the central configuration system for shared network and contract metadata.
- Preserve public API compatibility or document migration requirements.

## Development

Follow the repository's JavaScript template and coding standards. Add tests and update the relevant subdirectory README when implementing or changing a Core service.
