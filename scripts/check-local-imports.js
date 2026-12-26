import { readdir, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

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

function extractSpecifiers(source) {
  const specifiers = new Set();
  const patterns = [
    /\b(?:import|export)\s+(?:[\s\S]*?\s+from\s*)["']([^"']+)["']/g,
    /^\s*import\s*["']([^"']+)["']/gm,
    /\bimport\s*\(\s*["']([^"']+)["']\s*\)/g
  ];

  for (const pattern of patterns) {
    for (const match of source.matchAll(pattern)) {
      specifiers.add(match[1]);
    }
  }

  return [...specifiers];
}

async function resolveLocalImport(sourceFile, specifier) {
  if (!specifier.startsWith(".")) {
    return true;
  }

  const target = path.resolve(path.dirname(sourceFile), specifier);

  try {
    return (await stat(target)).isFile();
  } catch {
    return false;
  }
}

const files = (await collectJavaScriptFiles(ROOT)).sort();
const failures = [];

for (const file of files) {
  const source = await (await import("node:fs/promises")).readFile(file, "utf8");

  for (const specifier of extractSpecifiers(source)) {
    if (!await resolveLocalImport(file, specifier)) {
      failures.push({
        file: path.relative(ROOT, file),
        specifier
      });
    }
  }
}

for (const failure of failures) {
  process.stderr.write(
    `FAIL ${failure.file} -> ${failure.specifier}\n`
  );
}

if (failures.length > 0) {
  process.stderr.write(`\nLocal import check failed: ${failures.length} unresolved imports across ${files.length} files.\n`);
  process.exitCode = 1;
} else {
  process.stdout.write(`Local import check passed: ${files.length} JavaScript files scanned.\n`);
}
