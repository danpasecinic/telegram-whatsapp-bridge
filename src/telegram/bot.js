import { Telegraf } from "telegraf";
import log from "../logger.js";

export const HANDLER_TIMEOUT_MS = 600_000;

/**
 * @param {string} token
 * @param {(message: string) => void} [reportError]
 */
export function createBot(
  token,
  reportError = (message) => log.error(message),
) {
  const bot = new Telegraf(token, { handlerTimeout: HANDLER_TIMEOUT_MS });
  bot.catch((err) =>
    reportError(`Failed to process Telegram post: ${err.message}`),
  );
  return bot;
}
