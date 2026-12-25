# Core Error Handling

The `error/` directory is intended to provide shared error classification, normalization, logging, and runtime monitoring.

## Planned Modules

| File | Intended responsibility |
|---|---|
| `error-classifier.js` | Classify errors by category and likely cause. |
| `error-constants.js` | Define shared error codes and constants. |
| `error-logger.js` | Provide consistent error logging. |
| `error-normalizer.js` | Normalize errors into predictable structures. |
| `runtime-error-monitor.js` | Monitor supported runtime errors. |

## Implementation Status

The JavaScript files currently listed here are empty placeholders. No error codes, export names, or runtime behavior should be assumed until implementation and tests are available.

## Guidelines

- Preserve useful error context when normalizing errors.
- Distinguish validation, network, provider, user-rejection, and unexpected errors where appropriate.
- Avoid logging secrets, private account data, or sensitive transaction payloads.
- Use stable error codes for documented public behavior.
- Do not silently swallow unexpected failures.
- Document normalized error shapes and monitoring scope.
