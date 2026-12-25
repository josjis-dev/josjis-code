# Core Public Entry Points

The `public/` directory is intended to expose selective entry points for shared Core services.

## Planned Entry Points

| File | Intended export area |
|---|---|
| `appkit.js` | Wallet connection integration. |
| `data.js` | Shared blockchain data access. |
| `error.js` | Error handling and monitoring. |
| `registry.js` | Network, token, contract, and protocol registries. |
| `rpc.js` | RPC provider management. |
| `token.js` | Token metadata and balance operations. |
| `transaction.js` | Transaction services. |
| `wallet.js` | Wallet and account services. |

## Implementation Status

All JavaScript files currently listed here are empty placeholders. No export names or runtime behavior are guaranteed yet. Verify each file's implementation before using an import.

## Public API Guidelines

- Export only APIs intended for application consumers.
- Keep internal helpers out of public entry points.
- Import only the dependencies required by the selected service.
- Avoid circular imports and unnecessary aggregate imports.
- Keep exports stable and document breaking changes.
- Add or update tests for every public API change.

Example import syntax after the corresponding export has been implemented:

```javascript
import { Registry } from "./registry.js";
```

The example is illustrative; confirm the actual named export before integrating it.
