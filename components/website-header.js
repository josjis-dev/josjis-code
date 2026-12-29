import { configReady } from "../config/config-loader.js";

const HEADER_STYLE_ATTRIBUTE = "data-josjis-code-layout";
const HEADER_STYLE_URL = "https://code.josjis.dev/css/shared-layout.css";

async function loadSharedHeaderStyles() {
    const existing = document.querySelector(
        `link[${HEADER_STYLE_ATTRIBUTE}]`
    );

    if (existing?.sheet) return;

    if (existing) {
        await new Promise((resolve, reject) => {
            existing.addEventListener("load", resolve, { once: true });
            existing.addEventListener(
                "error",
                () => reject(new Error("Unable to load shared header stylesheet.")),
                { once: true }
            );
        });
        return;
    }

    const stylesheet = document.createElement("link");
    stylesheet.rel = "stylesheet";
    stylesheet.href = HEADER_STYLE_URL;
    stylesheet.setAttribute(HEADER_STYLE_ATTRIBUTE, "true");

    const loaded = new Promise((resolve, reject) => {
        stylesheet.onload = resolve;
        stylesheet.onerror = () => {
            stylesheet.remove();
            reject(new Error("Unable to load shared header stylesheet."));
        };
    });

    document.head.appendChild(stylesheet);
    await loaded;
}

export async function renderHeader(target = "[data-josjis-header]") {
    const container = typeof target === "string"
        ? document.querySelector(target)
        : target;

    if (!container || typeof container.appendChild !== "function") {
        throw new Error("Header target container was not found.");
    }

    await configReady;
    await loadSharedHeaderStyles();

    const { mountHeader } = await import("./header.js");

    return mountHeader(container, {
        mode: "website",
        replace: true
    });
}

async function initializeWebsiteHeader() {
    const target = document.querySelector("[data-josjis-header]");

    if (!target) return null;

    try {
        return await renderHeader(target);
    } catch (error) {
        console.error("[josjis] Shared header initialization failed:", error);
        throw error;
    }
}

// ------------------------------------------------------------
// Module Initialization
// ------------------------------------------------------------

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeWebsiteHeader, { once: true });
} else {
    initializeWebsiteHeader();
}

export default renderHeader;
