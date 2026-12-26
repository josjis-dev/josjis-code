import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const PUBLIC_API = [
  ["appkit", "AppKit", "../appkit-manager.js"],
  ["rpc", "RPC", "../rpc-manager.js"],
  ["registry", "Registry", "../contract-registry.js"],
  ["wallet", "Wallet", "../wallet-manager.js"],
  ["token", "Token", "../token-manager.js"],
  ["data", "Data", "../data-manager.js"],
  ["transaction", "Transaction", "../transaction-manager.js"],
  ["error", "Error", "../error-manager.js"]
];

const originalFetch = globalThis.fetch;
let Registry;
let ErrorAPI;

globalThis.fetch = async (input, options) => {
  const url = input instanceof URL ? input : new URL(input);

  if (url.protocol === "file:") {
    const body = await readFile(fileURLToPath(url));

    return new Response(body, {
      status: 200,
      headers: {
        "content-type": "application/json"
      }
    });
  }

  return originalFetch(input, options);
};

try {
  ({ Registry } = await import("../core/public/registry.js"));
  ({ Error: ErrorAPI } = await import("../core/public/error.js"));
} finally {
  globalThis.fetch = originalFetch;
}

test("all Core public entry points export their documented namespace", async () => {
  for (const [file, namespace, target] of PUBLIC_API) {
    const source = await readFile(
      new URL(`../core/public/${file}.js`, import.meta.url),
      "utf8"
    );

    assert.ok(
      source.includes(`export * as ${namespace} from "${target}";`),
      `${file}.js must export the ${namespace} namespace from ${target}`
    );
  }
});

test("Registry public API loads with the local central configuration", () => {
  assert.ok(Registry);
  assert.ok(Registry.NETWORK);
  assert.ok(Registry.CONTRACTS);
  assert.equal(typeof Registry.getContract, "function");
  assert.equal(typeof Registry.getRegistryConfigVersion, "function");
});

test("Error public API loads and exposes its error utilities", () => {
  assert.ok(ErrorAPI);
  assert.ok(Object.keys(ErrorAPI).length > 0);
});
