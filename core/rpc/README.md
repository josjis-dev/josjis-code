# Core RPC

RPC provider management is implemented in the parent module, `../rpc-manager.js`. This directory is reserved for future focused RPC components when a separate module is justified.

## Current Implementation

The shared RPC manager provides configured read-only providers, endpoint selection, health checks, timeout handling, retries, and failover behavior.

## Guidelines

- Obtain endpoints and network metadata from central configuration.
- Do not hardcode production RPC URLs.
- Do not silently switch to undocumented endpoints.
- Validate the active chain before network-dependent operations.
- Handle timeouts, provider errors, and unavailable endpoints explicitly.
- Avoid creating competing provider managers.
- Add a focused module here only when it has a clear responsibility and documented public API.
