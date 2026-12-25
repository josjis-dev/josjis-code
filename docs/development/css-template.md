# CSS Template

This document defines the recommended structure and conventions for CSS stylesheets in the josjis-code repository and the wider JosJis ecosystem.

## 1. File Header

Significant stylesheets should include a documentation header.

```css
/*
 * ============================================================
 * Project: josjis-code
 * File: css/example.css
 * Description: Styles for the example component.
 *
 * Responsibilities:
 * - Define component layout.
 * - Define component appearance.
 * - Maintain responsive behavior.
 *
 * Dependencies:
 * - List actual shared stylesheets.
 * ============================================================
 */
```

The documented file path, description, and dependencies must match the actual implementation.

## 2. Complete CSS Template

```css
/*
 * ============================================================
 * Project: josjis-code
 * File: css/example.css
 * Description: Styles for the example component.
 *
 * Responsibilities:
 * - Define component layout.
 * - Define component appearance.
 * - Maintain responsive behavior.
 *
 * Dependencies:
 * - Shared layout styles.
 * ============================================================
 */

/* ------------------------------------------------------------
   Component Layout
------------------------------------------------------------ */

.example-container {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* ------------------------------------------------------------
   Component Elements
------------------------------------------------------------ */

.example-title {
  font-size: 1.25rem;
  font-weight: 600;
}

.example-description {
  line-height: 1.6;
}

/* ------------------------------------------------------------
   Responsive Layout
------------------------------------------------------------ */

@media (max-width: 768px) {
  .example-container {
    gap: 12px;
  }
}
```

This is a structural example. Replace the selectors and declarations with styles required by the actual component.

## 3. Naming Conventions

- Use lowercase kebab-case for CSS class names.
- Use descriptive names based on component responsibilities.
- Avoid unclear abbreviations.
- Avoid unnecessary ID selectors for styling.
- Keep naming consistent with existing shared components.

Examples:

```css
.site-header {}
.page-container {}
.wallet-connect-button {}
.token-balance-card {}
```

## 4. Organization

Group styles by responsibility.

Recommended order:

1. File documentation.
2. Component layout.
3. Component elements.
4. Component states.
5. Utility classes, when required.
6. Responsive rules.

Keep related declarations together.

Avoid placing unrelated component styles in the same section.

## 5. Shared CSS Responsibilities

The `css/` directory in josjis-code contains shared stylesheet resources.

Use shared CSS for reusable styles, such as:

- Common layout rules.
- Shared page structure.
- Reusable containers.
- Common typography.
- Shared interface elements.

Application-specific styles should remain in their respective application repositories unless they are intentionally promoted to shared infrastructure.

Do not assume that a shared CSS class or design token exists until it has been defined in the actual stylesheet.

## 6. Selectors and Specificity

- Avoid unnecessary global selectors.
- Prefer reusable component classes.
- Avoid overly specific selectors.
- Avoid excessive use of `!important`.
- Prevent component styles from affecting unrelated pages.
- Avoid styling elements through deeply nested selectors when a component class is sufficient.

## 7. Responsive Design

- Support mobile and desktop layouts.
- Use flexible layouts where appropriate.
- Avoid fixed dimensions that cause overflow.
- Use media queries when layout changes are necessary.
- Keep responsive rules organized.
- Test common viewport sizes.

Example:

```css
@media (max-width: 768px) {
  .example-container {
    padding: 12px;
  }
}
```

## 8. Maintainability

- Use consistent formatting.
- Remove unused styles when safe.
- Avoid unnecessary overrides.
- Keep comments concise and relevant.
- Reuse existing shared styles.
- Avoid duplicating design rules.
- Do not add temporary version labels to comments.

## 9. Final Checklist

- [ ] File header is accurate.
- [ ] Filename follows kebab-case.
- [ ] Class names follow kebab-case.
- [ ] Styles are grouped logically.
- [ ] Existing shared styles are reused where appropriate.
- [ ] No unnecessary global selectors.
- [ ] No excessive `!important`.
- [ ] Responsive behavior is considered.
- [ ] Unrelated pages are not affected.
- [ ] Unused styles are removed when appropriate.
- [ ] Relevant layouts have been tested.
