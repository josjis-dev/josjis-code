# Core Transactions

The `transaction/` directory contains shared transaction preparation, execution, validation, signer coordination, and monitoring services.

## Modules

| File | Responsibility |
|---|---|
| `approval-manager.js` | Token approval checks and approval transaction coordination. |
| `diagnostics.js` | Wallet and transaction diagnostics. |
| `explorer-helper.js` | Transaction and address explorer references. |
| `native-transactions.js` | Native currency transaction operations. |
| `provider-manager.js` | Wallet transaction provider and session management. |
| `signer-manager.js` | Browser provider and wallet signer management. |
| `token-transactions.js` | ERC-20 transaction operations. |
| `transaction-monitor.js` | Transaction confirmation monitoring. |
| `validator.js` | Transaction and wallet input validation. |

The public facade is `../transaction-manager.js`.

## Safety Guidelines

- Reuse shared wallet, signer, RPC, and registry services.
- Validate chain, destination, token, and transaction parameters.
- Use integer-safe values for token amounts and gas calculations.
- Handle user rejection, reverted transactions, timeouts, and replacement transactions explicitly.
- Do not report transaction success before the configured confirmation condition is met.
- Never expose private keys, seed phrases, or sensitive signing data.
- Document confirmation requirements and return shapes.
