# Shared Assets

The `assets/` directory contains static resources shared by the josjis-code repository and its consuming applications.

## Contents

- `images/` — Shared brand and token image resources.

## Usage Guidelines

- Keep reusable static resources here when they are genuinely shared across applications.
- Use descriptive, lowercase, hyphenated filenames.
- Prefer optimized image formats and reasonable file sizes.
- Preserve original source assets when optimization would otherwise be destructive.
- Do not store secrets, private user data, or temporary build output here.
- Reference assets using paths that match the deployed repository structure.

Add a directory-specific README when a new asset category requires its own conventions.
