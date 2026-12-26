# josjis-code

Shared Technology Infrastructure for the JosJis Ecosystem.

[Website](https://code.josjis.dev/) · [Main Website](https://josjis.dev/) · [Documentation](https://docs.josjis.dev/) · [GitHub](https://github.com/josjis-dev/josjis-code)

---

## Overview

josjis-code is the shared technology infrastructure repository for the JosJis ecosystem.

It provides a centralized foundation for reusable Web3 modules, configuration, interface components, stylesheets, developer tools, and technical documentation.

Its main objectives are:

- Centralize shared Web3 infrastructure.
- Reduce duplicated code across applications.
- Maintain consistent configuration and integration patterns.
- Improve maintainability and development efficiency.
- Support independent application development.
- Establish a reusable technical foundation for future products.

## Repository Structure

```text
josjis-code/
├── .github/
│   └── workflows/
│       ├── ci.yml
│       └── update-tree.yml
├── assets/
│   ├── README.md
│   └── images/
│       ├── README.md
│       ├── josjis-logo-circle.png
│       ├── josjis-logo.jpg
│       ├── pol-logo.png
│       └── usdt0-logo.png
├── components/
│   ├── README.md
│   ├── components.js
│   ├── footer.js
│   └── header.js
├── config/
│   ├── README.md
│   ├── app-config.json
│   ├── version.json
│   ├── config-loader.js
│   ├── config-schema.js
│   ├── config-utils.js
│   ├── config-validator.js
│   └── validators/
├── core/
│   ├── README.md
│   ├── index.js
│   ├── appkit-manager.js
│   ├── contract-registry.js
│   ├── data-manager.js
│   ├── error-manager.js
│   ├── rpc-manager.js
│   ├── token-manager.js
│   ├── transaction-manager.js
│   ├── wallet-manager.js
│   ├── public/
│   ├── registry/
│   ├── error/
│   ├── rpc/
│   ├── token/
│   ├── data/
│   ├── wallet/
│   └── transaction/
├── css/
│   ├── README.md
│   ├── shared-layout.css
│   └── style.css
├── docs/
│   ├── README.md
│   └── development/
│       ├── README.md
│       ├── coding-standards.md
│       ├── css-template.md
│       ├── html-template.md
│       └── javascript-template.md
├── scripts/
│   ├── check-js-syntax.js
│   ├── check-local-imports.js
│   ├── check-asset-references.js
│   └── validate-config.js
├── tests/
│   ├── asset-references.test.js
│   ├── components-security.test.js
│   ├── config.test.js
│   └── core-public-api.test.js
├── package.json
├── sdk/
│   └── README.md
├── tools/
│   ├── README.md
│   └── diagnostics/
│       └── system-diagnostic.js
├── CNAME
├── README.md
├── TREE.md
└── index.html
```

The detailed, automatically generated directory listing is maintained in [TREE.md](TREE.md). This overview highlights the main repository areas; check the actual files before relying on a module or API.

## Core Architecture

The Core layer provides shared infrastructure for the JosJis ecosystem.

| Module | Responsibility |
|---|---|
| AppKit | Wallet connection lifecycle |
| RPC | Blockchain provider management |
| Registry | Network, token, contract, and protocol registration |
| Wallet | Wallet and account management |
| Token | Token information and balance operations |
| Data | Shared blockchain data retrieval |
| Transaction | Transaction preparation and execution |
| Error | Error classification, normalization, and monitoring |

Core modules should remain modular and focused on their respective responsibilities. Applications should import only the services they require.

### Public Entry Points

The `core/public/` directory provides selective entry points for shared Core functionality. The aggregate entry point is `core/index.js`.

Use documented exports and verify the actual implementation before integrating a module.

## Central Configuration

The `config/` directory provides the shared configuration system.

Its responsibilities include:

- Application configuration.
- Network and chain settings.
- Contract metadata.
- Token metadata.
- Dependency settings.
- Configuration validation.
- Configuration utilities.

Shared configuration should not be unnecessarily duplicated across application repositories. Private keys, seed phrases, passwords, and other secrets must never be stored in public configuration files. ABI definitions belong in JavaScript modules rather than JSON configuration.

## Shared Components and Styles

The `components/` directory contains reusable interface components. The `css/` directory contains shared stylesheets. The `assets/images/` directory contains shared image resources.

Shared components and styles should be reused when their implementations support the target application. Application-specific presentation and business logic should remain in their respective application repositories unless they are suitable for wider reuse.

## Developer Tools

The `tools/` directory contains development utilities and diagnostic resources. The current system diagnostic is located at `tools/diagnostics/system-diagnostic.js`.

Diagnostic results must reflect tests that have actually been executed.

## Automated Quality Checks

The repository includes a dependency-free Node.js quality-check suite. Node.js 22 or later is recommended.

Run the complete local quality pipeline:

```bash
npm run ci
```

The pipeline runs:

| Check | Command | Coverage |
|---|---|---|
| JavaScript syntax | `npm run check:syntax` | Parses every repository JavaScript file with Node.js |
| Local imports | `npm run check:imports` | Checks relative static and literal dynamic imports for missing local files |
| Local assets | `npm run check:assets` | Checks quoted and unquoted HTML URL attributes, `srcset` candidates, and CSS asset references |
| Configuration | `npm run check:config` | Parses and validates the central configuration and version metadata |
| Regression tests | `npm test` | Tests configuration and RPC runtime limits, Core public API contracts, DOM attribute safety, and HTML/CSS asset validation |

GitHub Actions runs the same pipeline for pull requests and pushes to `main`. The workflow is separate from the repository-tree generator.

Shared DOM components reject active document elements, inline event-handler attributes, iframe srcdoc, non-string URL attribute values, and executable URL schemes in URL-bearing attributes. The asset checker covers quoted and unquoted HTML URL attributes, `srcset` candidates, and CSS `url()` and `@import` references. These checks are automated safeguards, not a complete security audit or a substitute for browser-based wallet, transaction, live RPC failover, or production-load testing. The existing browser diagnostics remain available:

- [Core Test](https://code.josjis.dev/core-test.html)
- [Core Integration Test](https://code.josjis.dev/core-integration-test.html)
- [Core Stress Test](https://code.josjis.dev/core-stress-test.html)


## SDK

The `sdk/` directory is reserved for shared SDK resources and integration interfaces. It currently contains documentation only; no SDK package, client, or public SDK API is implemented.

Only documented and implemented APIs should be treated as available for external applications.

## Application Integration

JosJis applications can consume shared infrastructure from this repository.

Example of a selective module import:

```javascript
import { Registry } from
  "https://code.josjis.dev/core/public/registry.js";
```

This is an example URL. Successful integration depends on the deployed file, its exports, dependencies, and browser compatibility.

Before publishing an integration, verify:

1. The module exists.
2. The module is accessible over HTTPS.
3. Its imports resolve correctly.
4. Its public API is documented.
5. Its dependencies are available.
6. The target application is compatible.

Do not depend on internal implementation files when a public entry point is available.

## JosJis Ecosystem

josjis-code is intended to support shared infrastructure across the JosJis ecosystem.

| Project | Website | Purpose |
|---|---|---|
| josjis | [josjis.dev](https://josjis.dev/) | Main ecosystem website |
| josjis-app | [app.josjis.dev](https://app.josjis.dev/) | Application dashboard |
| josjis-staking | [staking.josjis.dev](https://staking.josjis.dev/) | Staking platform |
| josjis-liquidity | [liquidity.josjis.dev](https://liquidity.josjis.dev/) | Liquidity platform |
| josjis-wealth | [wealth.josjis.dev](https://wealth.josjis.dev/) | Digital asset wealth platform |
| josjis-docs | [docs.josjis.dev](https://docs.josjis.dev/) | Documentation |

The table describes ecosystem projects and their intended roles. It does not guarantee that every listed product or feature is fully implemented.

## Development Principles

### Modular Architecture

Each module should have a clearly defined responsibility and avoid unnecessary dependencies.

### Centralized Configuration

Shared settings should be managed centrally to reduce duplication and inconsistencies.

### Reusable Infrastructure

Applications should reuse existing shared services instead of creating duplicate implementations.

### Security First

Security must be considered throughout development, integration, and maintenance.

### Controlled Versioning

Changes to shared modules should be reviewed and released through controlled updates.

### Backward Compatibility

Updates should consider existing applications and avoid breaking integrations without a migration plan.

### Documentation Accuracy

Documentation must describe actual implementations, available APIs, and verified integration procedures.

## Security

All development must follow these principles:

- Never expose private keys, seed phrases, passwords, or API secrets.
- Validate external input and configuration values.
- Review dependencies before integration.
- Avoid hardcoded shared configuration.
- Use HTTPS for deployed resources.
- Test changes before deployment.
- Review smart contract integrations carefully.
- Avoid exposing sensitive information in logs.

## Development Documentation

Read the development documentation before creating or modifying shared modules.

- [Development Guide](docs/development/README.md)
- [Coding Standards](docs/development/coding-standards.md)
- [JavaScript Template](docs/development/javascript-template.md)
- [HTML Template](docs/development/html-template.md)
- [CSS Template](docs/development/css-template.md)

## Contributions and Usage

josjis-code is maintained as shared infrastructure for the JosJis ecosystem.

Repository access and contribution permissions are controlled by the repository owner. External contributions and code usage require appropriate authorization.

Submitting code does not automatically grant ownership or licensing rights over the project.

## Copyright and License

Copyright © 2026 JosJis. All rights reserved.

Unless expressly authorized in writing, no license or permission is granted to copy, modify, distribute, sublicense, or commercially use the original source code in this repository.

Public availability on GitHub does not place this project in the public domain or grant open-source usage rights.

Third-party dependencies remain subject to their respective licenses and terms.

## Official Links

- Website: https://josjis.dev/
- Infrastructure: https://code.josjis.dev/
- Documentation: https://docs.josjis.dev/
- GitHub: https://github.com/josjis-dev/josjis-code
- Telegram: https://t.me/josjis_token

---

josjis

One token. One community. Many possibilities.
