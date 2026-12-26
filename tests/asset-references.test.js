import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { checkAssetReferences } from "../scripts/check-asset-references.js";

test("asset checker accepts existing HTML and CSS references", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "josjis-assets-"));

  try {
    await mkdir(path.join(root, "assets"), { recursive: true });
    await writeFile(path.join(root, "index.html"), '<link rel="stylesheet" href="./assets/site.css">');
    await writeFile(path.join(root, "assets/site.css"), 'body { background-image: url("./logo.svg"); }');
    await writeFile(path.join(root, "assets/logo.svg"), "<svg></svg>");

    const result = await checkAssetReferences(root);

    assert.equal(result.filesScanned, 2);
    assert.deepEqual(result.failures, []);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("asset checker reports missing local HTML and CSS references", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "josjis-assets-"));

  try {
    await mkdir(path.join(root, "assets"), { recursive: true });
    await writeFile(path.join(root, "index.html"), '<script src="./missing.js"></script>');
    await writeFile(path.join(root, "assets/site.css"), 'body { background: url("./missing.webp"); }');

    const result = await checkAssetReferences(root);

    assert.equal(result.failures.length, 2);
    assert.deepEqual(
      result.failures.map((failure) => failure.reference).sort(),
      ["./missing.js", "./missing.webp"]
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("asset checker ignores external, data, and fragment references", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "josjis-assets-"));

  try {
    await writeFile(
      path.join(root, "index.html"),
      '<a href="#section">Local</a><img src="https://example.com/a.png"><img src="data:image/png;base64,AA==">'
    );

    const result = await checkAssetReferences(root);

    assert.deepEqual(result.failures, []);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});


test("asset checker detects unquoted HTML attributes and srcset candidates", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "josjis-assets-"));

  try {
    await mkdir(path.join(root, "assets"), { recursive: true });
    await writeFile(
      path.join(root, "index.html"),
      '<script src=./assets/app.js></script><img srcset="./assets/one.webp 1x, ./assets/two.webp 2x">'
    );
    await writeFile(path.join(root, "assets/app.js"), "");
    await writeFile(path.join(root, "assets/one.webp"), "");
    await writeFile(path.join(root, "assets/two.webp"), "");

    const result = await checkAssetReferences(root);

    assert.deepEqual(result.failures, []);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("asset checker reports missing unquoted and srcset references", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "josjis-assets-"));

  try {
    await writeFile(
      path.join(root, "index.html"),
      '<img src=./missing.png><img srcset="./small.webp 1x, ./large.webp 2x">'
    );

    const result = await checkAssetReferences(root);

    assert.deepEqual(
      result.failures.map((failure) => failure.reference).sort(),
      ["./large.webp", "./missing.png", "./small.webp"]
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("asset checker ignores data URLs inside srcset", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "josjis-assets-"));

  try {
    await writeFile(
      path.join(root, "index.html"),
      '<img srcset="data:image/png;base64,AAAA 1x, ./local.webp 2x">'
    );
    await writeFile(path.join(root, "local.webp"), "");

    const result = await checkAssetReferences(root);

    assert.deepEqual(result.failures, []);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
