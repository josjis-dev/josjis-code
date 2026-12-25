# Core Data

Shared data operations are implemented in the parent module, `../data-manager.js`. This directory is reserved for future focused data components when a separate module is justified.

## Current Implementation

The shared data manager coordinates reusable blockchain data retrieval, balance-related data, and cache behavior for consuming applications.

## Guidelines

- Keep read-only data retrieval separate from transaction execution.
- Reuse shared RPC and registry services.
- Validate external data before exposing it to consumers.
- Define predictable return shapes and error behavior.
- Avoid duplicating caches managed by another shared service.
- Document refresh behavior and data freshness where relevant.
