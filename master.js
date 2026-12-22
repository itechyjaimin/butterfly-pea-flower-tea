(() => {
  "use strict";

  /* ----------------------------------------------------------
     Master Customization Studio (Client-side preview lock)
     Default passphrase: Ridyham@2026
  ---------------------------------------------------------- */
  const SALT = "nbr-bpt-2026-v1:";
  const PASS_HASH = "16f23b4cf24ff4871a2263c65ab4adec04b90ad1daffd436b1e6f18062e8afa1";
  const SESSION_KEY = "nbr_master_session_v1";
  const ATTEMPT_KEY = "nbr_master_attempts_v1";
  const CONFIG_KEY = "nbr_site_config_v1";
  const ENQUIRIES_KEY = "nbr_enquiries_v1";
  const TOKEN_KEY = "nbr_admin_token_v1";
  const SESSION_TTL_MS = 30 * 60 * 1000;
  const MAX_ATTEMPTS = 5;
  const LOCKOUT_MS = 2 * 60 * 1000;

  const DEFAULT_CONFIG = {
    brandName: "Natural by Ridyham",
    organicTag: "certified organic",
    headlineTop: "Butterfly Pea",
    headlineAccent: "Flower Tea",
    subtitle: "Premium Quality Herbal Tea — Soothing Aroma & Delicate Taste",
    intro: "Perfect at any time, morning or night. Start your day with a refreshing cup, or unwind in the evening with this naturally calming herbal tea.",
    primaryColor: "#2D3A8C",
    lavenderColor: "#E6E4F2",
    bgColor: "#FFFFFF",
    inkColor: "#1F2430",
    whatsappNumber: "919898583789",
    whatsappDisplay: "+91 98985 83789",
    whatsappMessage: "Hi, I would like to enquire about Butterfly Pea Flower Tea (100g).",
    emailPrimary: "info@ridyhamglobalsolutions.com",
    emailSecondary: "ridyhamglobalsolutions@gmail.com",
    websiteUrl: "https://www.ridyhamglobalsolutions.com",
    websiteDisplay: "www.ridyhamglobalsolutions.com",
    ingredients: "100% Butterfly Pea Flower",
    netWeight: "100g",
    bestBefore: "18 months from the date of manufacturing",
    storage: "Store under cool & dry condition",
    fssai: "10725994000111",
    companyName: "Ridyham Global Solutions",
    showBenefits: true,
    showBrew: true,
    showSpecs: true,
    showReviews: true,
    showEnquiry: true,
    showFloatingWa: true,
    reviewsKicker: "Customer Love",
    reviewsTitle: "What Tea Lovers Say",
    reviewsDesc: "Replace these sample cards with your verified customer reviews inside Master Studio.",
    reviews: [
      {
        name: "Sample Customer 1",
        location: "Verified Buyer (Edit in Master)",
        rating: 5,
        text: "Soothing floral aroma and such a vibrant blue infusion. Add your real customer feedback right from Master Studio."
      },
      {
        name: "Sample Customer 2",
        location: "Verified Buyer (Edit in Master)",
        rating: 5,
        text: "Love the plastic-free 100g pouch and delicate taste in the evening. Customize or delete this review anytime."
      },
      {
        name: "Sample Customer 3",
        location: "Verified Buyer (Edit in Master)",
        rating: 5,
        text: "Pure single-ingredient herbal tea with zero artificial colour. Paste your first WhatsApp review here."
      }
    ]
  };

  let baseConfig = { ...DEFAULT_CONFIG };
  let draftConfig = { ...DEFAULT_CONFIG };
  let timerHandle = null;

  const loginView = document.getElementById("loginView");
  const dashboardView = document.getElementById("dashboardView");
  const loginForm = document.getElementById("loginForm");
  const passphraseInput = document.getElementById("passphraseInput");
  const loginStatus = document.getElementById("loginStatus");
  const logoutBtn = document.getElementById("logoutBtn");
  const sessionTimer = document.getElementById("sessionTimer");
  const studioStatus = document.getElementById("studioStatus");
  const customizerForm = document.getElementById("customizerForm");
  const previewFrame = document.getElementById("previewFrame");
  const iframeWrap = document.getElementById("iframeWrap");
  const saveBtn = document.getElementById("saveBtn");
  const publishLiveBtn = document.getElementById("publishLiveBtn");
  const exportBtn = document.getElementById("exportBtn");
  const resetBtn = document.getElementById("resetBtn");
  const refreshPreviewBtn = document.getElementById("refreshPreviewBtn");
  const adminTokenInput = document.getElementById("adminTokenInput");
  const reviewsEditorList = document.getElementById("reviewsEditorList");
  const addReviewBtn = document.getElementById("addReviewBtn");
  const enquiryList = document.getElementById("enquiryList");
  const enquiryCountBadge = document.getElementById("enquiryCountBadge");
  const refreshEnquiriesBtn = document.getElementById("refreshEnquiriesBtn");
  const exportCsvBtn = document.getElementById("exportCsvBtn");
  const clearEnquiriesBtn = document.getElementById("clearEnquiriesBtn");

  const isHex = (v) => /^#[0-9a-fA-F]{6}$/.test(String(v || "").trim());

  async function sha256Hex(text) {
    const buf = new TextEncoder().encode(text);
    const digest = await crypto.subtle.digest("SHA-256", buf);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }

  function setStatus(el, msg, kind = "") {
    if (!el) return;
    el.textContent = msg;
    el.classList.remove("is-error", "is-ok");
    if (kind === "error") el.classList.add("is-error");
    if (kind === "ok") el.classList.add("is-ok");
  }

  function getSession() {
    try {
      const raw = JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null");
      if (!raw || typeof raw.expiresAt !== "number" || Date.now() > raw.expiresAt) {
        sessionStorage.removeItem(SESSION_KEY);
        return null;
      }
      return raw;
    } catch {
      return null;
    }
  }

  function getAttempts() {
    try {
      const raw = JSON.parse(sessionStorage.getItem(ATTEMPT_KEY) || "{}");
      return { count: Number(raw.count) || 0, lockUntil: Number(raw.lockUntil) || 0 };
    } catch {
      return { count: 0, lockUntil: 0 };
    }
  }

  function saveAttempts(state) {
    try {
      sessionStorage.setItem(ATTEMPT_KEY, JSON.stringify(state));
    } catch {
      /* ignore */
    }
  }

  function updateClock() {
    const session = getSession();
    if (!session) {
      lockStudio();
      return;
    }
    const mins = Math.max(1, Math.ceil((session.expiresAt - Date.now()) / 60000));
    if (sessionTimer) sessionTimer.textContent = `Session active • ${mins}m left`;
  }

  function lockStudio() {
    clearInterval(timerHandle);
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      /* ignore */
    }
    dashboardView.classList.add("hidden");
    logoutBtn.classList.add("hidden");
    loginView.classList.remove("hidden");
    if (passphraseInput) passphraseInput.value = "";
  }

  function populateForm(cfg) {
    if (!customizerForm) return;
    customizerForm.querySelectorAll("[data-key]").forEach((input) => {
      const key = input.dataset.key;
      if (input.type === "checkbox") {
        input.checked = Boolean(cfg[key]);
      } else {
        input.value = cfg[key] ?? "";
      }
    });
    customizerForm.querySelectorAll("[data-hex-for]").forEach((hexInput) => {
      const key = hexInput.dataset.hexFor;
      hexInput.value = cfg[key] ?? "";
    });
    renderReviewsEditor();
  }

  function renderReviewsEditor() {
    if (!reviewsEditorList) return;
    if (!Array.isArray(draftConfig.reviews)) draftConfig.reviews = [];
    reviewsEditorList.textContent = "";

    if (draftConfig.reviews.length === 0) {
      const empty = document.createElement("div");
      empty.className = "enquiry-empty";
      empty.textContent = "No reviews yet. Click '+ Add Review' to add your first customer review.";
      reviewsEditorList.appendChild(empty);
      return;
    }

    draftConfig.reviews.forEach((item, index) => {
      const card = document.createElement("div");
      card.className = "review-editor-card";

      const head = document.createElement("div");
      head.className = "review-editor-head";
      const label = document.createElement("strong");
      label.textContent = `Review #${index + 1}`;
      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "dev-btn dev-btn-danger";
      delBtn.textContent = "Delete";
      delBtn.addEventListener("click", () => {
        draftConfig.reviews.splice(index, 1);
        renderReviewsEditor();
        pushLivePreview();
      });
      head.appendChild(label);
      head.appendChild(delBtn);
      card.appendChild(head);

      const row = document.createElement("div");
      row.className = "two-col";

      const nameField = document.createElement("label");
      nameField.className = "field";
      const nameSpan = document.createElement("span");
      nameSpan.textContent = "Name";
      const nameInput = document.createElement("input");
      nameInput.type = "text";
      nameInput.maxLength = 60;
      nameInput.value = item.name || "";
      nameInput.addEventListener("input", () => {
        draftConfig.reviews[index].name = nameInput.value;
        pushLivePreview();
      });
      nameField.appendChild(nameSpan);
      nameField.appendChild(nameInput);

      const ratingField = document.createElement("label");
      ratingField.className = "field";
      const ratingSpan = document.createElement("span");
      ratingSpan.textContent = "Rating";
      const ratingSelect = document.createElement("select");
      [5, 4, 3, 2, 1].forEach((stars) => {
        const opt = document.createElement("option");
        opt.value = String(stars);
        opt.textContent = `${"★".repeat(stars)} (${stars})`;
        if ((Number(item.rating) || 5) === stars) opt.selected = true;
        ratingSelect.appendChild(opt);
      });
      ratingSelect.addEventListener("change", () => {
        draftConfig.reviews[index].rating = Number(ratingSelect.value);
        pushLivePreview();
      });
      ratingField.appendChild(ratingSpan);
      ratingField.appendChild(ratingSelect);

      row.appendChild(nameField);
      row.appendChild(ratingField);
      card.appendChild(row);

      const locField = document.createElement("label");
      locField.className = "field";
      const locSpan = document.createElement("span");
      locSpan.textContent = "City / Label";
      const locInput = document.createElement("input");
      locInput.type = "text";
      locInput.maxLength = 60;
      locInput.value = item.location || "";
      locInput.placeholder = "e.g. Mumbai • Verified Buyer";
      locInput.addEventListener("input", () => {
        draftConfig.reviews[index].location = locInput.value;
        pushLivePreview();
      });
      locField.appendChild(locSpan);
      locField.appendChild(locInput);
      card.appendChild(locField);

      const textField = document.createElement("label");
      textField.className = "field";
      const textSpan = document.createElement("span");
      textSpan.textContent = "Review Text";
      const textArea = document.createElement("textarea");
      textArea.rows = 2;
      textArea.maxLength = 320;
      textArea.value = item.text || "";
      textArea.addEventListener("input", () => {
        draftConfig.reviews[index].text = textArea.value;
        pushLivePreview();
      });
      textField.appendChild(textSpan);
      textField.appendChild(textArea);
      card.appendChild(textField);

      reviewsEditorList.appendChild(card);
    });
  }

  if (addReviewBtn) {
    addReviewBtn.addEventListener("click", () => {
      if (!Array.isArray(draftConfig.reviews)) draftConfig.reviews = [];
      if (draftConfig.reviews.length >= 20) {
        setStatus(studioStatus, "Maximum 20 reviews supported.", "error");
        return;
      }
      draftConfig.reviews.push({
        name: "New Customer",
        location: "Verified Buyer",
        rating: 5,
        text: "Write the customer's review here."
      });
      renderReviewsEditor();
      pushLivePreview();
    });
  }

  function pushLivePreview() {
    if (previewFrame && previewFrame.contentWindow) {
      previewFrame.contentWindow.postMessage(
        { type: "NBR_LIVE_CONFIG", payload: draftConfig },
        window.location.origin
      );
    }
  }

  const getAdminHeaders = () => {
    const token = (adminTokenInput && adminTokenInput.value.trim()) || sessionStorage.getItem(TOKEN_KEY) || "";
    return token ? { "X-Admin-Token": token } : {};
  };

  if (adminTokenInput) {
    try {
      adminTokenInput.value = sessionStorage.getItem(TOKEN_KEY) || "";
    } catch {
      /* ignore */
    }
    adminTokenInput.addEventListener("input", () => {
      try {
        sessionStorage.setItem(TOKEN_KEY, adminTokenInput.value.trim());
      } catch {
        /* ignore */
      }
    });
  }

  async function loadConfig() {
    try {
      const res = await fetch("site-config.json", { cache: "no-store" });
      if (res.ok) {
        const remote = await res.json();
        baseConfig = { ...DEFAULT_CONFIG, ...remote };
      }
    } catch {
      baseConfig = { ...DEFAULT_CONFIG };
    }

    try {
      const cloudRes = await fetch("/api/config", { cache: "no-store" });
      if (cloudRes.ok) {
        const cloudData = await cloudRes.json();
        if (cloudData && cloudData.config && typeof cloudData.config === "object") {
          baseConfig = { ...baseConfig, ...cloudData.config };
        }
      }
    } catch {
      /* running locally without Cloudflare Pages Functions */
    }

    let local = null;
    try {
      const raw = localStorage.getItem(CONFIG_KEY);
      if (raw) local = JSON.parse(raw);
    } catch {
      local = null;
    }

    draftConfig = local ? { ...baseConfig, ...local } : { ...baseConfig };
    populateForm(draftConfig);
    pushLivePreview();
  }

  async function showStudio() {
    loginView.classList.add("hidden");
    dashboardView.classList.remove("hidden");
    logoutBtn.classList.remove("hidden");
    updateClock();
    clearInterval(timerHandle);
    timerHandle = setInterval(updateClock, 30000);
    await loadConfig();
    renderEnquiries();
  }

  /* Saved Enquiries List */
  function readEnquiries() {
    try {
      const parsed = JSON.parse(localStorage.getItem(ENQUIRIES_KEY) || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  async function fetchCloudEnquiries() {
    try {
      const res = await fetch("/api/enquiries", {
        cache: "no-store",
        headers: getAdminHeaders()
      });
      if (res.ok) {
        const data = await res.json();
        if (data && data.source === "kv" && Array.isArray(data.items)) {
          return data.items;
        }
      }
    } catch {
      /* fall back to localStorage */
    }
    return null;
  }

  async function renderEnquiries() {
    const cloudItems = await fetchCloudEnquiries();
    const items = cloudItems !== null ? cloudItems : readEnquiries();
    if (enquiryCountBadge) enquiryCountBadge.textContent = String(items.length);
    if (!enquiryList) return;

    enquiryList.textContent = "";

    if (items.length === 0) {
      const empty = document.createElement("div");
      empty.className = "enquiry-empty";
      empty.textContent = "No enquiries saved yet. When someone submits the WhatsApp enquiry form on this browser, their details appear here.";
      enquiryList.appendChild(empty);
      return;
    }

    items.forEach((entry) => {
      const card = document.createElement("article");
      card.className = "enquiry-item";

      const head = document.createElement("div");
      head.className = "enquiry-item-head";

      const nameEl = document.createElement("strong");
      nameEl.textContent = String(entry.name || "Unknown");

      const dateEl = document.createElement("small");
      const dt = entry.createdAt ? new Date(entry.createdAt) : null;
      dateEl.textContent = dt && !Number.isNaN(dt.getTime())
        ? dt.toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })
        : "";

      head.appendChild(nameEl);
      head.appendChild(dateEl);
      card.appendChild(head);

      if (entry.email) {
        const emailLink = document.createElement("a");
        emailLink.className = "enquiry-email";
        emailLink.href = `mailto:${encodeURIComponent(String(entry.email))}`;
        emailLink.textContent = String(entry.email);
        card.appendChild(emailLink);
      }

      const msgEl = document.createElement("p");
      msgEl.textContent = String(entry.message || "");
      card.appendChild(msgEl);

      enquiryList.appendChild(card);
    });
  }

  const csvCell = (val) => {
    const str = String(val ?? "");
    const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
    return `"${safe.replace(/"/g, '""')}"`;
  };

  if (refreshEnquiriesBtn) {
    refreshEnquiriesBtn.addEventListener("click", () => {
      renderEnquiries();
      setStatus(studioStatus, "Enquiries list refreshed.", "ok");
    });
  }

  if (exportCsvBtn) {
    exportCsvBtn.addEventListener("click", async () => {
      const cloudItems = await fetchCloudEnquiries();
      const items = cloudItems !== null ? cloudItems : readEnquiries();
      if (items.length === 0) {
        setStatus(studioStatus, "No enquiries to export yet.", "error");
        return;
      }
      const rows = [
        ["Date", "Name", "Email", "Message"].map(csvCell).join(","),
        ...items.map((e) => [e.createdAt || "", e.name || "", e.email || "", e.message || ""].map(csvCell).join(","))
      ];
      const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "butterfly-pea-enquiries.csv";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setStatus(studioStatus, `Exported ${items.length} enquiry record(s) to CSV.`, "ok");
    });
  }

  if (clearEnquiriesBtn) {
    clearEnquiriesBtn.addEventListener("click", async () => {
      try {
        localStorage.removeItem(ENQUIRIES_KEY);
      } catch {
        /* ignore */
      }
      try {
        await fetch("/api/enquiries", {
          method: "DELETE",
          headers: getAdminHeaders()
        });
      } catch {
        /* ignore when running locally */
      }
      await renderEnquiries();
      setStatus(studioStatus, "Cleared saved enquiries.", "ok");
    });
  }

  /* Publish Live to Cloudflare KV */
  if (publishLiveBtn) {
    publishLiveBtn.addEventListener("click", async () => {
      setStatus(studioStatus, "Publishing changes live to Cloudflare…");
      try {
        const res = await fetch("/api/config", {
          method: "PUT",
          headers: {
            "content-type": "application/json",
            ...getAdminHeaders()
          },
          body: JSON.stringify(draftConfig)
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setStatus(
            studioStatus,
            data.error || "Could not publish live. Check your Cloudflare KV binding (SITE_DATA) and Admin Token.",
            "error"
          );
          return;
        }
        try {
          localStorage.removeItem(CONFIG_KEY);
        } catch {
          /* ignore */
        }
        baseConfig = { ...draftConfig };
        pushLivePreview();
        setStatus(
          studioStatus,
          "Published live! Every visitor worldwide will now see your updated page.",
          "ok"
        );
      } catch {
        setStatus(
          studioStatus,
          "Cloudflare API (/api/config) is not reachable locally. Deploy to Cloudflare Pages with SITE_DATA KV binding, or use Export JSON.",
          "error"
        );
      }
    });
  }

  if (getSession()) {
    showStudio();
  }

  /* Login Handler */
  if (loginForm && passphraseInput) {
    loginForm.addEventListener("submit", async (event) => {
      event.preventDefault();

      const attempts = getAttempts();
      if (attempts.lockUntil > Date.now()) {
        const secs = Math.ceil((attempts.lockUntil - Date.now()) / 1000);
        setStatus(loginStatus, `Too many attempts. Try again in ${secs}s.`, "error");
        return;
      }

      const candidate = passphraseInput.value;
      if (!candidate) {
        setStatus(loginStatus, "Please enter your passphrase.", "error");
        passphraseInput.focus();
        return;
      }

      const hash = await sha256Hex(`${SALT}${candidate}`);
      if (hash === PASS_HASH) {
        saveAttempts({ count: 0, lockUntil: 0 });
        try {
          sessionStorage.setItem(
            SESSION_KEY,
            JSON.stringify({ expiresAt: Date.now() + SESSION_TTL_MS })
          );
        } catch {
          /* ignore */
        }
        setStatus(loginStatus, "");
        showStudio();
      } else {
        const nextCount = attempts.count + 1;
        if (nextCount >= MAX_ATTEMPTS) {
          saveAttempts({ count: 0, lockUntil: Date.now() + LOCKOUT_MS });
          setStatus(loginStatus, "Locked for 2 minutes after 5 failed attempts.", "error");
        } else {
          saveAttempts({ count: nextCount, lockUntil: 0 });
          setStatus(loginStatus, `Incorrect passphrase (${MAX_ATTEMPTS - nextCount} left).`, "error");
        }
        passphraseInput.select();
      }
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      lockStudio();
      setStatus(loginStatus, "Signed out cleanly.");
    });
  }

  /* Tabs */
  const tabBtns = Array.from(document.querySelectorAll(".tab-btn"));
  const tabPanes = Array.from(document.querySelectorAll(".tab-pane"));

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.tab;
      tabBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      tabPanes.forEach((pane) => {
        pane.classList.toggle("hidden", pane.dataset.pane !== target);
      });
    });
  });

  /* Live Editor Sync */
  if (customizerForm) {
    const handleEdit = (event) => {
      const target = event.target;
      if (!(target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement)) return;

      const key = target.dataset.key;
      const hexFor = target.dataset.hexFor;

      if (key) {
        draftConfig[key] = target.type === "checkbox" ? target.checked : target.value;
        if (target.type === "color") {
          const hexInput = customizerForm.querySelector(`[data-hex-for="${key}"]`);
          if (hexInput) hexInput.value = target.value.toUpperCase();
        }
        pushLivePreview();
      } else if (hexFor && isHex(target.value)) {
        draftConfig[hexFor] = target.value.toUpperCase();
        const colorInput = customizerForm.querySelector(`[data-key="${hexFor}"]`);
        if (colorInput) colorInput.value = target.value;
        pushLivePreview();
      }
    };

    customizerForm.addEventListener("input", handleEdit);
    customizerForm.addEventListener("change", handleEdit);
  }

  if (previewFrame) {
    previewFrame.addEventListener("load", () => {
      pushLivePreview();
    });
  }

  /* Device Preview Toggle */
  const devBtns = Array.from(document.querySelectorAll(".dev-btn[data-view]"));
  devBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const mobile = btn.dataset.view === "mobile";
      devBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
      if (iframeWrap) iframeWrap.classList.toggle("is-mobile", mobile);
    });
  });

  if (refreshPreviewBtn && previewFrame) {
    refreshPreviewBtn.addEventListener("click", () => {
      previewFrame.src = "index.html";
    });
  }

  /* Save Preview */
  if (saveBtn) {
    saveBtn.addEventListener("click", () => {
      try {
        localStorage.setItem(CONFIG_KEY, JSON.stringify(draftConfig));
        pushLivePreview();
        setStatus(
          studioStatus,
          "Preview saved in this browser! Open index.html to see it, or Export site-config.json to publish to everyone.",
          "ok"
        );
      } catch {
        setStatus(studioStatus, "Could not save preview in browser storage.", "error");
      }
    });
  }

  /* Export site-config.json */
  if (exportBtn) {
    exportBtn.addEventListener("click", () => {
      const json = `${JSON.stringify(draftConfig, null, 2)}\n`;
      const blob = new Blob([json], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "site-config.json";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setStatus(
        studioStatus,
        "Downloaded site-config.json! Replace site-config.json in your GitHub repo and push to make changes live for all visitors.",
        "ok"
      );
    });
  }

  /* Reset Defaults */
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      try {
        localStorage.removeItem(CONFIG_KEY);
      } catch {
        /* ignore */
      }
      draftConfig = { ...baseConfig };
      populateForm(draftConfig);
      pushLivePreview();
      setStatus(studioStatus, "Reset to committed site-config.json defaults.", "ok");
    });
  }
})();
