import fs from "node:fs";
import path from "node:path";

const LOCK_FILES = ["SingletonLock", "SingletonSocket", "SingletonCookie"];

/** @param {string} sessionDir */
export function clearStaleLocks(sessionDir) {
  for (const name of LOCK_FILES) {
    fs.rmSync(path.join(sessionDir, name), { force: true });
  }
}
