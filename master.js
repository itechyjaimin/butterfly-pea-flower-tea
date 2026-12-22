(() => {
  "use strict";

  /* ----------------------------------------------------------
     Client-side preview gate (SHA-256 salted passphrase hash)
     Default passphrase: Ridyham@2026
     NOTE: GitHub Pages is static hosting—never store real
     secrets or customer data inside client-side HTML/JS.
  ---------------------------------------------------------- */
  const SALT = "nbr-bpt-2026-v1:";
  const PASS_HASH = "16f23b4cf24ff4871a2263c65ab4adec04b90ad1daffd436b1e6f18062e8afa1";
  const SESSION_KEY = "nbr_master_session_v1";
  const ATTEMPT_KEY = "nbr_master_attempts_v1";
  const SESSION_TTL_MS = 30 * 60 * 1000;
  const MAX_ATTEMPTS = 5;
  const LOCKOUT_MS = 2 * 60 * 1000;
  const WHATSAPP_NUMBER = "919898583789";

  const loginView = document.getElementById("loginView");
  const dashboardView = document.getElementById("dashboardView");
  const loginForm = document.getElementById("loginForm");
  const passphraseInput = document.getElementById("passphraseInput");
  const loginStatus = document.getElementById("loginStatus");
  const logoutBtn = document.getElementById("logoutBtn");
  const sessionTimer = document.getElementById("sessionTimer");

  let timerHandle = null;

  const sanitize = (str, max) =>
    String(str || "")
      .replace(/[\u0000-\u001F\u007F]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, max);

  async function sha256Hex(text) {
    const data = new TextEncoder().encode(text);
    const digest = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }

  function getAttempts() {
    try {
      const raw = JSON.parse(sessionStorage.getItem(ATTEMPT_KEY) || "{}");
      return {
        count: Number(raw.count) || 0,
        lockUntil: Number(raw.lockUntil) || 0
      };
    } catch {
      return { count: 0, lockUntil: 0 };
    }
  }

  function saveAttempts(state) {
    try {
      sessionStorage.setItem(ATTEMPT_KEY, JSON.stringify(state));
    } catch {
      /* ignore storage errors */
    }
  }

  function setStatus(el, message, isError = false) {
    if (!el) return;
    el.textContent = message;
    el.classList.toggle("is-error", isError);
  }

  function getSession() {
    try {
      const raw = JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null");
      if (!raw || typeof raw.expiresAt !== "number") return null;
      if (Date.now() > raw.expiresAt) {
        sessionStorage.removeItem(SESSION_KEY);
        return null;
      }
      return raw;
    } catch {
      return null;
    }
  }

  function updateSessionClock() {
    const session = getSession();
    if (!session) {
      lockDashboard();
      return;
    }
    const minsLeft = Math.max(1, Math.ceil((session.expiresAt - Date.now()) / 60000));
    if (sessionTimer) {
      sessionTimer.textContent = `Session active • ${minsLeft} min left`;
    }
  }

  function showDashboard() {
    loginView.classList.add("hidden");
    dashboardView.classList.remove("hidden");
    logoutBtn.classList.remove("hidden");
    updateSessionClock();
    clearInterval(timerHandle);
    timerHandle = setInterval(updateSessionClock, 30000);
  }

  function lockDashboard() {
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

  if (getSession()) {
    showDashboard();
  }

  if (loginForm && passphraseInput) {
    loginForm.addEventListener("submit", async (event) => {
      event.preventDefault();

      const attempts = getAttempts();
      if (attempts.lockUntil > Date.now()) {
        const secs = Math.ceil((attempts.lockUntil - Date.now()) / 1000);
        setStatus(loginStatus, `Too many attempts. Try again in ${secs}s.`, true);
        return;
      }

      const candidate = passphraseInput.value;
      if (!candidate) {
        setStatus(loginStatus, "Please enter your passphrase.", true);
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
        showDashboard();
      } else {
        const nextCount = attempts.count + 1;
        if (nextCount >= MAX_ATTEMPTS) {
          saveAttempts({ count: 0, lockUntil: Date.now() + LOCKOUT_MS });
          setStatus(loginStatus, "Locked for 2 minutes after 5 failed attempts.", true);
        } else {
          saveAttempts({ count: nextCount, lockUntil: 0 });
          setStatus(
            loginStatus,
            `Incorrect passphrase (${MAX_ATTEMPTS - nextCount} attempts remaining).`,
            true
          );
        }
        passphraseInput.select();
      }
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      lockDashboard();
      setStatus(loginStatus, "Signed out cleanly.");
    });
  }

  /* ----------------------------------------------------------
     WhatsApp Order Link Builder
  ---------------------------------------------------------- */
  const orderLinkForm = document.getElementById("orderLinkForm");
  const custName = document.getElementById("custName");
  const pouchQty = document.getElementById("pouchQty");
  const orderNote = document.getElementById("orderNote");
  const generatedBox = document.getElementById("generatedBox");
  const generatedUrl = document.getElementById("generatedUrl");
  const copyUrlBtn = document.getElementById("copyUrlBtn");
  const openWaBtn = document.getElementById("openWaBtn");
  const builderStatus = document.getElementById("builderStatus");

  if (orderLinkForm) {
    orderLinkForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const name = sanitize(custName.value, 80) || "Customer";
      const qty = Math.min(500, Math.max(1, Number.parseInt(pouchQty.value, 10) || 1));
      const note = sanitize(orderNote.value, 300);

      const textParts = [
        `Hello ${name},`,
        `Thank you for your interest in Natural by Ridyham — Butterfly Pea Flower Tea (100g).`,
        `Quantity: ${qty} pouch(es)`
      ];
      if (note) textParts.push(`Note: ${note}`);

      const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(textParts.join("\n"))}`;
      generatedUrl.value = url;
      openWaBtn.href = url;
      generatedBox.classList.remove("hidden");
      setStatus(builderStatus, "WhatsApp order link ready.");
    });
  }

  if (copyUrlBtn && generatedUrl) {
    copyUrlBtn.addEventListener("click", async () => {
      if (!generatedUrl.value) return;
      try {
        await navigator.clipboard.writeText(generatedUrl.value);
        setStatus(builderStatus, "Link copied to clipboard.");
      } catch {
        generatedUrl.select();
        setStatus(builderStatus, "Press Ctrl+C to copy the selected link.");
      }
    });
  }

  /* ----------------------------------------------------------
     Copy / Paste / Right-Click Deterrents (outside inputs)
  ---------------------------------------------------------- */
  const isField = (el) =>
    el instanceof HTMLElement &&
    (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable);

  document.addEventListener("contextmenu", (event) => {
    if (!isField(event.target)) event.preventDefault();
  });

  ["copy", "cut", "dragstart"].forEach((evtName) => {
    document.addEventListener(evtName, (event) => {
      if (!isField(event.target)) event.preventDefault();
    });
  });

  document.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    const mod = event.ctrlKey || event.metaKey;
    if (event.key === "F12" || (mod && event.shiftKey && ["i", "j", "c"].includes(key)) || (mod && ["u", "s"].includes(key))) {
      event.preventDefault();
    }
  });
})();
