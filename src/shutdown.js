import log from "./logger.js";

const SHUTDOWN_TIMEOUT_MS = 45_000;

/**
 * @param {string} signal
 * @param {{ telegram: { stop: (signal: string) => void }, whatsapp: { destroy: () => Promise<void> } }} services
 * @param {number} [timeoutMs]
 */
export async function shutdown(
  signal,
  { telegram, whatsapp },
  timeoutMs = SHUTDOWN_TIMEOUT_MS,
) {
  log.info(`Received ${signal}, shutting down...`);
  const steps = [() => telegram.stop(signal), () => whatsapp.destroy()];
  const run = async () => {
    for (const step of steps) {
      try {
        await step();
      } catch (err) {
        log.warn(`Shutdown step failed: ${err.message}`);
      }
    }
  };
  let timer;
  const giveUp = new Promise((resolve) => {
    timer = setTimeout(() => {
      log.warn("Shutdown took too long, exiting anyway");
      resolve(undefined);
    }, timeoutMs);
  });
  await Promise.race([run(), giveUp]);
  clearTimeout(timer);
}
