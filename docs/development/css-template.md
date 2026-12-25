
## 6. `docs/development/css-template.md`

```markdown
# CSS Template

Use this template when creating or restructuring stylesheets for the JosJis ecosystem.

## 1. File Header

Every significant stylesheet should include a documentation header.

Example:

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

The documented file path and dependencies must match the actual implementation.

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

/* ------------------------------------------------------------
   Responsive Layout
------------------------------------------------------------ */

@media (max-width: 768px) {
  .example-container {
    gap: 12px;
  }
}
