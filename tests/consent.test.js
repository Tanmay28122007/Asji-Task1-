const test = require("node:test");
const assert = require("node:assert/strict");
const { safeRead, create } = require("../src/consent-kit.js");

function memoryStorage(initial = {}) {
  const data = { ...initial };
  return {
    getItem(k) { return Object.prototype.hasOwnProperty.call(data, k) ? data[k] : null; },
    setItem(k, v) { data[k] = String(v); },
    data
  };
}
const config = {
  noticeVersion: "1",
  storageKey: "test",
  purposes: [
    { id: "essential", label: "Essential", description: "Required", required: true },
    { id: "analytics", label: "Analytics", description: "Optional", required: false }
  ]
};

test("nothing is allowed before a consent record exists", () => {
  const kit = create(config, { storage: memoryStorage() });
  assert.equal(kit.hasConsent("analytics"), false);
  assert.equal(kit.hasConsent("essential"), true);
});

test("accepting analytics stores a record and grants consent", () => {
  const storage = memoryStorage();
  const kit = create(config, { storage });
  const record = kit.save({ essential: true, analytics: true });
  assert.equal(kit.hasConsent("analytics"), true);
  assert.equal(record.noticeVersion, "1");
  assert.ok(Date.parse(record.timestamp));
});

test("reject all keeps required purpose and rejects optional purpose", () => {
  const kit = create(config, { storage: memoryStorage() });
  kit.save({ essential: true, analytics: false });
  assert.equal(kit.hasConsent("essential"), true);
  assert.equal(kit.hasConsent("analytics"), false);
});

test("withdrawal turns an optional purpose off", () => {
  const kit = create(config, { storage: memoryStorage() });
  kit.save({ essential: true, analytics: true });
  assert.equal(kit.withdraw("analytics"), true);
  assert.equal(kit.hasConsent("analytics"), false);
});

test("broken saved record fails closed", () => {
  const storage = memoryStorage({ test: "{not-json" });
  assert.equal(safeRead(storage, "test", "1", config.purposes), null);
});

test("notice version change invalidates old record", () => {
  const storage = memoryStorage({
    test: JSON.stringify({ purposes: { essential: true, analytics: true }, timestamp: new Date().toISOString(), noticeVersion: "old" })
  });
  assert.equal(safeRead(storage, "test", "1", config.purposes), null);
});

test("blocked storage does not crash consent save", () => {
  const blocked = { getItem() { throw new Error("blocked"); }, setItem() { throw new Error("blocked"); } };
  const kit = create(config, { storage: blocked });
  assert.doesNotThrow(() => kit.save({ essential: true, analytics: false }));
  assert.equal(kit.hasConsent("analytics"), false);
});

test("unknown purpose cannot be withdrawn", () => {
  const kit = create(config, { storage: memoryStorage() });
  assert.equal(kit.withdraw("missing"), false);
});

function mockScriptNode(attrs) {
  const map = { ...attrs };
  return {
    dataset: {},
    textContent: "",
    nextSibling: null,
    parentNode: null,
    attributes: Object.entries(map).map(([name, value]) => ({ name, value })),
    getAttribute(name) { return Object.prototype.hasOwnProperty.call(map, name) ? map[name] : null; }
  };
}

function mockDocumentWithScript(attrs) {
  const injected = [];
  const node = mockScriptNode(attrs);
  node.parentNode = {
    insertBefore(el) { injected.push(el); }
  };
  const doc = {
    querySelectorAll(selector) {
      return selector === 'script[type="text/plain"][data-consent]' ? [node] : [];
    },
    createElement() {
      const created = {
        dataset: {},
        textContent: "",
        attrs: {},
        setAttribute(name, value) { this.attrs[name] = value; }
      };
      return created;
    }
  };
  return { doc, node, injected };
}

test("script gate does not run gated script before consent", () => {
  const { doc, injected } = mockDocumentWithScript({
    type: "text/plain",
    "data-consent": "analytics",
    src: "dummy-analytics.js"
  });
  const kit = create(config, { storage: memoryStorage(), document: doc });
  kit.applyGates();
  assert.equal(injected.length, 0);
});

test("script gate injects live script once after consent is granted", () => {
  const { doc, node, injected } = mockDocumentWithScript({
    type: "text/plain",
    "data-consent": "analytics",
    src: "dummy-analytics.js"
  });
  const kit = create(config, { storage: memoryStorage(), document: doc });
  kit.save({ essential: true, analytics: true });
  kit.applyGates();
  assert.equal(injected.length, 1);
  assert.equal(injected[0].attrs.src, "dummy-analytics.js");
  assert.equal(injected[0].attrs.type, undefined);
  assert.equal(injected[0].attrs["data-consent"], undefined);
  assert.equal(node.dataset.consentLoaded, "true");
});

test("script gate does not inject script when analytics is rejected", () => {
  const { doc, injected } = mockDocumentWithScript({
    type: "text/plain",
    "data-consent": "analytics",
    src: "dummy-analytics.js"
  });
  const kit = create(config, { storage: memoryStorage(), document: doc });
  kit.save({ essential: true, analytics: false });
  assert.equal(injected.length, 0);
});
