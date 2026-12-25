# Core Data

The `data/` directory is intended for shared blockchain data retrieval and read-only data services.

## Intended Responsibilities

Data modules may provide:

- Read-only contract queries.
- Shared blockchain data access.
- Normalized results for application consumers.
- Cache and refresh coordination where appropriate.
- Validation of network and contract context.

## Current Status

No implementation files are currently present in this directory. The data manager placeholder is located at `../data-manager.js`. Do not assume this directory exposes importable modules until implementations are added.

## Development Guidelines

- Keep read-only data retrieval separate from transaction execution.
- Reuse shared RPC and registry services.
- Validate external data before exposing it to consumers.
- Define predictable return shapes and error behavior.
- Avoid duplicating caches managed by another shared service.
- Document refresh behavior and data freshness where relevant.
