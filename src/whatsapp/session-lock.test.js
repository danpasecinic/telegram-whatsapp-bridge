import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { clearStaleLocks } from "./session-lock.js";

function makeSessionDir(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "twb-session-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

test("removes dangling lock symlinks and keeps the session data", (t) => {
  const dir = makeSessionDir(t);
  fs.symlinkSync("old-container-14", path.join(dir, "SingletonLock"));
  fs.symlinkSync("/tmp/gone/socket", path.join(dir, "SingletonSocket"));
  fs.symlinkSync("12345", path.join(dir, "SingletonCookie"));
  fs.writeFileSync(path.join(dir, "Local State"), "{}");

  clearStaleLocks(dir);

  assert.deepEqual(fs.readdirSync(dir), ["Local State"]);
});

test("does nothing when the session directory does not exist", (t) => {
  const dir = path.join(makeSessionDir(t), "missing");
  assert.doesNotThrow(() => clearStaleLocks(dir));
});
