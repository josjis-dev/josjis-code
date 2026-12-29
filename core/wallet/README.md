# Core Wallet

Wallet operations are implemented in the parent modules `../wallet-manager.js` and `../appkit-manager.js`. This directory documents the wallet architecture and reserves focused implementation modules for cases where a separate module is justified.

## Current Implementation

The shared wallet layer coordinates the Reown AppKit instance, account and chain state, session lifecycle, and wallet provider events.

The current implementation already provides:

- A unified wallet session snapshot and subscription API.
- Account, network, provider, and session event subscriptions.
- Provider session invalidation when accounts or networks change.
- Signer invalidation when the active provider session changes.
- Address and configured-network validation before signer use.
- Explicit provider and signer session checks to prevent stale signer reuse.

Applications should consume the documented public entry points instead of creating duplicate wallet or transaction managers.

## Browser Origin Boundary

A shared JavaScript module URL does not create one shared in-memory instance across different browser origins.

For example, `josjis.dev`, `app.josjis.dev`, `liquidity.josjis.dev`, and `staking.josjis.dev` each run in a separate browser origin. Each origin has its own JavaScript runtime, module cache, and origin-scoped browser storage. Importing the same `https://code.josjis.dev/` module from each origin therefore does not make its AppKit modal, provider objects, or in-memory wallet state a single cross-origin instance.

The Shared Core remains the canonical implementation of wallet behavior, but cross-origin session coordination must be designed as a separate, explicit capability. Do not describe independent AppKit instances as one shared in-memory connection.

## Cross-Origin Session Coordination Requirements

Any future cross-origin coordination implementation must satisfy all of the following:

1. Use an explicit, versioned message protocol between approved JosJis origins.
2. Validate `event.origin`, `event.source`, message type, protocol version, and payload shape for every received message.
3. Use an exact origin allowlist sourced from trusted application configuration; never use wildcard trust for privileged messages.
4. Treat messages as session notifications and coordination requests, not as proof that a wallet is connected.
5. Revalidate the active account, chain, and provider against the wallet integration before any sensitive operation.
6. Never transmit private keys, seed phrases, raw credentials, signer objects, or unrestricted provider objects between origins.
7. Keep transaction signing and approval in the wallet-controlled context. A receiving origin must not be able to silently authorize a transaction.
8. Handle stale messages, duplicate messages, navigation, tab closure, disconnects, account changes, and network changes.
9. Provide a safe local connection fallback when the coordinating origin is unavailable.
10. Document browser and wallet compatibility limits, especially for injected wallets and WalletConnect sessions.

A cross-origin message may announce a state change, but it must not independently grant transaction authority to another origin.

## Session Lifecycle Contract

Consumers should treat these as distinct states:

- **Disconnected:** no validated active account is available.
- **Connected:** an account is available, but the configured network may not be active.
- **Ready:** the account and chain match the configured network.
- **Invalidated:** the provider, account, or network changed and any cached signer must be reacquired.

Consumers must subscribe to wallet session changes and clear application-level transaction state when a session is invalidated or disconnected. They must not cache a signer beyond the active provider session.

## Integration Guidelines

- Reuse the Shared Core wallet and transaction implementations.
- Do not create a second canonical AppKit, wallet, RPC, or signer manager.
- Treat wallet-provided accounts, chain identifiers, and event payloads as external input.
- Handle user rejection and provider disconnection explicitly.
- Do not request, store, or log private keys or seed phrases.
- Keep application-specific UI and business logic in the consuming application.
- Preserve documented public API compatibility when changing exports.

## Verification Before Cross-Origin Rollout

Before enabling cross-origin coordination, verify:

1. Each application imports the intended Shared Core public entry points.
2. Same-origin wallet lifecycle behavior remains correct for connect, reconnect, account change, network change, and disconnect.
3. Messages from unapproved origins and malformed messages are rejected.
4. Stale or replayed coordination messages cannot restore an invalid session.
5. A receiving origin revalidates wallet state before requesting a transaction.
6. MetaMask injected-provider and WalletConnect behavior is tested separately.
7. Transaction approval remains under the user's wallet control.
8. Applications continue to work safely if the coordinating tab or origin is unavailable.

Documentation and protocol design do not by themselves enable one cross-origin wallet session. Runtime coordination must be implemented and tested separately.
