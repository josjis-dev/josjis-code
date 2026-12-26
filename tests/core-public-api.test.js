import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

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

test("all documented Core public entry points export the expected namespace", async () => {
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

test("Error public API loads and exposes its error utilities", async () => {
  const { Error: ErrorAPI } = await import("../core/public/error.js");

  assert.ok(ErrorAPI);
  assert.ok(Object.keys(ErrorAPI).length > 0);
});
