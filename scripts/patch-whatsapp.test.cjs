const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { applyPatches, patchSets } = require("./patch-whatsapp.cjs");

for (const { file, patches } of patchSets) {
  for (const patch of patches) {
    test(`installed whatsapp-web.js includes: ${patch.name}`, () => {
      assert.ok(fs.readFileSync(file, "utf8").includes(patch.new));
    });
  }
}

test("applies a patch once and leaves patched content alone", () => {
  const patches = [{ name: "swap", old: "before()", new: "after()" }];

  const first = applyPatches("x = before();", patches);
  const second = applyPatches(first, patches);

  assert.equal(first, "x = after();");
  assert.equal(second, "x = after();");
});

test("leaves content alone when the patched code is missing", () => {
  const patches = [{ name: "swap", old: "before()", new: "after()" }];

  assert.equal(applyPatches("other();", patches), "other();");
});
