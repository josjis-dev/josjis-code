import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const EXCLUDED_DIRECTORIES = new Set([
  ".git",
  "node_modules",
  "coverage",
  "dist",
  "build"
]);

async function collectFiles(directory, extensions) {
  const files = [];

  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      if (!EXCLUDED_DIRECTORIES.has(entry.name)) {
        files.push(...await collectFiles(fullPath, extensions));
      }
      continue;
    }

    if (entry.isFile() && extensions.has(path.extname(entry.name).toLowerCase())) {
      files.push(fullPath);
    }
  }

  return files;
}

function extractReferences(source, extension) {
  const references = [];
  const patterns = extension === ".html"
    ? [
        /\b(?:href|src|poster|action|formaction)=["']([^"'\s]+)["']/gi
      ]
    : [
        /url\(\s*(?:"([^"]*)"|'([^']*)'|([^)'"]+))\s*\)/gi,
        /@import\s+(?:"([^"]+)"|'([^']+)')/gi
      ];

  for (const pattern of patterns) {
    for (const match of source.matchAll(pattern)) {
      references.push(
        (match[1] || match[2] || match[3] || "").trim()
      );
    }
  }

  return references;
}

function toLocalPath(reference, sourceFile, root) {
  if (
    !reference ||
    reference.startsWith("#") ||
    reference.startsWith("//") ||
    /^(?:[a-z][a-z\d+.-]*:)/i.test(reference)
  ) {
    return null;
  }

  let pathname = reference.split(/[?#]/, 1)[0];

  try {
    pathname = decodeURIComponent(pathname);
  } catch {
    return { invalid: true };
  }

  if (!pathname) {
    return null;
  }

  const target = pathname.startsWith("/")
    ? path.resolve(root, `.${pathname}`)
    : path.resolve(path.dirname(sourceFile), pathname);

  const relative = path.relative(root, target);

  if (relative.startsWith("..") || path.isAbsolute(relative)) {
    return { invalid: true };
  }

  return target;
}

async function existsAsAsset(target) {
  try {
    const details = await stat(target);

    if (details.isFile()) {
      return true;
    }

    if (details.isDirectory()) {
      return stat(path.join(target, "index.html"))
        .then((result) => result.isFile())
        .catch(() => false);
    }

    return false;
  } catch {
    if (!path.extname(target)) {
      return stat(path.join(target, "index.html"))
        .then((result) => result.isFile())
        .catch(() => false);
    }

    return false;
  }
}

export async function checkAssetReferences(root = process.cwd()) {
  const absoluteRoot = path.resolve(root);
  const sourceFiles = await collectFiles(
    absoluteRoot,
    new Set([".html", ".css"])
  );
  const failures = [];

  for (const sourceFile of sourceFiles) {
    const source = await readFile(sourceFile, "utf8");
    const extension = path.extname(sourceFile).toLowerCase();

    for (const reference of extractReferences(source, extension)) {
      const target = toLocalPath(reference, sourceFile, absoluteRoot);

      if (target === null) {
        continue;
      }

      if (target.invalid || !await existsAsAsset(target)) {
        failures.push({
          file: path.relative(absoluteRoot, sourceFile),
          reference
        });
      }
    }
  }

  return {
    filesScanned: sourceFiles.length,
    failures
  };
}

const isDirectExecution = process.argv[1] &&
  pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;

if (isDirectExecution) {
  const result = await checkAssetReferences();

  for (const failure of result.failures) {
    process.stderr.write(
      `FAIL ${failure.file} -> ${failure.reference}\n`
    );
  }

  if (result.failures.length > 0) {
    process.stderr.write(
      `\nAsset reference check failed: ${result.failures.length} unresolved references across ${result.filesScanned} HTML/CSS files.\n`
    );
    process.exitCode = 1;
  } else {
    process.stdout.write(
      `Asset reference check passed: ${result.filesScanned} HTML/CSS files scanned.\n`
    );
  }
}
