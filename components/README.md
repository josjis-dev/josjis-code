# Shared Components

The `components/` directory provides framework-independent DOM helpers and reusable site header and footer components for JosJis applications.

## Modules

| File | Public exports | Responsibility |
|---|---|---|
| `components.js` | `createElement`, `createLink`, `resolveTarget`, `mountComponent`, `createComponentRoot` | Safe DOM construction and mounting helpers. |
| `header.js` | `createHeader`, `mountHeader` | Accessible, configurable site header and navigation. |
| `footer.js` | `createFooter`, `mountFooter` | Configurable site footer, links, and copyright notice. |

## Usage

Import only the components required by the application.

```javascript
import { mountHeader } from "./components/header.js";
import { mountFooter } from "./components/footer.js";

mountHeader("#site-header", {
  brandLabel: "josjis",
  brandHref: "/",
  links: [
    { label: "Home", href: "/" },
    { label: "Documentation", href: "https://docs.josjis.dev/" }
  ]
});

mountFooter("#site-footer", {
  brandLabel: "josjis",
  description: "Shared technology infrastructure."
});
```

The mount target must exist before mounting. Link destinations and application-specific labels should be supplied by the consuming application or its central configuration.

## Styles

Load the shared stylesheets in this order when using the shared header or footer:

```html
<link rel="stylesheet" href="/css/shared-layout.css">
<link rel="stylesheet" href="/css/style.css">
```

Applications may override the documented `--jj-layout-*` custom properties to match their theme.

## Guidelines

- Keep components independent of application-specific business logic.
- Supply application URLs and navigation items through options; do not hardcode deployment domains.
- Use DOM APIs and text content rather than injecting untrusted HTML.
- Keep browser-facing strings and source code in English.
- Verify accessibility, responsive behavior, and compatibility before release.
