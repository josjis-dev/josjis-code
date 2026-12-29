# Core Wallet

Wallet operations are implemented in the parent modules `../wallet-manager.js` and `../appkit-manager.js`. This directory contains the wallet session protocol and cross-origin coordination transport.

## Current Implementation

The shared wallet layer coordinates the Reown AppKit instance, account and chain state, session lifecycle, and wallet provider events.

The current implementation provides:

- A unified wallet session snapshot and subscription API.
- Account, network, provider, and session event subscriptions.
- Provider session invalidation when accounts or networks change.
- Signer invalidation when the active provider session changes.
- Address and configured-network validation before signer use.
- A cross-origin session bridge that relays sanitized wallet state notifications between approved JosJis origins.

Applications should consume the documented public entry points instead of creating duplicate wallet or transaction managers.

## Browser Origin Boundary

A shared JavaScript module URL does not create one shared in-memory instance across different browser origins. Each origin has its own JavaScript runtime, module cache, and origin-scoped browser storage. Importing the same Shared Core module therefore does not make its AppKit modal, provider objects, or in-memory wallet state a single cross-origin instance.

The bridge at `https://code.josjis.dev/wallet-bridge.html` provides a central same-origin iframe endpoint. Each participating application connects to that endpoint using a transferred `MessageChannel`. The endpoint relays validated, sanitized session snapshots between connected clients through `BroadcastChannel`.

## Cross-Origin Bridge API

Import the bridge from the public wallet entry point:

```js
import {
    createCrossOriginWalletBridge,
    Wallet
} from "https://code.josjis.dev/core/public/wallet.js";

const bridge = createCrossOriginWalletBridge({
    onSession(snapshot, metadata) {
        // Treat this as display state only.
        console.info("Wallet state from", metadata.origin, snapshot);
    }
});

await bridge.ready;

const unsubscribe = Wallet.subscribeSession(snapshot => {
    bridge.publishSession({
        connected: snapshot.connected,
        address: snapshot.address,
        chainId: snapshot.chainId,
        correctNetwork: snapshot.correctNetwork,
        ready: snapshot.ready
    });
});

// Call unsubscribe() and bridge.destroy() when the application is disposed.
```

The application must explicitly connect its local `Wallet.subscribeSession` lifecycle to `publishSession`. This transport does not create or transfer a wallet provider, AppKit instance, signer, or transaction authority.

The bridge currently allows these exact HTTPS origins: `josjis.dev`, `www.josjis.dev`, `app.josjis.dev`, `staking.josjis.dev`, `liquidity.josjis.dev`, `docs.josjis.dev`, and `wealth.josjis.dev`. Any new JosJis origin must be deliberately added to the allowlist before it can connect.

## Security Boundary

- Validate exact origin, parent window source, protocol version, message type, nonce, client identity, revision, and snapshot shape.
- Use a transferred `MessageChannel` after the initial origin-checked handshake.
- Relay only connection status, public account address, chain ID, and readiness flags.
- Never transmit private keys, seed phrases, raw credentials, signer objects, or provider objects.
- Treat all remote session messages as untrusted display notifications, not proof of authorization.
- Revalidate the local wallet, account, chain, and provider before every sensitive operation.
- Keep transaction signing and approval in the user's wallet-controlled context.
- Require HTTPS and an approved exact origin.
- If the bridge is unavailable, applications must retain their existing local wallet connection behavior.

The bridge does not silently connect wallets, request signatures, or authorize transactions.

## Session Lifecycle Contract

Consumers should treat these as distinct states:

- **Disconnected:** no validated active account is available.
- **Connected:** an account is available, but the configured network may not be active.
- **Ready:** the account and chain match the configured network.
- **Invalidated:** the provider, account, or network changed and any cached signer must be reacquired.

Consumers must subscribe to local wallet session changes and clear application-level transaction state when a session is invalidated or disconnected. They must not cache a signer beyond the active provider session.

## Integration Guidelines

- Reuse the Shared Core wallet and transaction implementations.
- Do not create a second canonical AppKit, wallet, RPC, or signer manager.
- Treat wallet-provided accounts, chain identifiers, and event payloads as external input.
- Handle user rejection and provider disconnection explicitly.
- Do not request, store, or log private keys or seed phrases.
- Keep application-specific UI and business logic in the consuming application.
- Preserve documented public API compatibility when changing exports.

## Verification Before Rollout

Before enabling the bridge in every application, verify:

1. Each application imports the intended Shared Core public entry points.
2. Same-origin wallet lifecycle behavior remains correct for connect, reconnect, account change, network change, and disconnect.
3. Messages from unapproved origins and malformed messages are rejected.
4. Stale or replayed coordination messages cannot restore an invalid session.
5. A receiving origin revalidates wallet state before requesting a transaction.
6. MetaMask injected-provider and WalletConnect behavior is tested separately.
7. Transaction approval remains under the user's wallet control.
8. Applications continue to work safely if the bridge or another application tab is unavailable.

This PR adds the transport foundation only. Application integration and real-browser compatibility testing remain separate rollout steps.

## Central Wallet Broker Protocol

The broker protocol foundation is defined in `wallet-broker-protocol.js` and exported for internal host/client implementation work. It defines a versioned request/response envelope and a deliberately small method allowlist:

- `connect`: ask the central wallet host to open its wallet connection flow.
- `disconnect`: request disconnection from the central wallet session.
- `getSession`: retrieve the current sanitized session snapshot.
- `switchChain`: request a network change through the central wallet.
- `sendTransaction`: request a wallet-approved transaction through the central wallet.

The protocol validator rejects arbitrary JSON-RPC methods and limits transaction fields to an explicit schema. Transaction requests must be treated as untrusted input, checked against the active account and configured chain by the broker host, and presented for approval by the wallet. A client must never receive the host's provider, signer, or private credentials.

**Important implementation status:** this PR adds the protocol contract and validation tests only. It does not yet create a running broker, connect AppKit inside the central host, or migrate any application away from its local wallet connection. Do not describe the system as a single active wallet connection until the host-side request handler, client transport, application adapters, and real-browser tests are implemented and verified.

The intended rollout is:

1. Implement the central host request handler and wallet-owned AppKit lifecycle.
2. Add a client API over the existing origin-checked `MessageChannel` transport, including request correlation, timeouts, teardown, and origin-bound authorization.
3. Migrate app, staking, and liquidity to broker APIs and remove duplicate local AppKit connection flows.
4. Verify connect once, cross-subdomain session continuity, account/network changes, disconnect, wallet rejection, and transaction approval in supported browsers and wallet types.



## Broker Request Transport

The bridge client exposes `request(method, params)` over the already origin-checked `MessageChannel`. Requests use the versioned broker envelope, unique request IDs, a bounded pending-request queue, and a timeout. The host validates each envelope and applies a per-client request limit.

The host operations currently implemented are `getSession`, `connect`, and `disconnect`. The `connect` operation temporarily presents the central host iframe and opens the AppKit connection view. The `disconnect` operation invokes the central wallet manager. Network switching and transaction execution remain unavailable until their user-approval and validation flows are implemented.

Example:

```js
const bridge = createCrossOriginWalletBridge();
await bridge.ready;

const session = await bridge.request("getSession");
```

This transport does not yet provide chain switching or transaction execution. It is a request/response foundation, not a completed single-wallet rollout.


## Central Host UI and Initial Broker Operations

The bridge client can temporarily present the central host iframe as a full-viewport layer when a broker `connect` request is made. The host opens the central Reown AppKit connection view inside that visible iframe. The wallet manager keeps the request pending until an account is connected or the user closes the AppKit view; it does not assume that the Promise returned by `AppKit.open()` represents the full user interaction. A bounded timeout prevents a permanently pending broker request, and state/account subscriptions are cleaned up on completion. Applications should initiate `bridge.request("connect")` directly from a user-activated Connect control.

The broker also supports `disconnect` and `getSession`. The host returns only a sanitized session snapshot. It does not expose its AppKit instance, provider, signer, or credentials. Network switching and transaction execution remain unavailable until their user-approval and validation flows are implemented.

Example:

```js
connectButton.addEventListener("click", async () => {
    try {
        const session = await bridge.request("connect");
        renderWalletSession(session);
    } catch (error) {
        showWalletError(error.message);
    }
});
```

The host UI is displayed only while handling the central connection request. Browser popup/deep-link behavior and wallet-provider compatibility still require real-device testing; a successful bridge handshake alone does not prove a wallet connection succeeded.
