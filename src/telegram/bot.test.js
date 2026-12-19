import { test } from "node:test";
import assert from "node:assert/strict";
import os from "node:os";
import path from "node:path";

process.env.TELEGRAM_BOT_TOKEN = "123:test-token";
process.env.TELEGRAM_ALERT_CHAT_ID = "";
process.env.LOG_DIR = path.join(os.tmpdir(), "twb-bot-test-logs");

const { createBot, HANDLER_TIMEOUT_MS } = await import("./bot.js");

const botInfo = {
  id: 1,
  is_bot: true,
  first_name: "Bridge",
  username: "bridge_bot",
  can_join_groups: false,
  can_read_all_group_messages: false,
  supports_inline_queries: false,
};

const channelPost = {
  update_id: 1,
  channel_post: {
    message_id: 1,
    date: 0,
    chat: { id: -1001, type: "channel", title: "Channel" },
    text: "hello",
  },
};

test("gives slow uploads ten minutes before Telegraf gives up", () => {
  assert.equal(HANDLER_TIMEOUT_MS, 600_000);
  assert.equal(
    createBot("123:test-token").options.handlerTimeout,
    HANDLER_TIMEOUT_MS,
  );
});

test("a failing post is reported instead of stopping the bot", async () => {
  const errors = [];
  const bot = createBot("123:test-token", (message) => errors.push(message));
  bot.botInfo = botInfo;
  bot.on("channel_post", () => {
    throw new Error("upload failed");
  });

  await assert.doesNotReject(bot.handleUpdate(channelPost));
  assert.deepEqual(errors, ["Failed to process Telegram post: upload failed"]);
});
