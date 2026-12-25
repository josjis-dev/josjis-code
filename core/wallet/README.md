# Core Wallet

The `wallet/` directory is reserved for focused wallet and account services.

## Intended Responsibilities

Wallet services may provide:

- Wallet connection state.
- Active account retrieval.
- Account and chain change handling.
- Wallet disconnection and session lifecycle.
- Coordination with the shared wallet connection layer.

## Current Status

No implementation files are currently present in this directory. The wallet manager placeholder is located at `../wallet-manager.js`. Do not assume this directory exposes importable modules until implementations are added.

## Development Guidelines

- Reuse the shared wallet connection integration.
- Avoid creating duplicate wallet connection instances.
- Treat wallet-provided accounts and chain identifiers as external input.
- Handle user rejection and provider disconnection explicitly.
- Do not request, store, or log private keys or seed phrases.
- Keep wallet state synchronized with provider events.
- Document supported wallets and public API behavior.
