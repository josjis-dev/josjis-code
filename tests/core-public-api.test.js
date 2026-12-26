import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

import { validateContracts } from "../config/validators/contract-validator.js";
import { validateRPC } from "../config/validators/rpc-validator.js";
import { CONFIG_SCHEMA } from "../config/config-schema.js";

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

test("staking contract address may be omitted when staking is not configured", () => {
  assert.equal(
    validateContracts({
      contracts: {
        JJS_TOKEN: "0x52C8Ff13ada1431376b3E77E8219b644805122dF"
      }
    }),
    true
  );

  assert.deepEqual(
    CONFIG_SCHEMA.properties.contracts.required,
    ["JJS_TOKEN"]
  );
});

test("RPC validator rejects collisions between explicit and inferred priorities", () => {
  assert.throws(
    () => validateRPC({
      rpc: {
        timeout: 8000,
        endpoints: [
          { name: "primary", url: "https://rpc-primary.example", enabled: true },
          { name: "secondary", url: "https://rpc-secondary.example", enabled: true, priority: 1 }
        ]
      }
    }),
    /Duplicate effective RPC endpoint priority/
  );
});

test("RPC validator uses enabled endpoint order for inferred priorities", () => {
  assert.equal(
    validateRPC({
      rpc: {
        timeout: 8000,
        endpoints: [
          { name: "disabled", url: "https://rpc-disabled.example", enabled: false, priority: 1 },
          { name: "primary", url: "https://rpc-primary.example", enabled: true },
          { name: "secondary", url: "https://rpc-secondary.example", enabled: true, priority: 2 }
        ]
      }
    }),
    true
  );
});

test("transaction amount validator rejects floating-point number inputs", async () => {
  const source = await readFile(
    new URL("../core/transaction/validator.js", import.meta.url),
    "utf8"
  );

  assert.match(source, /typeof amount !== "string"[\s\S]*typeof amount !== "bigint"/);
  assert.doesNotMatch(source, /typeof amount !== "number"/);
});
