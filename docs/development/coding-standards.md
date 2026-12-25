# josjis-code Coding Standards

## 1. Purpose

This document defines coding standards, architectural principles, naming conventions, and development practices for the josjis-code repository.

The objectives are:

- Maintain consistent code quality.
- Keep shared infrastructure modular and maintainable.
- Prevent duplicated logic and configuration.
- Preserve compatibility between applications.
- Improve security and reliability.
- Simplify debugging, testing, and maintenance.

## 2. General Development Principles

All development must follow these principles:

1. Keep code simple, readable, and maintainable.
2. Follow the existing repository architecture.
3. Reuse existing modules before creating new implementations.
4. Avoid duplicated functions, configuration, and dependencies.
5. Preserve existing functionality unless a change is explicitly required.
6. Validate external input.
7. Handle errors explicitly and consistently.
8. Avoid silent fallbacks that hide configuration or runtime errors.
9. Keep modules focused on a single responsibility.
10. Document important architectural decisions.

## 3. Language Standards

Use English for all source code and technical documentation.

This applies to:

- Comments and documentation inside source files.
- Function and variable names.
- Class and module names.
- Error messages.
- Console messages.
- User interface strings.
- Internal identifiers.
- README files and development guides.

## 4. Naming Conventions

| Element | Convention | Example |
|---|---|---|
| Repository | lowercase | `josjis-code` |
| Folder | lowercase | `components` |
| JavaScript file | kebab-case | `config-loader.js` |
| CSS file | kebab-case | `shared-layout.css` |
| HTML file | lowercase | `index.html` |
| Function | camelCase | `getConfig()` |
| Variable | camelCase | `walletAddress` |
| Constant | UPPER_SNAKE_CASE | `DEFAULT_CHAIN_ID` |
| Class | PascalCase | `WalletManager` |
| CSS class | kebab-case | `wallet-container` |

Official token symbols and external protocol identifiers must retain their exact established spelling.

Do not rename existing public files or exports without checking their consumers.

## 5. File Documentation

Every significant source file should include a documentation header.

The header should describe:

- Project name.
- File path.
- Purpose.
- Main responsibilities.
- Dependencies.
- Public API, when applicable.

Example:

/**
 * ============================================================
 * Project: josjis-code
 * File: core/example-manager.js
 * Description: Manages shared example operations.
 *
 * Responsibilities:
 * - Handle shared operations.
 * - Validate incoming data.
 *
 * Dependencies:
 * - Required shared modules.
 *
 * Public API:
 * - initialize()
 * - getExample()
 *
 * Architecture:
 * - ES Module
 * - Shared infrastructure
 * ============================================================
 */

The documented path must match the actual repository location.

Do not add release numbers or temporary version labels to source-code comments.

## 6. Configuration Management

### 6.1 Central Configuration

Shared public configuration must be maintained through the configuration system in `config/`.

The main configuration file is:

`config/app-config.json`

Use the configuration loader to access shared configuration.

Do not create independent configuration sources for values that are already centrally managed.

### 6.2 Configuration Values

The following values should use central configuration whenever applicable:

- Network settings.
- Chain identifiers.
- RPC endpoints.
- Contract addresses.
- Token metadata.
- Token decimals.
- Explorer URLs.
- Application dependencies.
- Public application URLs.
- Shared protocol settings.

### 6.3 Configuration Restrictions

- Do not hardcode shared contract addresses.
- Do not hardcode network endpoints when central configuration provides them.
- Do not silently replace missing or invalid addresses.
- Do not duplicate shared configuration.
- Do not store private keys, seed phrases, or secrets in public configuration.
- Do not put ABI definitions inside JSON configuration.
- Do not bypass configuration validation.

Configuration changes must remain compatible with the existing loader and validation rules.

## 7. Core Architecture

The `core/` directory contains shared Web3 infrastructure for JosJis applications.

Core is responsible for reusable blockchain services, not application-specific page behavior.

### 7.1 Core Responsibilities

Core provides shared services for:

- AppKit lifecycle and wallet connection.
- RPC provider management.
- Network and contract registry.
- Wallet state management.
- Token information and balances.
- Shared blockchain data.
- Transaction execution.
- Error normalization and diagnostics.

### 7.2 Core Usage Rules

1. Reuse existing Core modules.
2. Do not create duplicate AppKit instances.
3. Do not create independent wallet session managers.
4. Do not create duplicate RPC managers.
5. Do not duplicate transaction infrastructure.
6. Validate network information before blockchain transactions.
7. Keep shared blockchain logic inside Core.
8. Keep application-specific business logic outside Core.
9. Use documented public entry points.
10. Avoid circular dependencies.

### 7.3 Public API Compatibility

The aggregate Core entry point and selective public entry points must preserve their documented exports.

Before changing a public API:

1. Inspect existing imports.
2. Identify affected applications.
3. Check dependent modules.
4. Document breaking changes.
5. Provide migration guidance when necessary.

## 8. JavaScript Standards

### 8.1 Module Structure

- Use JavaScript ES Modules.
- Prefer explicit imports and exports.
- Import only required dependencies.
- Keep internal helpers private.
- Avoid unnecessary global state.
- Avoid circular dependencies.

### 8.2 Function Design

- Use descriptive camelCase names.
- Give each function a clear responsibility.
- Validate external input.
- Return predictable data structures.
- Use `async/await` for asynchronous operations where appropriate.
- Avoid unnecessarily large functions.

### 8.3 Error Handling

- Do not silently ignore unexpected errors.
- Preserve useful error context.
- Reuse the shared Core error architecture where applicable.
- Avoid exposing sensitive information in logs.
- Use meaningful and consistent error messages.
- Do not report an operation as successful before its success requirements are met.

### 8.4 Asynchronous Operations

- Prevent duplicate requests where appropriate.
- Handle stale asynchronous responses.
- Apply suitable timeout and retry policies.
- Avoid uncontrolled concurrent requests.
- Invalidate cached data when underlying state changes.

## 9. Shared Components

The `components/` directory contains reusable interface components.

Rules:

- Keep components focused on reusable responsibilities.
- Avoid application-specific business logic in shared components.
- Avoid duplicating header, footer, or common interface implementations.
- Use centralized configuration for shared links and settings.
- Keep component styles consistent with shared CSS.
- Preserve existing component interfaces where possible.
- Document required target elements and initialization behavior.

Application-specific interface elements should remain in their respective application repositories unless they are genuinely reusable.

## 10. HTML Standards

- Use semantic HTML elements.
- Include appropriate document metadata.
- Use unique and descriptive element IDs.
- Keep application logic outside HTML.
- Load JavaScript through ES module scripts where appropriate.
- Reuse shared components when required.
- Avoid duplicating shared interface implementations.
- Preserve accessibility and responsive behavior.
- Verify all relative file paths.

## 11. CSS Standards

- Use kebab-case for CSS classes.
- Keep styles organized by responsibility.
- Reuse shared styles where appropriate.
- Avoid unnecessary global selectors.
- Avoid excessive use of `!important`.
- Support responsive layouts.
- Prevent component styles from unintentionally affecting unrelated pages.
- Keep shared layout styles centralized.
- Avoid duplicating existing design tokens and layout rules.

## 12. Web3 and Transaction Standards

All shared blockchain operations must follow the established Core architecture.

### Read Operations

- Use the shared RPC infrastructure.
- Validate network and contract information.
- Handle unavailable RPC endpoints.
- Avoid unnecessary repeated requests.
- Use caching where appropriate.

### Write Operations

- Validate wallet connection.
- Validate the selected network.
- Validate contract addresses and transaction parameters.
- Obtain a signer through the approved wallet transaction flow.
- Handle user rejection and transaction errors.
- Track transaction confirmation where required.

Never use a read-only RPC provider as a substitute for a connected wallet signer.

Never assume that a submitted transaction has succeeded.

## 13. Security and Privacy

All code must follow basic security principles.

- Never commit private keys, seed phrases, passwords, or API secrets.
- Never expose sensitive wallet information.
- Validate data received from external sources.
- Avoid unsafe HTML injection.
- Do not trust client-side validation as a replacement for contract-level validation.
- Use HTTPS for external application resources.
- Keep dependencies and external integrations controlled.
- Review permissions before introducing new external services.

## 14. Assets and Resources

Shared assets belong in their appropriate directories.

Examples:

- `assets/images/` — Shared image assets.
- `css/` — Shared stylesheets.
- `components/` — Reusable interface components.
- `sdk/` — Shared SDK resources.

Do not duplicate the same asset unnecessarily.

Use descriptive, lowercase, and consistent filenames.

## 15. Documentation Standards

Documentation belongs in `docs/`.

Update documentation when:

- A public API changes.
- A module is added or removed.
- A configuration structure changes.
- An architectural responsibility changes.
- An integration procedure changes.
- An important security requirement changes.

Keep documentation consistent with the actual implementation.

Do not document planned functionality as if it were already implemented.

## 16. Testing and Validation

Changes should be validated before merging or releasing.

Recommended checks:

1. Verify import and export paths.
2. Check for missing dependencies.
3. Check for duplicated implementations.
4. Validate configuration compatibility.
5. Test affected Core functionality.
6. Test wallet and network behavior when applicable.
7. Test blockchain read operations when applicable.
8. Test transaction success and failure scenarios when applicable.
9. Test responsive layouts when UI files change.
10. Run relevant automated tests and diagnostics.

Do not claim that code has passed testing unless the tests have actually been executed.

## 17. Change Management

Before modifying an existing file:

1. Inspect the current implementation.
2. Identify its dependencies and consumers.
3. Understand its responsibilities.
4. Preserve existing public APIs where possible.
5. Identify possible integration impacts.
6. Implement only the required changes.
7. Validate affected functionality.
8. Update documentation when necessary.

Avoid replacing working implementations with incomplete or unverified alternatives.

## 18. Git Standards

Use clear and descriptive commit messages.

Recommended prefixes:

| Prefix | Purpose |
|---|---|
| `feat` | New functionality |
| `fix` | Bug fixes |
| `refactor` | Internal restructuring |
| `docs` | Documentation changes |
| `style` | Formatting and styling |
| `test` | Testing changes |
| `chore` | Maintenance |
| `security` | Security improvements |

Examples:

- `feat: add shared configuration validation`
- `fix: handle rpc provider failure`
- `refactor: modularize token registry`
- `docs: update development standards`
- `test: add core integration checks`

## 19. Final Development Checklist

Before considering a change complete:

- [ ] File path and naming follow repository standards.
- [ ] File documentation is accurate.
- [ ] Source code uses English.
- [ ] Existing shared modules are reused where applicable.
- [ ] No unnecessary duplicate configuration exists.
- [ ] No duplicate infrastructure has been introduced.
- [ ] Input validation is appropriate.
- [ ] Error handling is consistent.
- [ ] Existing public APIs remain compatible.
- [ ] Relevant tests have been executed.
- [ ] Documentation is updated when necessary.
- [ ] No secrets or sensitive credentials are exposed.

---

josjis — One token. One community. Many possibilities.
