# HTML Template

This document defines a standard HTML structure for pages in the JosJis ecosystem.

Use this template as a starting point when creating a new page. Adjust all paths, metadata, stylesheets, and scripts according to the actual application repository.

## 1. Complete HTML Template

```html
<!--
  ============================================================
  Project: josjis
  File: example/index.html
  Description: Example application page.

  Responsibilities:
  - Define the page structure.
  - Load required stylesheets.
  - Load the page JavaScript entry point.

  Dependencies:
  - Shared infrastructure where required.
  - Page-specific styles and scripts.
  ============================================================
-->

<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">

  <meta
    name="description"
    content="Describe the purpose of this page."
  >

  <meta name="theme-color" content="#0c0914">

  <title>Page Title | josjis</title>

  <!-- Shared Styles -->
  <link rel="stylesheet" href="./assets/css/shared-layout.css">

  <!-- Page Styles -->
  <link rel="stylesheet" href="./assets/css/page.css">
</head>

<body>
  <!-- Shared Header -->
  <header id="site-header">
    <!-- Header content or component target -->
  </header>

  <!-- Main Content -->
  <main class="page-container">
    <section class="page-section">
      <h1>Page Title</h1>
      <p>Page content goes here.</p>
    </section>
  </main>

  <!-- Shared Footer -->
  <footer id="site-footer">
    <!-- Footer content or component target -->
  </footer>

  <!-- Page Entry Point -->
  <script type="module" src="./assets/js/page.js"></script>
</body>
</html>
```

The paths above are examples. Replace them with paths that exist in the target application.

## 2. Document Requirements

Every HTML page should:

- Use `<!DOCTYPE html>`.
- Set the document language using the `lang` attribute.
- Include UTF-8 character encoding.
- Include a responsive viewport declaration.
- Use a meaningful page title.
- Include an appropriate meta description.
- Use semantic HTML elements.
- Keep application logic outside HTML.
- Use unique and descriptive element IDs.
- Preserve accessibility and responsive behavior.

## 3. Shared Infrastructure Integration

JosJis applications can use shared infrastructure from `josjis-code`.

When integrating shared resources:

- Use the documented public module entry points.
- Use the central configuration system where applicable.
- Reuse shared components where available.
- Avoid duplicating shared header and footer implementations.
- Avoid creating independent wallet, AppKit, or RPC initialization.
- Verify that the referenced resource is implemented and publicly accessible.
- Use compatible module versions and documented interfaces.

Do not assume that a shared component exists merely because its placeholder file is present.

## 4. Header and Footer

Shared header and footer components should be reused when their implementation supports the target application.

Before adding component targets:

1. Inspect the actual shared component implementation.
2. Confirm the expected target element or selector.
3. Confirm the initialization method.
4. Confirm the required imports.
5. Verify the component works on the target page.

Do not introduce custom data attributes or component APIs without implementing and documenting their behavior.

## 5. CSS Integration

Use shared stylesheets for common styles when available.

Example:

```html
<link rel="stylesheet" href="./assets/css/shared-layout.css">
<link rel="stylesheet" href="./assets/css/page.css">
```

Rules:

- Reuse existing shared styles.
- Keep page-specific styles in the application repository.
- Avoid duplicating shared layout rules.
- Use lowercase kebab-case for CSS classes.
- Avoid unnecessary inline styles.
- Verify relative paths before deployment.

## 6. JavaScript Integration

Load page-specific JavaScript using an ES module.

Example:

```html
<script type="module" src="./assets/js/page.js"></script>
```

Rules:

- Keep application logic outside HTML.
- Use ES Modules.
- Import only required dependencies.
- Use the appropriate Core public entry point.
- Use the central configuration loader where applicable.
- Avoid inline JavaScript.
- Do not hardcode shared contract addresses, RPC endpoints, or network settings.
- Do not initialize duplicate wallet connections or AppKit instances.
- Verify every referenced module before deployment.

## 7. Accessibility

- Use semantic HTML elements.
- Provide labels for form controls.
- Provide descriptive alternative text for informative images.
- Use a logical heading hierarchy.
- Ensure interactive elements are keyboard accessible.
- Use appropriate button types.
- Avoid duplicate IDs.
- Maintain sufficient color contrast.
- Keep page structure understandable without relying only on visual styling.

## 8. Responsive Design

- Support mobile and desktop layouts.
- Use flexible layout techniques.
- Avoid fixed dimensions that cause overflow.
- Test common viewport sizes.
- Ensure navigation and interactive controls remain usable on small screens.

## 9. Final Checklist

- [ ] Valid HTML document structure.
- [ ] Correct document language and metadata.
- [ ] Correct stylesheet paths.
- [ ] Correct JavaScript entry point.
- [ ] Shared components are used only when implemented.
- [ ] No duplicate shared functionality.
- [ ] No duplicate wallet or AppKit initialization.
- [ ] No hardcoded shared configuration.
- [ ] Semantic HTML and accessibility are considered.
- [ ] Responsive behavior is tested.
- [ ] All referenced files exist.
- [ ] Page behavior has been tested.
