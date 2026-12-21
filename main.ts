// SPDX-License-Identifier: MIT
//
// Hand-in program for THE PORTER'S SHAFT.
//
// The grader runs this file with Node from the repository root. Its whole
// job is to stage the finished entry somewhere writable and then describe
// that staging area to the judge: the playable page and its scripts under
// game/, the four renders under screenshots/, and a dossier.json built by
// the kit library from exactly those staged files. Nothing here plays the
// game, touches the network, or rewrites a single byte of Bram's shaft --
// if the staged copy differed from the repository, the dossier would be
// describing some other porter's escape.

import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import {
  buildDossier,
} from "./vendor/makefun-game.ts";

// Where the entry is handed in. The grader provides /output; a local run
// points MAKEFUN_OUTPUT_DIR at a scratch folder instead.
const handInDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The repository root is wherever this file sits, so the staging below
// works no matter which directory Node was launched from.
const repoRoot = dirname(fileURLToPath(import.meta.url));

// Limits the escape-room bounty puts on a dossier: how much source text it
// may carry, how many renders and how large each may be, and how much
// room the game tree itself is allowed to take up.
const dossierLimits = {
  text_max_bytes: 163_840,
  screenshots: { max: 4, max_bytes: 262_144 },
  game_max_files: 993,
  game_max_bytes: 50_331_648,
  game_path_max_bytes: 1_000,
};

// Copy one repository folder into the hand-in directory, walking nested
// folders by hand so every staged file is a plain regular file. Returns
// how many files were staged, purely so the log line at the end can say
// what was handed in.
function stageFolder(folderName: string): number {
  const sourceDir = join(repoRoot, folderName);
  const stagedDir = join(handInDir, folderName);
  mkdirSync(stagedDir, { recursive: true });

  let stagedCount = 0;
  for (const entryName of readdirSync(sourceDir).sort()) {
    const sourcePath = join(sourceDir, entryName);
    const stagedPath = join(stagedDir, entryName);
    if (statSync(sourcePath).isDirectory()) {
      stagedCount += stageNested(sourcePath, stagedPath);
    } else {
      copyFileSync(sourcePath, stagedPath);
      stagedCount += 1;
    }
  }
  return stagedCount;
}

// The recursive half of stageFolder: mirror a subfolder file by file.
function stageNested(sourceDir: string, stagedDir: string): number {
  mkdirSync(stagedDir, { recursive: true });
  let stagedCount = 0;
  for (const entryName of readdirSync(sourceDir).sort()) {
    const sourcePath = join(sourceDir, entryName);
    const stagedPath = join(stagedDir, entryName);
    if (statSync(sourcePath).isDirectory()) {
      stagedCount += stageNested(sourcePath, stagedPath);
    } else {
      copyFileSync(sourcePath, stagedPath);
      stagedCount += 1;
    }
  }
  return stagedCount;
}

// Refuse to hand in a shaft with no door: without game/index.html there
// is no page for a player (or a judge) to open, and failing loudly here
// beats staging an entry that cannot be played.
const frontDoor = join(repoRoot, "game", "index.html");
if (!existsSync(frontDoor)) {
  throw new Error("game/index.html is missing; there is no escape room to hand in");
}

mkdirSync(handInDir, { recursive: true });
const gameFileCount = stageFolder("game");
const renderCount = stageFolder("screenshots");

// Build the dossier from the staged copy, not from the repository, so
// the bytes the judge reads are the bytes that were actually handed in.
const dossierBytes = buildDossier(handInDir, dossierLimits);
writeFileSync(join(handInDir, "dossier.json"), dossierBytes);

console.log(
  `staged ${gameFileCount} game files and ${renderCount} screenshots; ` +
    `dossier.json is ${dossierBytes.length} bytes`,
);
