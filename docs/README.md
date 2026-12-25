# josjis-code Documentation

Welcome to the josjis-code documentation.

This repository provides shared infrastructure, reusable components, development resources, and tools for the JosJis ecosystem.

## Documentation

### Development

| Document | Description |
|---|---|
| [Development Guide](development/README.md) | Development workflow and repository architecture. |
| [Coding Standards](development/coding-standards.md) | Coding conventions, architecture rules, and security requirements. |
| [JavaScript Template](development/javascript-template.md) | Standard structure for JavaScript modules. |
| [HTML Template](development/html-template.md) | Standard structure for HTML pages. |
| [CSS Template](development/css-template.md) | Standard structure for CSS stylesheets. |

## Repository Responsibilities

| Directory | Responsibility |
|---|---|
| `config/` | Central public configuration and validation. |
| `core/` | Shared Web3 infrastructure and services. |
| `components/` | Reusable interface components. |
| `css/` | Shared styles and layout rules. |
| `assets/images/` | Shared image assets. |
| `sdk/` | Shared SDK interfaces and integration resources. |
| `tools/` | Development and diagnostic utilities. |
| `docs/` | Technical documentation and development standards. |

## Architecture Principles

The repository follows these principles:

1. Centralized configuration.
2. Modular and reusable architecture.
3. Shared Core infrastructure.
4. No unnecessary duplicate implementations.
5. Security-first development.
6. Backward compatibility.
7. Accurate and maintainable documentation.

## Ecosystem Integration

JosJis applications should reuse shared infrastructure from this repository where appropriate.

Application-specific pages, business logic, and product features should remain in their respective application repositories.

Examples include dashboards, staking interfaces, liquidity applications, and other product-specific features.

## Important

This repository is the shared infrastructure layer of the JosJis ecosystem.

It is not intended to contain every application or product implementation.

All documentation must reflect the actual repository structure and implemented functionality.
