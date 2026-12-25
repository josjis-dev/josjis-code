# Core Transactions

The `transaction/` directory is intended to contain shared transaction preparation, execution, validation, and monitoring services.

## Planned Modules

| File | Intended responsibility |
|---|---|
| `approval-manager.js` | Token approval checks and approval transaction coordination. |
| `diagnostics.js` | Transaction-related diagnostic helpers. |
| `explorer-helper.js` | Transaction and address explorer references. |
| `native-transactions.js` | Native currency transaction operations. |
| `provider-manager.js` | Transaction provider coordination. |
| `signer-manager.js` | Signer access and transaction authorization. |
| `token-transactions.js` | Token transaction operations. |
| `transaction-monitor.js` | Transaction status monitoring. |
| `validator.js` | Transaction input validation. |

## Implementation Status

The JavaScript files currently listed here are empty placeholders. Their names indicate intended responsibilities only. Verify implementation and exports before relying on transaction behavior.

## Safety Guidelines

- Reuse shared wallet, signer, RPC, and registry services.
- Validate chain, destination, token, and transaction parameters.
- Use integer-safe values for token amounts and gas calculations.
- Handle user rejection, reverted transactions, timeouts, and replacement transactions explicitly.
- Do not report success before the required confirmation condition is met.
- Never expose private keys, seed phrases, or sensitive signing data.
- Document confirmation requirements and return shapes.
