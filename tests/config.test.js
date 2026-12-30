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


test("configuration schema uses the code subdomain identity", async () => {
  const schemaSource = await readFile(
    new URL("../config/config-schema.js", import.meta.url),
    "utf8"
  );

  assert.match(
    schemaSource,
    /\$id: "https:\/\/code\.josjis\.dev\/config\/config-schema\.js"/
  );
});

test("configuration requires the current compatible loader version", () => {
  assert.equal(version.minimumLoaderVersion, "1.1.0");
  assert.equal(validateConfig(config, version, { loaderVersion: "1.1.0" }), true);

  assert.throws(
    () => validateConfig(config, version, { loaderVersion: "1.0.0" }),
    /newer configuration loader/i
  );
});

test("network validation rejects a changed chain or untrusted explorer", () => {
  const invalidChain = structuredClone(config);
  invalidChain.network.chainId = 1;
  invalidChain.network.chainHex = "0x1";
  invalidChain.app.defaultChainId = 1;

  assert.throws(
    () => validateConfig(invalidChain, version),
    /unsupported blockchain network/i
  );

  const invalidExplorer = structuredClone(config);
  invalidExplorer.network.explorer.baseUrl = "https://example.com";
  invalidExplorer.network.explorer.addressUrl = "https://example.com/address/";
  invalidExplorer.network.explorer.tokenUrl = "https://example.com/token/";
  invalidExplorer.network.explorer.transactionUrl = "https://example.com/tx/";

  assert.throws(
    () => validateConfig(invalidExplorer, version),
    /Polygonscan|explorer/i
  );
});


test("Polygon Uniswap v4 PositionManager deployment is centrally configured", () => {
  assert.equal(
    config.liquidity.positionManager,
    "0x1ec2ebf4f37e7363fdfe3551602425af0b3ceef9"
  );
  assert.equal(validateConfig(config, version), true);
});

test("liquidity configuration rejects a duplicate PositionManager address", () => {
  const invalidConfig = structuredClone(config);
  invalidConfig.liquidity.positionManager = invalidConfig.liquidity.poolManager;

  assert.throws(
    () => validateConfig(invalidConfig, version),
    /liquidity contract addresses|position manager/i
  );
});

test("PositionManager ABI is registered with the v4 batched liquidity entry point", async () => {
  const { ABIS } = await import("../core/registry/abi-registry.js");
  assert.ok(Array.isArray(ABIS.UNISWAP_V4_POSITION_MANAGER));
  assert.ok(
    ABIS.UNISWAP_V4_POSITION_MANAGER.includes(
      "function modifyLiquidities(bytes unlockData,uint256 deadline) payable"
    )
  );
});
