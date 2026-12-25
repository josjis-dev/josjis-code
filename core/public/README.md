# Core Public Entry Points

The `public/` directory exposes selective ES module entry points for applications consuming shared Core services.

## Entry Points

| File | Namespace | Implementation |
|---|---|---|
| `appkit.js` | `AppKit` | `../appkit-manager.js` |
| `data.js` | `Data` | `../data-manager.js` |
| `error.js` | `Error` | `../error-manager.js` |
| `registry.js` | `Registry` | `../contract-registry.js` |
| `rpc.js` | `RPC` | `../rpc-manager.js` |
| `token.js` | `Token` | `../token-manager.js` |
| `transaction.js` | `Transaction` | `../transaction-manager.js` |
| `wallet.js` | `Wallet` | `../wallet-manager.js` |

## Usage

Import only the namespaces required by the application.

```javascript
import { Registry } from "https://code.josjis.dev/core/public/registry.js";
import { RPC } from "https://code.josjis.dev/core/public/rpc.js";
```

The URL examples assume that the repository has been deployed and the files are publicly accessible.

## Guidelines

- Keep application-facing exports stable.
- Export only the corresponding Core namespace.
- Avoid unnecessary aggregate imports.
- Do not add application-specific business logic.
- Verify module loading and transitive dependencies before release.
- Update this document whenever public exports change.
