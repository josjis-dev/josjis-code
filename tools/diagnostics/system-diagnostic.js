/**
 * ============================================================
 * Project: josjis-code
 * File: tools/diagnostics/system-diagnostic.js
 * Description: Provides reusable browser and runtime diagnostics.
 *
 * Responsibilities:
 * - Inspect JavaScript runtime capabilities.
 * - Check browser APIs and secure context availability.
 * - Execute optional custom diagnostic checks.
 * - Collect diagnostic results and execution duration.
 * - Generate structured diagnostic reports.
 * - Render diagnostic reports into the DOM.
 *
 * Dependencies:
 * - Standard JavaScript runtime APIs.
 * - Browser DOM APIs for report rendering.
 *
 * Public API:
 * - runSystemDiagnostic()
 * - renderDiagnosticReport()
 * - default runSystemDiagnostic
 *
 * Architecture:
 * - ES Module
 * - Development and diagnostic infrastructure
 * ============================================================
 */

// ------------------------------------------------------------
// Constants
// ------------------------------------------------------------

const DIAGNOSTIC_VERSION = "1.0.0";

// ------------------------------------------------------------
// Private Functions
// ------------------------------------------------------------

function createResult(
  name,
  status,
  message,
  details = null
) {
  return {
    name,
    status,
    message,
    details
  };
}

function getRuntimeChecks() {
  const browserAvailable =
    typeof window !== "undefined" &&
    typeof document !== "undefined";

  return [
    {
      name: "JavaScript runtime",
      passed:
        typeof Promise !== "undefined" &&
        typeof Object !== "undefined",
      message:
        "Promise and standard object APIs are available."
    },
    {
      name: "Browser document",
      passed: browserAvailable,
      message: browserAvailable
        ? "A browser document is available."
        : "No browser document was detected.",
      warning: !browserAvailable
    },
    {
      name: "Fetch API",
      passed: typeof fetch === "function",
      message: typeof fetch === "function"
        ? "The Fetch API is available."
        : "The Fetch API is unavailable."
    },
    {
      name: "URL API",
      passed: typeof URL !== "undefined",
      message: typeof URL !== "undefined"
        ? "The URL API is available."
        : "The URL API is unavailable."
    },
    {
      name: "AbortController",
      passed: typeof AbortController !== "undefined",
      message: typeof AbortController !== "undefined"
        ? "AbortController is available."
        : "AbortController is unavailable."
    },
    {
      name: "TextEncoder",
      passed: typeof TextEncoder !== "undefined",
      message: typeof TextEncoder !== "undefined"
        ? "TextEncoder is available."
        : "TextEncoder is unavailable."
    },
    {
      name: "Secure context",
      passed: globalThis.isSecureContext === true,
      message: globalThis.isSecureContext === true
        ? "The current context is secure."
        : "The current context is not confirmed as secure.",
      warning: globalThis.isSecureContext !== true
    }
  ];
}

function summarize(results) {
  return results.reduce(
    (summary, result) => {
      summary[result.status] += 1;
      return summary;
    },
    {
      pass: 0,
      warning: 0,
      fail: 0
    }
  );
}

// ------------------------------------------------------------
// Public Functions
// ------------------------------------------------------------

export async function runSystemDiagnostic(options = {}) {
  const startedAt = Date.now();

  const results = getRuntimeChecks().map((check) => {
    if (check.passed) {
      return createResult(
        check.name,
        "pass",
        check.message
      );
    }

    return createResult(
      check.name,
      check.warning ? "warning" : "fail",
      check.message
    );
  });

  const customChecks = Array.isArray(options.checks)
    ? options.checks
    : [];

  for (const check of customChecks) {
    if (
      !check ||
      typeof check.name !== "string" ||
      typeof check.run !== "function"
    ) {
      results.push(
        createResult(
          "Custom diagnostic",
          "warning",
          "A custom check was skipped because it has an invalid definition."
        )
      );

      continue;
    }

    try {
      const outcome = await check.run();

      const passed =
        outcome === true ||
        outcome?.passed === true;

      const warning = outcome?.warning === true;

      results.push(
        createResult(
          check.name,
          passed
            ? "pass"
            : warning
              ? "warning"
              : "fail",
          typeof outcome?.message === "string"
            ? outcome.message
            : passed
              ? "The check completed successfully."
              : "The check did not pass.",
          outcome?.details ?? null
        )
      );
    } catch (error) {
      results.push(
        createResult(
          check.name,
          "fail",
          error instanceof Error
            ? error.message
            : String(error)
        )
      );
    }
  }

  const completedAt = Date.now();

  return {
    application: options.application || "josjis-code",
    diagnosticVersion: DIAGNOSTIC_VERSION,
    startedAt: new Date(startedAt).toISOString(),
    completedAt: new Date(completedAt).toISOString(),
    durationMs: completedAt - startedAt,
    summary: summarize(results),
    results
  };
}

export function renderDiagnosticReport(target, report) {
  if (typeof document === "undefined") {
    throw new Error(
      "A browser document is required to render diagnostics."
    );
  }

  if (
    !target ||
    typeof target.replaceChildren !== "function"
  ) {
    throw new TypeError(
      "A valid DOM element is required as the report target."
    );
  }

  if (
    !report ||
    !Array.isArray(report.results) ||
    !report.summary
  ) {
    throw new TypeError(
      "A valid diagnostic report is required."
    );
  }

  const container = document.createElement("section");

  container.className = "jj-diagnostic-report";
  container.setAttribute("aria-live", "polite");

  const heading = document.createElement("h2");

  heading.textContent = "System diagnostic";
  container.appendChild(heading);

  const summary = document.createElement("p");

  summary.textContent =
    \`Pass: \${report.summary.pass} · Warning: \${report.summary.warning} · Fail: \${report.summary.fail}\`;

  container.appendChild(summary);

  const list = document.createElement("ul");

  report.results.forEach((result) => {
    const item = document.createElement("li");

    item.dataset.status = result.status;

    const label = document.createElement("strong");

    label.textContent =
      \`\${result.status.toUpperCase()}: \${result.name} — \`;

    item.appendChild(label);

    const message = document.createElement("span");

    message.textContent = result.message;

    item.appendChild(message);
    list.appendChild(item);
  });

  container.appendChild(list);

  target.replaceChildren(container);

  return container;
}

// ------------------------------------------------------------
// Default Export
// ------------------------------------------------------------

export default runSystemDiagnostic;
