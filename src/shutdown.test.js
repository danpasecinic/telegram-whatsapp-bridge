import { test } from "node:test";
import assert from "node:assert/strict";
import os from "node:os";
import path from "node:path";

process.env.TELEGRAM_BOT_TOKEN = "test-token";
process.env.TELEGRAM_ALERT_CHAT_ID = "";
process.env.LOG_DIR = path.join(os.tmpdir(), "twb-shutdown-test-logs");

const { shutdown } = await import("./shutdown.js");

test("waits until the WhatsApp browser has closed", async () => {
  let closed = false;
  const whatsapp = {
    destroy: async () => {
      await new Promise((resolve) => setTimeout(resolve, 20));
      closed = true;
    },
  };

  await shutdown("SIGTERM", { telegram: { stop: () => {} }, whatsapp });

  assert.equal(closed, true);
});

test("still closes WhatsApp when the Telegram bot was not running", async () => {
  let closed = false;
  const telegram = {
    stop: () => {
      throw new Error("Bot is not running!");
    },
  };
  const whatsapp = {
    destroy: async () => {
      closed = true;
    },
  };

  await shutdown("SIGTERM", { telegram, whatsapp });

  assert.equal(closed, true);
});

test("gives up waiting for a browser that never closes", async () => {
  const whatsapp = { destroy: () => new Promise(() => {}) };
  const started = Date.now();

  await shutdown("crash", { telegram: { stop: () => {} }, whatsapp }, 50);

  assert.ok(Date.now() - started < 1000);
});
