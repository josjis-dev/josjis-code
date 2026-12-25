# Developer Tools

The `tools/` directory is intended for development utilities that support maintenance, diagnostics, and validation of the josjis-code repository.

## Intended Scope

Tools may include:

- Repository diagnostics.
- Configuration validation.
- Integration checks.
- Development-time verification scripts.

## Current Status

No tool files are currently present directly in this directory. Check nested directories and the repository tree for the actual location of individual tools.

## Guidelines

- Keep tools focused and safe to run.
- Document prerequisites and execution commands.
- Do not embed credentials, private keys, or secrets.
- Avoid destructive operations unless explicitly requested and clearly guarded.
- Report only checks that were actually executed.
- Keep diagnostic output actionable and avoid exposing sensitive values.
- Update documentation when tool names, paths, or behavior change.
