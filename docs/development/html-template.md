
## 5. `docs/development/html-template.md`

```markdown
# HTML Template

Use this template as a starting point when creating a new HTML page in a JosJis application or shared web project.

Replace example file paths, page titles, metadata, stylesheets, and JavaScript entry points according to the actual project structure.

## 1. HTML File Structure

Example:

```html
<!--
  ============================================================
  Project: josjis
  File: example/index.html
  Description: Example application page.

  Dependencies:
  - Shared configuration.
  - Shared layout components.
  - Shared styles.
  - Page-specific JavaScript.
  ============================================================
-->

<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">

  <meta name="theme-color" content="#0c0914">
  <meta
    name="description"
    content="Page description goes here."
  >

  <title>Page Title | josjis</title>

  <!-- Shared Styles -->
  <link rel="stylesheet" href="../css/style.css">
  <link rel="stylesheet" href="../css/shared-layout.css">

  <!-- Page-Specific Styles -->
  <link rel="stylesheet" href="./page.css">
</head>

<body>
  <!-- Shared Header Target -->
  <div data-josjis-header></div>

  <!-- Main Page Content -->
  <main class="page-name">
    <!-- Page content -->
  </main>

  <!-- Shared Footer Target -->
  <div data-josjis-footer></div>

  <!-- Shared Components -->
  <script type="module" src="../components/components.js"></script>

  <!-- Page Entry Point -->
  <script type="module" src="./page.js"></script>
</body>
</html>
