const fs = require("fs");
const path = require("path");

const librarySrc = path.join(__dirname, "../node_modules/whatsapp-web.js/src");

const mediaPatches = [
  {
    name: "newsletter media metadata (msg.avParams removed by WA Web)",
    old: "mediaMetadata: msg.avParams(),",
    new: "mediaMetadata: typeof msg.avParams === 'function' ? msg.avParams() : window.require('WAWebMediaMetadata').mediaMetadata(msg),",
  },
  {
    name: "media cache lookup guard",
    old: `        const shouldUseMediaCache = window
            .require('WAWebMediaDataUtils')
            .shouldUseMediaCache(
                window.require('WAWebMmsMediaTypes').castToV4(mediaObject.type),
            );`,
    new: `        let shouldUseMediaCache = false;
        try {
            shouldUseMediaCache = window
                .require('WAWebMediaDataUtils')
                .shouldUseMediaCache(
                    window.require('WAWebMmsMediaTypes').castToV4(mediaObject.type),
                );
        } catch {
            shouldUseMediaCache = false;
        }`,
  },
];

const qrPatches = [
  {
    name: "emit the QR code painted on the login page",
    old: `                        const onRefChange = (_, ref) => {
                            if (ref == null) return;
                            window.onQRChangedEvent(getQR(ref));
                        };

                        window.onQRChangedEvent(
                            getQR(window.require('WAWebConnModel').Conn.ref),
                        ); // initial qr`,
    new: `                        let lastQR = null;
                        let paintedQRSeen = false;

                        const emitQR = (code) => {
                            if (!code || code === lastQR) return;
                            lastQR = code;
                            window.onQRChangedEvent(code);
                        };

                        const emitPaintedQR = () => {
                            const holder = document.querySelector('[data-ref]');
                            const code = holder?.getAttribute('data-ref');
                            if (!code || !holder.querySelector('canvas')) {
                                return false;
                            }
                            paintedQRSeen = true;
                            emitQR(code);
                            return true;
                        };

                        const onRefChange = (_, ref) => {
                            if (ref == null) return;
                            if (!emitPaintedQR() && !paintedQRSeen) {
                                emitQR(getQR(ref));
                            }
                        };

                        if (!emitPaintedQR()) {
                            const ref = window.require('WAWebConnModel').Conn.ref;
                            if (ref) emitQR(getQR(ref));
                        }

                        const qrObserver = new MutationObserver(emitPaintedQR);
                        qrObserver.observe(document.body, {
                            subtree: true,
                            childList: true,
                            attributes: true,
                            attributeFilter: ['data-ref'],
                        });`,
  },
  {
    name: "stop watching the QR code after login",
    old: `                            .BackendEventBus.on('open_socket_stream', () => {
                                window
                                    .require('WAWebConnModel')`,
    new: `                            .BackendEventBus.on('open_socket_stream', () => {
                                qrObserver.disconnect();
                                window
                                    .require('WAWebConnModel')`,
  },
  {
    name: "refresh an idle QR code through the event bus",
    old: `                        await this.pupPage.evaluate(() => {
                            window.require('WAWebCmd').Cmd.refreshQR();
                        });`,
    new: `                        await this.pupPage
                            .evaluate(() => {
                                const bus = window.require(
                                    'WAWebBackendEventBus',
                                ).BackendEventBus;
                                if (typeof bus?.triggerRefreshQR === 'function') {
                                    return bus.triggerRefreshQR();
                                }
                                return window.require('WAWebCmd').Cmd.refreshQR();
                            })
                            .catch(() => {});`,
  },
];

const patchSets = [
  {
    file: path.join(librarySrc, "util/Injected/Utils.js"),
    patches: mediaPatches,
  },
  { file: path.join(librarySrc, "Client.js"), patches: qrPatches },
];

function applyPatches(content, patches) {
  return patches.reduce(
    (result, patch) => {
      if (result.content.includes(patch.new)) {
        console.log(`[patch] "${patch.name}" already applied`);
        return result;
      }
      if (!result.content.includes(patch.old)) {
        console.log(`[patch] "${patch.name}" not needed or code changed`);
        return result;
      }
      console.log(`[patch] Applied: ${patch.name}`);
      return {
        content: result.content.replace(patch.old, () => patch.new),
        applied: [...result.applied, patch.name],
      };
    },
    { content, applied: [] },
  );
}

function patchLibrary() {
  if (!fs.existsSync(librarySrc)) {
    console.log("[patch] whatsapp-web.js not installed yet, skipping patch");
    return;
  }

  for (const { file, patches } of patchSets) {
    const { content, applied } = applyPatches(
      fs.readFileSync(file, "utf8"),
      patches,
    );
    if (applied.length > 0) fs.writeFileSync(file, content);
  }
}

if (require.main === module) patchLibrary();

module.exports = { applyPatches, patchSets };
