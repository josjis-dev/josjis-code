# Core Registry

The `registry/` directory contains shared metadata and registration services for supported networks, tokens, contracts, protocols, ABIs, and block explorers.

## Modules

| File | Responsibility |
|---|---|
| `abi-registry.js` | Stores and exposes ABI definitions. |
| `explorer.js` | Resolves supported block explorer references. |
| `network-registry.js` | Exposes configured network metadata. |
| `protocol-registry.js` | Stores and exposes supported protocol metadata. |
| `smart-contract-registry.js` | Exposes configured smart contract metadata. |
| `token-registry.js` | Exposes configured token metadata. |
| `validators.js` | Validates registry inputs and records. |

The public facade is `../contract-registry.js`.

## Guidelines

- Keep shared network and contract metadata centralized.
- Read configurable values through the central configuration system.
- Do not introduce hidden fallback contract addresses or RPC endpoints.
- Keep ABI definitions in JavaScript modules.
- Validate addresses, chain identifiers, and metadata before use.
- Reject conflicting records unless replacement behavior is explicitly defined.
- Document changes to public lookup methods and return shapes.
