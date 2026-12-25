# josjis-code Documentation

This directory contains technical documentation, repository guidance, and development standards for the JosJis shared infrastructure repository.

## Development Documentation

| Document | Purpose |
|---|---|
| [Development Guide](development/README.md) | Development workflow and engineering principles. |
| [Coding Standards](development/coding-standards.md) | Coding conventions, architecture rules, and security requirements. |
| [JavaScript Template](development/javascript-template.md) | Standard structure for JavaScript modules. |
| [HTML Template](development/html-template.md) | Standard structure for HTML pages. |
| [CSS Template](development/css-template.md) | Standard structure for CSS stylesheets. |

## Directory Guides

- [Assets](../assets/README.md)
- [Images](../assets/images/README.md)
- [Components](../components/README.md)
- [Central Configuration](../config/README.md)
- [Core Infrastructure](../core/README.md)
- [Core Public Entry Points](../core/public/README.md)
- [Core Registry](../core/registry/README.md)
- [Core RPC](../core/rpc/README.md)
- [Core Wallet](../core/wallet/README.md)
- [Core Token](../core/token/README.md)
- [Core Data](../core/data/README.md)
- [Core Transactions](../core/transaction/README.md)
- [Core Error Handling](../core/error/README.md)
- [Shared Stylesheets](../css/README.md)
- [SDK](../sdk/README.md)
- [Developer Tools](../tools/README.md)

## Repository Responsibilities

| Directory | Responsibility |
|---|---|
| `config/` | Central public configuration and validation. |
| `core/` | Shared Web3 infrastructure and service architecture. |
| `components/` | Reusable interface components. |
| `css/` | Shared stylesheets. |
| `assets/` | Shared static resources. |
| `sdk/` | SDK resources and integration interfaces. |
| `tools/` | Development and diagnostic utilities. |
| `docs/` | Technical documentation and development standards. |

## Architecture Principles

1. Centralized configuration.
2. Modular and reusable architecture.
3. Shared Core infrastructure.
4. No unnecessary duplicate implementations.
5. Security-first development.
6. Backward compatibility.
7. Accurate and maintainable documentation.

## Ecosystem Integration

JosJis applications should reuse shared infrastructure from this repository where appropriate. Application-specific pages, business logic, and product features should remain in their respective application repositories.

This repository is the shared infrastructure layer, not the implementation home for every application or product.

## Documentation Accuracy

Directory guides distinguish intended responsibilities from implemented functionality. Empty placeholder files must not be presented as working APIs.

Verify source files, exports, dependencies, and tests before relying on a documented module. Update the relevant README whenever directory structure, implementation status, or public APIs change.
