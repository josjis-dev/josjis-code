# Developer Tools

The `tools/` directory contains development utilities that support maintenance, diagnostics, and validation of the josjis-code repository.

## Current Structure

```text
tools/
├── README.md
└── diagnostics/
    └── system-diagnostic.js
```

## Current Tools

| Path | Purpose |
|---|---|
| `diagnostics/system-diagnostic.js` | Runs supported system and integration diagnostics. |

No tool files are currently located directly in the root of `tools/`. The active diagnostic utility is maintained in the `diagnostics/` subdirectory.

## Intended Scope

Additional tools may include:

- Repository diagnostics.
- Configuration validation.
- Integration checks.
- Development-time verification scripts.

## Guidelines

- Keep tools focused and safe to run.
- Document prerequisites and execution commands.
- Do not embed credentials, private keys, or secrets.
- Avoid destructive operations unless explicitly requested and clearly guarded.
- Report only checks that were actually executed.
- Keep diagnostic output actionable and avoid exposing sensitive values.
- Update this document when tool names, paths, or behavior change.
