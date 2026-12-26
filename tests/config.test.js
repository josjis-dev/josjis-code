import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { checkConfig, validateConfig } from "../config/config-validator.js";

const config = JSON.parse(
  await readFile(new URL("../config/app-config.json", import.meta.url), "utf8")
);
const version = JSON.parse(
  await readFile(new URL("../config/version.json", import.meta.url), "utf8")
);

test("central configuration and version metadata validate", () => {
  assert.equal(validateConfig(config, version), true);
});

test("configuration and version files use matching versions", () => {
  assert.equal(config.configVersion, version.configVersion);
  assert.equal(config.schemaVersion, version.schemaVersion);
});

test("configuration validation rejects mismatched versions", () => {
  const invalidVersion = {
    ...version,
    configVersion: "99.0.0"
  };

  assert.throws(
    () => validateConfig(config, invalidVersion),
    /version/i
  );
});

test("configuration validation rejects missing required application data", () => {
  const invalidConfig = structuredClone(config);
  delete invalidConfig.app.name;

  assert.throws(
    () => validateConfig(invalidConfig, version)
  );
});

test("checkConfig reports invalid input without throwing", () => {
  const result = checkConfig(null, version);

  assert.equal(result.valid, false);
  assert.equal(typeof result.error, "string");
  assert.ok(result.error.length > 0);
});

test("application URLs include documentation and wealth platforms", () => {
  assert.equal(config.app.docsUrl, "https://docs.josjis.dev/");
  assert.equal(config.app.wealthUrl, "https://wealth.josjis.dev/");
  assert.equal(validateConfig(config, version), true);
});

test("configuration validation rejects missing ecosystem URLs", () => {
  const invalidConfig = structuredClone(config);
  delete invalidConfig.app.wealthUrl;

  assert.throws(
    () => validateConfig(invalidConfig, version)
  );
});

test("configuration validation rejects insecure ecosystem URLs", () => {
  const invalidConfig = structuredClone(config);
  invalidConfig.app.docsUrl = "http://docs.josjis.dev/";

  assert.throws(
    () => validateConfig(invalidConfig, version)
  );
});


test("RPC validation rejects retry attempts above the runtime limit", () => {
  const invalidConfig = structuredClone(config);
  invalidConfig.rpc.retryAttempts = 6;

  assert.throws(
    () => validateConfig(invalidConfig, version),
    /retryAttempts|RPC/i
  );
});

test("RPC validation rejects zero health intervals and failure thresholds", () => {
  for (const key of ["healthCheckInterval", "failureThreshold", "cooldownPeriod"]) {
    const invalidConfig = structuredClone(config);
    invalidConfig.rpc[key] = 0;

    assert.throws(
      () => validateConfig(invalidConfig, version),
      /RPC/i
    );
  }
});

test("RPC validation accepts zero retry delay and the runtime retry limit", () => {
  const validConfig = structuredClone(config);
  validConfig.rpc.retryAttempts = 5;
  validConfig.rpc.retryDelay = 0;

  assert.equal(validateConfig(validConfig, version), true);
});
