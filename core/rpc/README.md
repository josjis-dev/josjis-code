# Core RPC

The `rpc/` directory is reserved for focused RPC provider modules.

## Intended Responsibilities

RPC services may provide:

- Provider creation and lifecycle management.
- Selection of configured endpoints.
- Network and chain consistency checks.
- Connection health checks and recovery behavior.
- Request coordination and provider error handling.

## Current Status

No implementation files are currently present in this directory. The RPC manager placeholder is located at `../rpc-manager.js`. Do not assume this directory exposes importable modules until implementations are added.

## Development Guidelines

- Obtain shared endpoints and network metadata from central configuration.
- Do not hardcode production RPC URLs.
- Do not silently switch to an undocumented endpoint.
- Validate the active chain before network-dependent operations.
- Handle timeouts, provider errors, and unavailable endpoints explicitly.
- Avoid creating multiple competing provider managers.
- Document supported providers, public APIs, and failure behavior.
