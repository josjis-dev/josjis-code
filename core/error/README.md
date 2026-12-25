# Core Error Handling

The `error/` directory provides shared error classification, normalization, logging, and runtime monitoring.

## Modules

| File | Responsibility |
|---|---|
| `error-classifier.js` | Classifies errors by category and likely cause. |
| `error-constants.js` | Defines shared error codes and constants. |
| `error-logger.js` | Provides consistent error logging. |
| `error-normalizer.js` | Normalizes errors into predictable structures. |
| `runtime-error-monitor.js` | Monitors supported runtime errors. |

The public facade is `../error-manager.js`.

## Guidelines

- Preserve useful error context when normalizing errors.
- Distinguish validation, network, provider, user-rejection, and unexpected errors where appropriate.
- Never log secrets, private keys, seed phrases, or sensitive signing data.
- Keep public error codes and normalized shapes stable.
- Do not silently swallow unexpected failures.
- Document monitoring scope and public return shapes.
