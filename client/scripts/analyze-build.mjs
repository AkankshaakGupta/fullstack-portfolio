
import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";

import {
  evaluateBundleBudgets,
} from "./bundle-budgets.mjs";

const dist = new URL(
  "../dist/",
  import.meta.url
);

const manifest = JSON.parse(
  readFileSync(
    new URL(".vite/manifest.json", dist),
    "utf8"
  )
);

const entryKeys = Object.keys(manifest)
  .filter((key) => manifest[key].isEntry);

if (entryKeys.length === 0) {
  throw new Error(
    "No application entry found in manifest."
  );
}

const visited = new Set();
const initialFiles = new Set();
const allFiles = new Set();

function addChunkFiles(chunk, files) {
  files.add(chunk.file);

  for (const css of chunk.css ?? []) {
    files.add(css);
  }

  for (const asset of chunk.assets ?? []) {
    files.add(asset);
  }
}

function collectInitialFiles(key) {
  if (visited.has(key)) {
    return;
  }

  visited.add(key);

  const chunk = manifest[key];

  if (!chunk) {
    throw new Error(
      `Missing manifest entry: ${key}`
    );
  }

  addChunkFiles(chunk, initialFiles);

  for (const dependency of chunk.imports ?? []) {
    collectInitialFiles(dependency);
  }
}

for (const entry of entryKeys) {
  collectInitialFiles(entry);
}

for (const chunk of Object.values(manifest)) {
  addChunkFiles(chunk, allFiles);
}

function measure(files, pattern) {
  let raw = 0;
  let gzip = 0;

  for (const file of files) {
    if (!pattern.test(file)) {
      continue;
    }

    const content = readFileSync(
      new URL(file, dist)
    );

    raw += content.length;
    gzip += gzipSync(content).length;
  }

  return {
    raw,
    gzip,
  };
}

function formatKiB(bytes) {
  return Number((bytes / 1024).toFixed(2));
}

const otherFiles = [...allFiles].filter(
  (file) => !initialFiles.has(file)
);

const jsPattern = /\.(m?js)$/i;
const cssPattern = /\.css$/i;

const groups = [
  {
    name: "Initial JavaScript",
    files: initialFiles,
    pattern: jsPattern,
  },
  {
    name: "Other JavaScript",
    files: otherFiles,
    pattern: jsPattern,
  },
  {
    name: "Total manifest JavaScript",
    files: allFiles,
    pattern: jsPattern,
  },
  {
    name: "Initial CSS",
    files: initialFiles,
    pattern: cssPattern,
  },
  {
    name: "Total manifest CSS",
    files: allFiles,
    pattern: cssPattern,
  },
];

console.log("\nPortfolio Bundle Analysis\n");

console.table(
  groups.map(({ name, files, pattern }) => {
    const size = measure(files, pattern);

    return {
      Category: name,
      "Raw KiB": formatKiB(size.raw),
      "Gzip KiB": formatKiB(size.gzip),
    };
  })
);

console.log("\nInitial assets:\n");

console.table(
  [...initialFiles].map((file) => ({
    File: file,
  }))
);

console.log("\nDynamic entry chunks:\n");

console.table(
  Object.entries(manifest)
    .filter(([, chunk]) => chunk.isDynamicEntry)
    .map(([source, chunk]) => ({
      Source: source,
      File: chunk.file,
      "In initial graph": initialFiles.has(
        chunk.file
      ),
    }))
);


if (process.argv.includes("--check")) {
  const initialJs = measure(
    initialFiles,
    jsPattern
  );

  const initialCss = measure(
    initialFiles,
    cssPattern
  );

  const detailEntry =
    manifest[
      "src/projectDetail/ProjectDetailsContent.tsx"
    ];

  const detailDeferred = Boolean(
    detailEntry?.isDynamicEntry &&
    typeof detailEntry.file === "string" &&
    !initialFiles.has(detailEntry.file)
  );

  const violations = evaluateBundleBudgets({
    initialJsRaw: initialJs.raw,
    initialJsGzip: initialJs.gzip,
    initialCssGzip: initialCss.gzip,
    detailDeferred,
  });

  console.log("\nPerformance Budget Check\n");

  if (violations.length > 0) {
    for (const violation of violations) {
      console.error(`FAIL: ${violation}`);
    }

    process.exitCode = 1;
  } else {
    console.log(
      "PASS: All performance budgets satisfied."
    );

    console.log(
      "PASS: Project details remain deferred."
    );
  }
}
