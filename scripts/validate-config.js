import { readFile } from "node:fs/promises";
import { validateConfig } from "../config/config-validator.js";

const config = JSON.parse(
  await readFile(new URL("../config/app-config.json", import.meta.url), "utf8")
);
const version = JSON.parse(
  await readFile(new URL("../config/version.json", import.meta.url), "utf8")
);

validateConfig(config, version);

if (config.configVersion !== version.configVersion) {
  throw new Error("Configuration version metadata does not match.");
}

if (config.schemaVersion !== version.schemaVersion) {
  throw new Error("Configuration schema metadata does not match.");
}

process.stdout.write(
  `Configuration validation passed: config ${config.configVersion}, schema ${config.schemaVersion}.\n`
);
