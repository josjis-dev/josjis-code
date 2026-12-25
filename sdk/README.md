# Software Development Kit

The `sdk/` directory is reserved for shared SDK resources and integration interfaces for the JosJis ecosystem.

## Intended Scope

Future SDK modules may provide:

- Stable interfaces for consuming shared JosJis services.
- Reusable client helpers.
- Documented request and response structures.
- Integration utilities for supported applications.

## Current Status

No SDK implementation files are currently present in this directory. No package, client, or public SDK API is documented as available.

## Guidelines

- Define supported use cases before adding SDK modules.
- Reuse stable Core public APIs rather than duplicating infrastructure.
- Keep application-specific business logic outside the shared SDK.
- Document initialization, configuration, dependencies, and error behavior.
- Preserve compatibility or provide migration guidance for breaking changes.
- Add tests and usage examples before describing an API as supported.
