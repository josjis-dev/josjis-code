import { readdir, readFile } from "node:fs/promises";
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

async function collectFiles(directory, extension) {
  const files = [];

  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!EXCLUDED_DIRECTORIES.has(entry.name)) {
        files.push(
          ...await collectFiles(path.join(directory, entry.name), extension)
        );
      }
      continue;
    }

    if (entry.isFile() && entry.name.toLowerCase().endsWith(extension)) {
      files.push(path.join(directory, entry.name));
    }
  }

  return files;
}

function checkJavaScript(source, label) {
  const result = spawnSync(
    process.execPath,
    ["--check", "--input-type=module", "-"],
    { input: source, encoding: "utf8" }
  );

  if (result.status !== 0) {
    return {
      file: label,
      output: (result.stderr || result.stdout || "Unknown syntax error").trim()
    };
  }

  return null;
}

function extractExecutableInlineScripts(html, file) {
  const failures = [];
  const pattern = /<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi;
  let match;
  let scriptIndex = 0;

  while ((match = pattern.exec(html)) !== null) {
    const attributes = match[1];
    const source = match[2];

    if (/\bsrc\s*=/i.test(attributes) || !source.trim()) {
      continue;
    }

    const typeMatch = attributes.match(/\btype\s*=\s*["']?([^\s"'>]+)/i);
    const type = typeMatch?.[1]?.split(";")[0]?.toLowerCase() ?? "";

    if (
      type &&
      !["module", "text/javascript", "application/javascript", "text/ecmascript", "application/ecmascript"].includes(type)
    ) {
      continue;
    }

    scriptIndex++;
    const line = html.slice(0, match.index).split("\n").length;
    const failure = checkJavaScript(
      source,
      `${file}:inline-script-${scriptIndex} (line ${line})`
    );

    if (failure) failures.push(failure);
  }

  return {
    failures,
    count: scriptIndex
  };
}

const jsFiles = (await collectFiles(ROOT, ".js")).sort();
const htmlFiles = (await collectFiles(ROOT, ".html")).sort();
const failures = [];

for (const file of jsFiles) {
  const source = await readFile(file, "utf8");
  const failure = checkJavaScript(source, path.relative(ROOT, file));

  if (failure) failures.push(failure);
}

let inlineScriptCount = 0;

for (const file of htmlFiles) {
  const html = await readFile(file, "utf8");
  const inlineScripts = extractExecutableInlineScripts(
    html,
    path.relative(ROOT, file)
  );

  inlineScriptCount += inlineScripts.count;
  failures.push(...inlineScripts.failures);
}

for (const failure of failures) {
  process.stderr.write(`\nFAIL ${failure.file}\n${failure.output}\n`);
}

if (failures.length > 0) {
  process.stderr.write(
    `\nJavaScript syntax check failed: ${failures.length} failure(s) across ${jsFiles.length} JS files and ${inlineScriptCount} inline scripts.\n`
  );
  process.exitCode = 1;
} else {
  process.stdout.write(
    `JavaScript syntax check passed: ${jsFiles.length} JS files and ${inlineScriptCount} inline scripts.\n`
  );
}
