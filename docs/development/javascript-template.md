# JavaScript File Template

This document defines the recommended structure and development conventions for JavaScript modules in the josjis-code repository.

Use this template when creating new modules or restructuring existing modules.

## 1. File Header

Significant JavaScript modules should include a documentation header.

```javascript
/**
 * ============================================================
 * Project: josjis-code
 * File: core/example-manager.js
 * Description: Manages shared example operations.
 *
 * Responsibilities:
 * - Handle shared operations.
 * - Validate incoming data.
 * - Coordinate required modules.
 *
 * Dependencies:
 * - List actual imported modules.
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
```

Adjust the file path, description, responsibilities, dependencies, and public API to match the actual implementation.

Do not add release numbers or temporary version labels to source-code comments.

## 2. Complete JavaScript Template

```javascript
/**
 * ============================================================
 * Project: josjis-code
 * File: core/example-manager.js
 * Description: Manages shared example operations.
 *
 * Responsibilities:
 * - Handle example operations.
 * - Validate incoming data.
 *
 * Dependencies:
 * - Required project modules.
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

// ------------------------------------------------------------
// Imports
// ------------------------------------------------------------

// Import only required dependencies.

// ------------------------------------------------------------
// Constants
// ------------------------------------------------------------

const ERROR_MESSAGES = Object.freeze({
  INVALID_INPUT: "Invalid input.",
  NOT_INITIALIZED: "Module is not initialized."
});

// ------------------------------------------------------------
// Private State
// ------------------------------------------------------------

let initialized = false;

// ------------------------------------------------------------
// Private Functions
// ------------------------------------------------------------

function validateInput(value) {
  if (value === null || value === undefined) {
    throw new Error(ERROR_MESSAGES.INVALID_INPUT);
  }

  return value;
}

// ------------------------------------------------------------
// Public Functions
// ------------------------------------------------------------

export async function initialize() {
  if (initialized) {
    return true;
  }

  // Initialize required dependencies here.

  initialized = true;

  return true;
}

export async function getExample(value) {
  if (!initialized) {
    throw new Error(ERROR_MESSAGES.NOT_INITIALIZED);
  }

  const validatedValue = validateInput(value);

  return {
    success: true,
    data: validatedValue
  };
}
```

This is a structural example. Do not copy example functions or initialization state into modules that do not need them.

## 3. Imports and Dependencies

- Use JavaScript ES Modules.
- Use explicit imports and exports.
- Import only required dependencies.
- Prefer existing shared modules over duplicate implementations.
- Avoid circular dependencies.
- Verify import paths against the actual repository structure.
- Keep internal implementation details private.

## 4. Configuration

Use the central configuration system in `config/` when accessing shared application settings.

Rules:

- Use the configuration loader instead of duplicating configuration access.
- Do not hardcode shared contract addresses.
- Do not hardcode shared RPC endpoints.
- Do not duplicate network or token metadata.
- Do not store private keys, passwords, or secrets in public configuration.
- Keep ABI definitions in JavaScript modules, not JSON configuration.
- Do not silently replace missing or invalid configuration with fallback values.
- Follow the existing configuration schema and validation rules.

## 5. Core Integration

The `core/` directory contains shared Web3 infrastructure.

The aggregate entry point is:

`core/index.js`

Example:

```javascript
import {
  AppKit,
  RPC,
  Registry,
  Wallet,
  Token,
  Data,
  Transaction,
  Error
} from "../core/index.js";
```

For selective imports, use the relevant public entry point from `core/public/`.

Example:

```javascript
import { Registry } from "../core/public/registry.js";
import { RPC } from "../core/public/rpc.js";
```

Adjust relative paths according to the location of the importing file.

### Core Integration Rules

- Import only the Core services required by the module.
- Reuse existing Core APIs.
- Do not create duplicate AppKit instances.
- Do not create independent wallet or RPC managers.
- Do not duplicate transaction infrastructure.
- Avoid importing the aggregate `core/index.js` from internal Core modules.
- Avoid circular dependencies.
- Keep application-specific business logic outside shared Core modules.
- Do not assume an API is available until its implementation and exports have been verified.

## 6. Function Design

- Use descriptive camelCase function names.
- Give each function a clear responsibility.
- Validate external input.
- Return predictable data structures.
- Use `async/await` for asynchronous operations where appropriate.
- Avoid unnecessarily large functions.
- Avoid hidden side effects.
- Document non-obvious behavior.

## 7. State Management

- Keep module-specific state private.
- Avoid unnecessary global variables.
- Prevent duplicate asynchronous operations where necessary.
- Handle stale asynchronous responses.
- Invalidate cached data when underlying state changes.
- Avoid introducing state that duplicates an existing shared manager.

## 8. Error Handling

- Use meaningful error messages.
- Preserve useful error context.
- Reuse the shared Core error architecture where applicable.
- Do not silently ignore unexpected errors.
- Do not expose private information in logs.
- Distinguish user rejection, network failure, validation failure, and unexpected errors where applicable.
- Do not report an operation as successful before its success conditions are met.

## 9. Public API

- Export only functions and values intended for external use.
- Keep internal helper functions private.
- Use consistent named exports.
- Use default exports only when they fit the module's established API.
- Preserve existing public exports when possible.
- Check dependent modules before changing an existing API.
- Document public API changes.

## 10. Testing and Validation

Before considering a JavaScript module complete:

1. Verify all import paths.
2. Verify all exported names.
3. Check for circular dependencies.
4. Check for unused imports and variables.
5. Validate configuration access.
6. Test expected input and invalid input.
7. Test asynchronous success and failure cases.
8. Check compatibility with existing consumers.
9. Run relevant diagnostics and tests.

Do not claim that a module has passed testing unless the tests have actually been executed.

## 11. Final Checklist

- [ ] File path matches the repository structure.
- [ ] File header accurately describes the implementation.
- [ ] Source code uses English.
- [ ] Imports are necessary and valid.
- [ ] No unnecessary duplicate infrastructure exists.
- [ ] Configuration uses the central system where applicable.
- [ ] Input validation is appropriate.
- [ ] Error handling is consistent.
- [ ] Public API matches actual exports.
- [ ] Existing consumers remain compatible.
- [ ] Relevant tests have been executed.
- [ ] Documentation is updated when necessary.
