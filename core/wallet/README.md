# Core Wallet

Wallet operations are implemented in the parent modules `../wallet-manager.js` and `../appkit-manager.js`. This directory is reserved for future focused wallet components when a separate module is justified.

## Current Implementation

The shared wallet layer coordinates the AppKit connection, account and chain state, session lifecycle, and wallet event handling.

## Guidelines

- Reuse the shared wallet connection integration.
- Avoid creating duplicate wallet connection instances.
- Treat wallet-provided accounts and chain identifiers as external input.
- Handle user rejection and provider disconnection explicitly.
- Do not request, store, or log private keys or seed phrases.
- Keep wallet state synchronized with provider events.
- Document supported wallets and public API behavior.
