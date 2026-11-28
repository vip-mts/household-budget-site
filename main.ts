// Hearth & Ledger entry program (Node 22, standard library only).
//
// Copies app/ and screenshots/ from this repository into the output
// directory and writes dossier.json there, built by buildDossier from
// vendor/makefun-frontend.ts. The output directory is /output, or the
// directory named by MAKEFUN_OUTPUT_DIR when that is set. Running the
// program twice writes the same bytes both times.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

const appDir = join(repoRoot, "app");
const shotsDir = join(repoRoot, "screenshots");
if (!existsSync(appDir)) throw new Error("app/ directory is missing");
if (!existsSync(join(appDir, "index.html"))) throw new Error("app/index.html is missing");
if (!existsSync(shotsDir)) throw new Error("screenshots/ directory is missing");
const shotNames = readdirSync(shotsDir).filter((n) => /\.(png|jpe?g)$/i.test(n));
if (shotNames.length < 3 || shotNames.length > 4) {
  throw new Error("screenshots/ must hold 3 or 4 images, found " + shotNames.length);
}

mkdirSync(outDir, { recursive: true });
rmSync(join(outDir, "app"), { recursive: true, force: true });
rmSync(join(outDir, "screenshots"), { recursive: true, force: true });
rmSync(join(outDir, "dossier.json"), { force: true });

cpSync(appDir, join(outDir, "app"), { recursive: true });
cpSync(shotsDir, join(outDir, "screenshots"), { recursive: true });

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
  app_path_max_bytes: 1000
});
writeFileSync(join(outDir, "dossier.json"), dossier);
// Verify the output is complete before reporting success: the dossier
// must parse back as JSON, or a silent build failure would only show
// up later at grading time.
JSON.parse(Buffer.from(dossier).toString("utf8"));
console.log("Wrote " + join(outDir, "dossier.json") + " (" + dossier.length + " bytes)");
console.log(
  "verified output: " + shotNames.length + " screenshot(s), app/index.html present, dossier.json present"
);
