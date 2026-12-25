# Core Token

The `token/` directory is reserved for focused token metadata and balance services.

## Intended Responsibilities

Token services may provide:

- Token metadata lookup.
- Native and ERC-20 balance retrieval.
- Decimal-aware amount formatting.
- Token address and network consistency checks.
- Coordination with the central token registry.

## Current Status

No implementation files are currently present in this directory. The token manager placeholder is located at `../token-manager.js`. Do not assume this directory exposes importable modules until implementations are added.

## Development Guidelines

- Read token addresses, symbols, and decimals from central configuration or the registry.
- Do not hardcode shared token metadata in consuming applications.
- Use integer-safe or arbitrary-precision arithmetic for token amounts.
- Never treat display-formatted amounts as transaction values.
- Validate token addresses and active network context.
- Handle unavailable RPC responses and invalid token data explicitly.
- Document balance return formats and decimal handling.
