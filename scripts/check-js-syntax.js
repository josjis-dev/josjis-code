import { readdir } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import path from "node:path";

const ROOT = process.cwd();
const EXCLUDED_DIRECTORIES = new Set([
  ".git",
  "node_modules",
  "coverage",
  "dist",
  "build"
]);

async function collectJavaScriptFiles(directory) {
  const files = [];

  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!EXCLUDED_DIRECTORIES.has(entry.name)) {
        files.push(
          ...await collectJavaScriptFiles(path.join(directory, entry.name))
        );
      }
      continue;
    }

    if (entry.isFile() && entry.name.endsWith(".js")) {
      files.push(path.join(directory, entry.name));
    }
  }

  return files;
}

const files = (await collectJavaScriptFiles(ROOT)).sort();
const failures = [];

for (const file of files) {
  const result = spawnSync(
    process.execPath,
    ["--check", file],
    { encoding: "utf8" }
  );

  if (result.status !== 0) {
    failures.push({
      file: path.relative(ROOT, file),
      output: (result.stderr || result.stdout || "Unknown syntax error").trim()
    });
  }
}

for (const failure of failures) {
  process.stderr.write(`\nFAIL ${failure.file}\n${failure.output}\n`);
}

if (failures.length > 0) {
  process.stderr.write(`\nJavaScript syntax check failed: ${failures.length} of ${files.length} files.\n`);
  process.exitCode = 1;
} else {
  process.stdout.write(`JavaScript syntax check passed: ${files.length} files.\n`);
}
