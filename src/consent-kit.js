(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ConsentKit = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const DEFAULT_TEXT = {
    en: {
      title: "Your privacy choices",
      intro: "Choose which optional purposes you allow. Nothing optional is selected by default.",
      acceptAll: "Accept all",
      rejectAll: "Reject all",
      choose: "Choose",
      save: "Save choices",
      privacy: "Privacy choices",
      withdraw: "Turn off",
      required: "Required",
      optional: "Optional",
      reload: "Your choices were updated. Reload this page to apply withdrawals to scripts that already ran.",
      version: "This notice has changed. Please review your choices again."
    },
    hi: {
      title: "आपकी गोपनीयता संबंधी पसंद",
      intro: "चुनें कि आप किन वैकल्पिक उद्देश्यों की अनुमति देते हैं। डिफ़ॉल्ट रूप से कोई वैकल्पिक उद्देश्य चुना नहीं है।",
      acceptAll: "सभी स्वीकारें",
      rejectAll: "सभी अस्वीकारें",
      choose: "चुनें",
      save: "पसंद सहेजें",
      privacy: "गोपनीयता विकल्प",
      withdraw: "बंद करें",
      required: "आवश्यक",
      optional: "वैकल्पिक",
      reload: "आपकी पसंद अपडेट हो गई है। पहले से चल चुकी स्क्रिप्ट पर बदलाव लागू करने के लिए पेज रीफ़्रेश करें।",
      version: "इस सूचना में बदलाव हुआ है। कृपया अपनी पसंद फिर से चुनें।"
    }
  };

  function validateConfig(config) {
    if (!config || !Array.isArray(config.purposes) || !config.noticeVersion) {
      throw new Error("ConsentKit requires purposes[] and noticeVersion.");
    }
    const ids = new Set();
    for (const p of config.purposes) {
      if (!p.id || !p.label || typeof p.description !== "string" || typeof p.required !== "boolean") {
        throw new Error("Each purpose needs id, label, description and boolean required.");
      }
      if (ids.has(p.id)) throw new Error("Purpose IDs must be unique: " + p.id);
      ids.add(p.id);
    }
  }

  function safeRead(storage, key, version, purposes) {
    try {
      const raw = storage.getItem(key);
      if (!raw) return null;
      const record = JSON.parse(raw);
      if (!record || typeof record !== "object" ||
          record.noticeVersion !== version ||
          !record.purposes || typeof record.purposes !== "object" ||
          typeof record.timestamp !== "string" ||
          !Number.isFinite(Date.parse(record.timestamp))) return null;

      const clean = {};
      for (const p of purposes) {
        if (p.required) clean[p.id] = true;
        else if (typeof record.purposes[p.id] === "boolean") clean[p.id] = record.purposes[p.id];
        else return null;
      }
      return { purposes: clean, timestamp: record.timestamp, noticeVersion: version };
    } catch (_) {
      return null;
    }
  }

  function create(config, environment) {
    validateConfig(config);
    const env = environment || {};
    const doc = env.document || (typeof document !== "undefined" ? document : null);
    const storage = env.storage || (typeof localStorage !== "undefined" ? localStorage : null);
    const key = config.storageKey || "consent-kit-record";
    const texts = Object.assign({}, DEFAULT_TEXT, config.translations || {});
    let current = null;
    let panel = null;
    let status = null;

    function defaultPurposes(allowOptional) {
      const result = {};
      config.purposes.forEach(p => { result[p.id] = p.required ? true : !!allowOptional; });
      return result;
    }

    function read() {
      if (!storage) return null;
      return safeRead(storage, key, config.noticeVersion, config.purposes);
    }

    function save(purposes) {
      const record = {
        purposes: Object.assign({}, purposes),
        timestamp: new Date().toISOString(),
        noticeVersion: config.noticeVersion
      };
      current = record;
      try { if (storage) storage.setItem(key, JSON.stringify(record)); } catch (_) {}
      applyGates();
      return record;
    }

    function hasConsent(id) {
      const p = config.purposes.find(item => item.id === id);
      return !!(p && (p.required || (current && current.purposes[id] === true)));
    }

    function applyGates() {
      if (!doc || !current) return;
      const scripts = Array.from(doc.querySelectorAll('script[type="text/plain"][data-consent]'));
      scripts.forEach(node => {
        const purpose = node.getAttribute("data-consent");
        if (!hasConsent(purpose) || node.dataset.consentLoaded === "true") return;
        const live = doc.createElement("script");
        for (const attr of Array.from(node.attributes)) {
          if (attr.name !== "type" && attr.name !== "data-consent") live.setAttribute(attr.name, attr.value);
        }
        if (!node.getAttribute("src")) live.textContent = node.textContent;
        live.dataset.consentKitInjected = "true";
        node.dataset.consentLoaded = "true";
        if (node.parentNode) node.parentNode.insertBefore(live, node.nextSibling);
      });
    }

    function text(lang, name) {
      return (texts[lang] && texts[lang][name]) || DEFAULT_TEXT.en[name];
    }

    let noticeChanged = false;

    function open() {
      if (!doc) return;
      if (!panel) buildPanel();
      renderPanel(config.language || "en");
      if (status) {
        status.textContent = noticeChanged && !current ? text(config.language || "en", "version") : "";
      }
      panel.hidden = false;
      const saveBtn = panel.querySelector('[data-role="save"]');
      const focusTarget = saveBtn && !saveBtn.hidden ? saveBtn : panel.querySelector('[data-role="accept"]');
      if (focusTarget) focusTarget.focus();
    }

    function close() { if (panel) panel.hidden = true; }

    function buildPanel() {
      panel = doc.createElement("section");
      panel.className = "ck-panel";
      panel.setAttribute("role", "dialog");
      panel.setAttribute("aria-modal", "false");
      panel.setAttribute("aria-labelledby", "ck-title");
      panel.innerHTML = '<div class="ck-card"><h2 id="ck-title"></h2><p data-role="intro"></p><div data-role="purposes"></div><div class="ck-actions"><button type="button" data-role="accept"></button><button type="button" data-role="reject"></button><button type="button" data-role="choose"></button><button type="button" data-role="save" hidden></button></div><p class="ck-status" aria-live="polite"></p></div>';
      doc.body.appendChild(panel);
      panel.querySelector('[data-role="accept"]').addEventListener("click", () => { save(defaultPurposes(true)); close(); });
      panel.querySelector('[data-role="reject"]').addEventListener("click", () => { save(defaultPurposes(false)); close(); });
      panel.querySelector('[data-role="choose"]').addEventListener("click", () => {
        const saveBtn = panel.querySelector('[data-role="save"]');
        saveBtn.hidden = false;
        panel.querySelector('[data-role="choose"]').hidden = true;
        saveBtn.focus();
      });
      panel.querySelector('[data-role="save"]').addEventListener("click", () => {
        const choices = {};
        config.purposes.forEach(p => {
          const input = panel.querySelector('[data-purpose="' + p.id + '"]');
          choices[p.id] = p.required || !!(input && input.checked);
        });
        save(choices); close();
      });
      renderPanel(config.language || "en");
    }

    function renderPanel(lang) {
      if (!panel) return;
      panel.setAttribute("lang", lang);
      panel.querySelector("#ck-title").textContent = text(lang, "title");
      panel.querySelector('[data-role="intro"]').textContent = text(lang, "intro");
      panel.querySelector('[data-role="accept"]').textContent = text(lang, "acceptAll");
      panel.querySelector('[data-role="reject"]').textContent = text(lang, "rejectAll");
      panel.querySelector('[data-role="choose"]').textContent = text(lang, "choose");
      panel.querySelector('[data-role="save"]').textContent = text(lang, "save");
      const area = panel.querySelector('[data-role="purposes"]');
      status = panel.querySelector(".ck-status");
      area.innerHTML = "";
      config.purposes.forEach(p => {
        const row = doc.createElement("label");
        row.className = "ck-purpose";
        const checkbox = doc.createElement("input");
        checkbox.type = "checkbox";
        checkbox.setAttribute("data-purpose", p.id);
        checkbox.checked = p.required || !!(current && current.purposes[p.id]);
        checkbox.disabled = p.required;
        const copy = doc.createElement("span");
        const strong = doc.createElement("strong");
        strong.textContent = p.label;
        const desc = doc.createElement("small");
        desc.textContent = p.description;
        copy.appendChild(strong); copy.appendChild(desc);
        row.appendChild(checkbox); row.appendChild(copy);
        if (!p.required) {
          const off = doc.createElement("button");
          off.type = "button";
          off.textContent = text(lang, "withdraw");
          off.setAttribute("aria-label", text(lang, "withdraw") + " " + p.label);
          off.addEventListener("click", () => {
            withdraw(p.id);
            checkbox.checked = false;
          });
          row.appendChild(off);
        }
        area.appendChild(row);
      });
    }

    function mount() {
      if (!doc) return api;
      const privacy = doc.createElement("button");
      privacy.type = "button";
      privacy.className = "ck-privacy-link";
      privacy.textContent = text(config.language || "en", "privacy");
      privacy.addEventListener("click", open);
      doc.body.appendChild(privacy);
      const existing = read();
      if (existing) { current = existing; applyGates(); }
      else {
        try {
          const raw = storage && storage.getItem(key);
          const parsed = raw ? JSON.parse(raw) : null;
          noticeChanged = !!(parsed && typeof parsed === "object" && parsed.noticeVersion !== config.noticeVersion);
        } catch (_) {
          noticeChanged = false;
        }
        open();
      }
      return api;
    }

    function setLanguage(lang) {
      if (!texts[lang]) throw new Error("Unsupported language: " + lang);
      config.language = lang;
      if (doc) {
        const link = doc.querySelector(".ck-privacy-link");
        if (link) link.textContent = text(lang, "privacy");
        if (panel) renderPanel(lang);
      }
    }

    function withdraw(id) {
      const p = config.purposes.find(item => item.id === id);
      if (!p || p.required) return false;
      const choices = current ? Object.assign({}, current.purposes) : defaultPurposes(false);
      choices[id] = false;
      save(choices);
      if (status) status.textContent = text(config.language || "en", "reload");
      return true;
    }

    const api = { mount, open, close, save, withdraw, hasConsent, setLanguage, getRecord: () => current, applyGates };
    return api;
  }

  return { create, safeRead, DEFAULT_TEXT };
});