// SPDX-License-Identifier: AGPL-3.0-only
// Runs after `expo export --platform web`: writes dist/sw.js from web/service-worker.js with the
// list of exported files to precache and a version made from their contents, then adds the
// registration to dist/index.html. Only the exported build registers a service worker.
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const dist = join(root, "dist");
/** Export bookkeeping, not part of the app. */
const SKIP = new Set(["metadata.json", "sw.js"]);

function files(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? files(path) : [path];
  });
}

const exported = files(dist)
  .map((path) => ({ path, url: "/" + relative(dist, path).split(sep).join("/") }))
  .filter(({ url }) => !SKIP.has(url.slice(1)))
  .sort((a, b) => a.url.localeCompare(b.url));

const version = createHash("sha256");
for (const { path, url } of exported) version.update(url).update(createHash("sha256").update(readFileSync(path)).digest());

// "/" rather than "/index.html": static hosts such as Cloudflare Pages redirect /index.html to /,
// and a redirected response can't answer a navigation.
const precache = exported.map(({ url }) => (url === "/index.html" ? "/" : url));
const template = readFileSync(join(root, "web", "service-worker.js"), "utf8");
writeFileSync(
  join(dist, "sw.js"),
  `const VERSION = ${JSON.stringify(version.digest("hex").slice(0, 16))};\n` +
    `const PRECACHE = ${JSON.stringify(precache)};\n\n${template}`,
);

const indexPath = join(dist, "index.html");
const index = readFileSync(indexPath, "utf8");
const register =
  '<script>if ("serviceWorker" in navigator) addEventListener("load", () => navigator.serviceWorker.register("/sw.js"));</script>';
if (!index.includes("</head>")) throw new Error("dist/index.html has no </head>");
if (!index.includes(register)) writeFileSync(indexPath, index.replace("</head>", `${register}\n</head>`));

const bytes = exported.reduce((total, { path }) => total + readFileSync(path).length, 0);
console.log(`sw.js: ${precache.length} files, ${(bytes / 1024 / 1024).toFixed(2)} MB precached`);
