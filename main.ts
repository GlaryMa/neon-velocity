// NEON VELOCITY — hand-in program for the make.fun racing bounty.
//
// What it does, in order:
//   1. works out where this repository lives on disk,
//   2. picks the hand-in directory (the grader's /output, or
//      MAKEFUN_OUTPUT_DIR when you run it yourself),
//   3. copies the playable game and its screenshots into that directory,
//   4. asks the kit's buildDossier to describe those files as a dossier,
//   5. writes that dossier next to them as dossier.json.
//
// The scorer re-runs buildDossier on the handed-in files with the same
// caps and requires the dossier to match byte for byte, so the caps here
// are the competition's own: 160 KiB of source text, at most 4 screenshots
// of at most 256 KiB each, game/ at most 993 entries and 48 MiB, paths at
// most 1000 bytes.
//
// Run it outside the grader like this:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { cpSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoDir = dirname(fileURLToPath(import.meta.url));
const handInDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(handInDir, { recursive: true });
cpSync(join(repoDir, "game"), join(handInDir, "game"), { recursive: true });
cpSync(join(repoDir, "screenshots"), join(handInDir, "screenshots"), { recursive: true });

const dossierBytes = buildDossier(handInDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});

writeFileSync(join(handInDir, "dossier.json"), dossierBytes);
console.log(`dossier.json: ${dossierBytes.length} bytes written to ${handInDir}`);
