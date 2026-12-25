# Shared Stylesheets

The `css/` directory contains stylesheets intended for reuse across JosJis applications.

## Current Files

| File | Intended responsibility |
|---|---|
| `style.css` | Shared base styles and common visual rules. |
| `shared-layout.css` | Shared page layout, header, footer, and structural styles. |

## Guidelines

- Reuse shared styles instead of duplicating common layout rules.
- Keep application-specific styling in the relevant application when it is not reusable.
- Use clear and consistent class naming.
- Avoid broad selectors that unintentionally affect unrelated applications.
- Keep responsive behavior and accessibility in mind.
- Avoid unnecessary overrides and duplicated declarations.
- Keep CSS source and comments in English.

Check stylesheet contents before relying on a particular class or custom property. This README describes intended roles, not a guarantee that every style is implemented.
