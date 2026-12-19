import { test } from "node:test";
import assert from "node:assert/strict";
import os from "node:os";
import path from "node:path";

process.env.TELEGRAM_BOT_TOKEN = "test-token";
process.env.TELEGRAM_ALERT_CHAT_ID = "";
process.env.WHATSAPP_CHAT_ID = "1234567890@newsletter";
process.env.LOG_DIR = path.join(os.tmpdir(), "twb-not-ready-test-logs");

const { sendMessage } = await import("./sender.js");
const { default: log } = await import("../logger.js");

test("reports a post skipped while WhatsApp is not ready", async () => {
  /** @type {string[]} */
  const errors = [];
  log.onError((message) => errors.push(message));

  assert.equal(await sendMessage("hello"), false);
  assert.deepEqual(errors, ["WhatsApp not ready, post skipped"]);
});
