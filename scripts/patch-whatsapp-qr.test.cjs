const { test } = require("node:test");
const assert = require("node:assert/strict");
const { patchSets } = require("./patch-whatsapp.cjs");

const qrPatch = patchSets
  .flatMap(({ patches }) => patches)
  .find(({ name }) => name === "emit the QR code painted on the login page");

function openLoginPage(initialCode) {
  const emitted = [];
  const page = { code: initialCode, observing: false };
  const listeners = {};

  const document = {
    body: {},
    querySelector: () =>
      page.code && {
        getAttribute: () => page.code,
        querySelector: () => ({}),
      },
  };
  class MutationObserver {
    constructor(callback) {
      page.mutate = () => page.observing && callback();
    }
    observe() {
      page.observing = true;
    }
    disconnect() {
      page.observing = false;
    }
  }
  const modules = {
    WAWebConnModel: { Conn: { ref: "ref", on() {}, off() {} } },
    WAWebBackendEventBus: {
      BackendEventBus: {
        on: (event, listener) => (listeners[event] = listener),
      },
    },
  };
  const window = {
    onQRChangedEvent: (code) => emitted.push(code),
    require: (name) => modules[name],
  };

  new Function("window", "document", "MutationObserver", "getQR", qrPatch.new)(
    window,
    document,
    MutationObserver,
    (ref) => `rebuilt:${ref}`,
  );

  return {
    emitted,
    paint: (code) => {
      page.code = code;
      page.mutate();
    },
    logIn: () => listeners.open_socket_stream(),
  };
}

test("emits the painted code when it is already on the page", () => {
  assert.deepEqual(openLoginPage("painted").emitted, ["painted"]);
});

test("emits nothing until a late page paints its code", () => {
  const page = openLoginPage(null);
  assert.deepEqual(page.emitted, []);

  page.paint("painted");
  assert.deepEqual(page.emitted, ["painted"]);
});

test("emits each new code once", () => {
  const page = openLoginPage("first");
  page.paint("first");
  page.paint("second");
  assert.deepEqual(page.emitted, ["first", "second"]);
});

test("stops emitting codes after login", () => {
  const page = openLoginPage("first");
  page.logIn();
  page.paint("second");
  assert.deepEqual(page.emitted, ["first"]);
});
