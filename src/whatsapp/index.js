import { config } from "../config.js";
import log from "../logger.js";
import { client, initialize, destroy } from "./client.js";
import { resolveChannelIfNeeded, listChats } from "./channel.js";
import { hadMedia } from "./message-store.js";
import { sendMessage, editMessage, sendPhoto, sendVideo } from "./sender.js";

client.on("ready", async () => {
  try {
    await resolveChannelIfNeeded();
    if (!config.whatsapp.chatId) await listChats();
  } catch (err) {
    log.error(`Failed to look up WhatsApp chats: ${err.message}`);
  }
});

export {
  initialize,
  destroy,
  hadMedia,
  sendMessage,
  editMessage,
  sendPhoto,
  sendVideo,
};
