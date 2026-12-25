# Core Token

Token operations are implemented in the parent module, `../token-manager.js`. This directory is reserved for future focused token components when a separate module is justified.

## Current Implementation

The shared token manager provides read-only native and ERC-20 token operations, including balance, supply, allowance, metadata, and registry access.

## Guidelines

- Read token addresses, symbols, and decimals from central configuration or the registry.
- Do not hardcode shared token metadata in consuming applications.
- Use integer-safe or arbitrary-precision arithmetic for token amounts.
- Never treat display-formatted amounts as transaction values.
- Validate token addresses and active network context.
- Handle unavailable RPC responses and invalid token data explicitly.
- Document balance return formats and decimal handling.
