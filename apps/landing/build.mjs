// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Builds the landing page into dist/: the HTML and CSS from src/, plus the shared design tokens,
 * the Manrope and Inter fonts (with their OFL licences), the web icons and the inline wordmark.
 * Every asset comes from the design system, so nothing here is a second copy to keep in sync.
 */
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const system = join(here, "..", "..", "context", "design", "system", "assets");
const dist = join(here, "dist");

rmSync(dist, { recursive: true, force: true });
cpSync(join(here, "src"), dist, { recursive: true });
cpSync(fileURLToPath(import.meta.resolve("@pluthos/design/tokens.css")), join(dist, "tokens.css"));

mkdirSync(join(dist, "fonts"));
for (const file of ["Manrope-Variable.ttf", "Manrope-OFL.txt", "Inter-Variable.ttf", "Inter-OFL.txt"]) {
  cpSync(join(system, "fonts", file), join(dist, "fonts", file));
}
cpSync(join(system, "app-icons", "web"), dist, { recursive: true });

const wordmark = readFileSync(join(system, "logo", "svg", "pluthos-wordmark-currentcolor.svg"), "utf8")
  .replace("<svg ", '<svg class="wordmark" ');
const page = join(dist, "index.html");
writeFileSync(page, readFileSync(page, "utf8").replace("<!-- wordmark -->", wordmark.trim()));

console.log(`Landing page built in ${dist}`);
