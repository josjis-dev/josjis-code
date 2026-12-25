# Core Registry

The `registry/` directory is intended to centralize metadata and registration logic for supported blockchain networks, tokens, contracts, protocols, and ABIs.

## Planned Modules

| File | Intended responsibility |
|---|---|
| `abi-registry.js` | Register and retrieve ABI definitions. |
| `explorer.js` | Build or resolve supported block explorer references. |
| `network-registry.js` | Register and retrieve network metadata. |
| `protocol-registry.js` | Register supported protocol metadata. |
| `smart-contract-registry.js` | Register and retrieve smart contract metadata. |
| `token-registry.js` | Register and retrieve token metadata. |
| `validators.js` | Validate registry inputs and records. |

## Implementation Status

The JavaScript files currently listed in this directory are empty placeholders. The table documents intended responsibilities only; it does not describe implemented exports or runtime behavior.

## Registry Guidelines

- Keep shared metadata in one authoritative location.
- Read configurable values from the central configuration system.
- Do not add hidden fallback contract addresses or RPC endpoints.
- Keep ABI definitions in JavaScript modules, not JSON configuration.
- Validate addresses, chain identifiers, and metadata before registration.
- Reject duplicate or conflicting records unless replacement behavior is explicitly designed.
- Document public lookup methods and their return shapes.

Update this README when registry modules are implemented or their responsibilities change.
