# Development Documentation

This directory contains development standards, coding guidelines, and reusable templates for the josjis-code repository.

All contributors should follow these documents when creating, modifying, or reviewing files.

## Documentation Structure

| File | Description |
|---|---|
| `coding-standards.md` | General coding standards, architecture rules, and security practices. |
| `javascript-template.md` | Standard structure and conventions for JavaScript modules. |
| `html-template.md` | Standard structure and conventions for HTML pages. |
| `css-template.md` | Standard structure and conventions for CSS stylesheets. |

## Development Principles

The josjis-code repository follows these principles:

1. **Centralized Configuration** — Use the shared configuration system instead of duplicating public settings.
2. **Modular Architecture** — Keep modules focused, reusable, and maintainable.
3. **Core Integration** — Use the shared Core architecture for Web3 infrastructure.
4. **Reusable Components** — Maintain common interface components in the shared components directory.
5. **No Duplicate Infrastructure** — Avoid creating independent implementations of existing shared services.
6. **Security First** — Validate inputs and handle errors explicitly.
7. **Backward Compatibility** — Preserve existing public APIs unless a change is explicitly required.
8. **Accurate Documentation** — Document actual files, dependencies, and exported APIs.

## Before Creating or Editing Files

Follow this workflow:

1. Read `coding-standards.md`.
2. Select the appropriate template.
3. Inspect existing modules and dependencies.
4. Check whether the required functionality already exists.
5. Use centralized configuration where applicable.
6. Reuse existing Core services and shared components.
7. Validate imports, exports, and public APIs.
8. Test affected functionality.
9. Update documentation when architecture or public APIs change.

## Repository Architecture

The repository is organized around these directories:

- `config/` — Central application configuration and validation.
- `core/` — Shared Web3 infrastructure.
- `components/` — Reusable interface components.
- `css/` — Shared stylesheets.
- `assets/images/` — Shared image assets.
- `sdk/` — SDK resources and integration interfaces.
- `tools/` — Development and diagnostic tools.
- `docs/` — Technical documentation.

Refer to the actual source files before assuming that a module, API, or directory exists.

## Shared Infrastructure and Applications

This repository provides shared infrastructure for the JosJis ecosystem.

Application-specific functionality should remain in its relevant application repository.

Examples of application-specific functionality include:

- Dashboard pages.
- Member interfaces.
- Staking interfaces.
- Liquidity interfaces.
- Product-specific business logic.
- Application-specific transaction workflows.

Shared functionality that is required by multiple applications should be evaluated for inclusion in josjis-code.

## Language Standards

Use English for:

- Source code.
- Comments.
- Identifiers.
- Error messages.
- Console messages.
- User interface strings defined in shared code.
- Technical documentation.

## Maintenance

Keep documentation synchronized with the actual repository.

When adding a new module or directory:

1. Add the required source files.
2. Update the relevant directory README.
3. Update this documentation when necessary.
4. Verify all example paths and imports.
5. Document public APIs and dependencies.
6. Test the implementation.

Documentation must describe the current implementation, not an assumed or planned architecture.
