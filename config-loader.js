(() => {
  "use strict";

  const STORAGE_KEY = "nbr_site_config_v1";

  const isHexColor = (val) => /^#[0-9a-fA-F]{6}$/.test(String(val || "").trim());
  const safeDigits = (val) => String(val || "").replace(/\D/g, "").slice(0, 15);
  const safeText = (val, max = 300) =>
    String(val ?? "")
      .replace(/[\u0000-\u001F\u007F]/g, " ")
      .trim()
      .slice(0, max);

  function safeHttpsUrl(raw) {
    try {
      const parsed = new URL(String(raw || "").trim());
      if (parsed.protocol === "https:" || parsed.protocol === "http:") {
        return parsed.href;
      }
    } catch {
      /* ignore invalid URL */
    }
    return "";
  }

  function applyConfig(cfg) {
    if (!cfg || typeof cfg !== "object") return;

    const root = document.documentElement;
    if (isHexColor(cfg.primaryColor)) root.style.setProperty("--royal", cfg.primaryColor);
    if (isHexColor(cfg.lavenderColor)) root.style.setProperty("--lavender", cfg.lavenderColor);
    if (isHexColor(cfg.bgColor)) root.style.setProperty("--white", cfg.bgColor);
    if (isHexColor(cfg.inkColor)) root.style.setProperty("--ink", cfg.inkColor);

    const setText = (selector, value, max = 300) => {
      const el = document.querySelector(selector);
      const clean = safeText(value, max);
      if (el && clean) el.textContent = clean;
    };

    // Hero copy
    const brandPill = document.querySelector(".brand-pill");
    if (brandPill && cfg.brandName) {
      const img = brandPill.querySelector("img");
      brandPill.textContent = "";
      if (img) brandPill.appendChild(img);
      brandPill.appendChild(document.createTextNode(` ${safeText(cfg.brandName, 60)}`));
    }

    setText(".organic-tag", cfg.organicTag, 50);

    const heroTitle = document.querySelector(".hero-title");
    if (heroTitle && cfg.headlineTop && cfg.headlineAccent) {
      heroTitle.textContent = "";
      heroTitle.appendChild(document.createTextNode(safeText(cfg.headlineTop, 50)));
      heroTitle.appendChild(document.createElement("br"));
      const accent = document.createElement("span");
      accent.className = "title-accent";
      accent.textContent = safeText(cfg.headlineAccent, 50);
      heroTitle.appendChild(accent);
    }

    setText(".hero-subtitle", cfg.subtitle, 140);
    setText(".hero-intro", cfg.intro, 320);

    // Header & footer brand names
    if (cfg.brandName) {
      const footerStrong = document.querySelector(".footer-brand strong");
      if (footerStrong) footerStrong.textContent = safeText(cfg.brandName, 60);
    }

    // Contact links
    const waDigits = safeDigits(cfg.whatsappNumber);
    const waMsg = safeText(cfg.whatsappMessage, 240);
    if (waDigits) {
      const waHref = `https://wa.me/${waDigits}?text=${encodeURIComponent(waMsg || "Hi, I would like to enquire about Butterfly Pea Flower Tea.")}`;
      document.querySelectorAll('a[href^="https://wa.me/"]').forEach((link) => {
        link.href = waHref;
      });
      setText(".contact-icon.wa + span strong", cfg.whatsappDisplay || `+${waDigits}`, 30);
    }

    const email1 = safeText(cfg.emailPrimary, 120);
    const email2 = safeText(cfg.emailSecondary, 120);
    if (email1 && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email1)) {
      const mailCard = document.querySelector(".contact-card[href^='mailto:']");
      if (mailCard) {
        const ccPart = email2 && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email2) ? `?cc=${encodeURIComponent(email2)}&` : "?";
        mailCard.href = `mailto:${encodeURIComponent(email1)}${ccPart}subject=${encodeURIComponent("Enquiry: Butterfly Pea Flower Tea (100g)")}`;
      }
      setText(".contact-icon.mail + span strong", email1, 120);
      setText(".sub-email", email2, 120);
      const footerEmail = document.querySelector(".footer-links a[href^='mailto:']");
      if (footerEmail) footerEmail.href = `mailto:${encodeURIComponent(email1)}`;
    }

    const webHref = safeHttpsUrl(cfg.websiteUrl);
    if (webHref) {
      const webCard = document.querySelector(".contact-icon.web")?.closest("a");
      if (webCard) webCard.href = webHref;
      setText(".contact-icon.web + span strong", cfg.websiteDisplay || webHref, 100);
      const footerWeb = document.querySelector(".footer-links a[href^='https://www.']");
      if (footerWeb) footerWeb.href = webHref;
    }

    // Packaging specs rows
    const specRows = document.querySelectorAll(".specs-list .spec-row dd");
    if (specRows.length >= 6) {
      if (cfg.ingredients) specRows[0].textContent = safeText(cfg.ingredients, 120);
      if (cfg.netWeight) specRows[1].textContent = safeText(cfg.netWeight, 40);
      if (cfg.bestBefore) specRows[2].textContent = safeText(cfg.bestBefore, 100);
      if (cfg.storage) specRows[3].textContent = safeText(cfg.storage, 100);
      if (cfg.fssai) specRows[4].textContent = safeText(cfg.fssai, 30);
      if (cfg.companyName) {
        specRows[5].textContent = "";
        const strong = document.createElement("strong");
        strong.textContent = safeText(cfg.companyName, 80);
        specRows[5].appendChild(strong);
      }
    }

    // Footer legal
    const legalSpans = document.querySelectorAll(".footer-legal span");
    if (legalSpans.length >= 2) {
      if (cfg.companyName) legalSpans[0].textContent = `Packed & Marketed by ${safeText(cfg.companyName, 80)}`;
      if (cfg.fssai) legalSpans[1].textContent = `FSSAI Lic. No. ${safeText(cfg.fssai, 30)}`;
    }

    // Section visibility toggles
    const toggleDisplay = (selector, show) => {
      const el = document.querySelector(selector);
      if (el && typeof show === "boolean") {
        el.style.display = show ? "" : "none";
      }
    };

    toggleDisplay("#benefits", cfg.showBenefits);
    toggleDisplay("#brew", cfg.showBrew);
    toggleDisplay("#specs", cfg.showSpecs);
    toggleDisplay("#reviews", cfg.showReviews);
    toggleDisplay("#enquiry", cfg.showEnquiry);
    toggleDisplay(".floating-wa", cfg.showFloatingWa);

    // Reviews section copy & dynamic cards
    setText("#reviewsKicker", cfg.reviewsKicker, 60);
    setText("#reviewsTitle", cfg.reviewsTitle, 100);
    setText("#reviewsDesc", cfg.reviewsDesc, 220);

    const reviewsGrid = document.getElementById("reviewsGrid");
    if (reviewsGrid && Array.isArray(cfg.reviews)) {
      reviewsGrid.textContent = "";
      cfg.reviews.slice(0, 20).forEach((item, idx) => {
        const text = safeText(item && item.text, 320);
        if (!text) return;
        const name = safeText(item && item.name, 60) || "Customer";
        const location = safeText(item && item.location, 60);
        const parsedRating = Number.parseInt(item && item.rating, 10);
        const rating = Number.isFinite(parsedRating) ? Math.min(5, Math.max(1, parsedRating)) : 5;

        const card = document.createElement("article");
        card.className = "review-card reveal-tilt is-visible";
        card.style.setProperty("--delay", `${(idx % 3) * 70}ms`);

        const stars = document.createElement("div");
        stars.className = "review-stars";
        stars.setAttribute("aria-label", `${rating} out of 5 stars`);
        stars.textContent = `${"★".repeat(rating)}${"☆".repeat(5 - rating)}`;

        const quote = document.createElement("p");
        quote.className = "review-quote";
        quote.textContent = `“${text}”`;

        const author = document.createElement("div");
        author.className = "review-author";

        const avatar = document.createElement("span");
        avatar.className = "review-avatar";
        avatar.setAttribute("aria-hidden", "true");
        avatar.textContent = name.charAt(0).toUpperCase();

        const meta = document.createElement("div");
        const strong = document.createElement("strong");
        strong.textContent = name;
        meta.appendChild(strong);
        if (location) {
          const small = document.createElement("small");
          small.textContent = location;
          meta.appendChild(small);
        }

        author.appendChild(avatar);
        author.appendChild(meta);
        card.appendChild(stars);
        card.appendChild(quote);
        card.appendChild(author);
        reviewsGrid.appendChild(card);
      });
    }
  }

  function loadLocalOverride() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  async function initConfig() {
    let baseConfig = {};
    try {
      const res = await fetch("site-config.json", { cache: "no-store" });
      if (res.ok) baseConfig = await res.json();
    } catch {
      /* file:// preview or offline—fall back gracefully */
    }

    let cloudConfig = {};
    try {
      const apiRes = await fetch("/api/config", { cache: "no-store" });
      if (apiRes.ok) {
        const data = await apiRes.json();
        if (data && data.config && typeof data.config === "object") {
          cloudConfig = data.config;
        }
      }
    } catch {
      /* local preview without Cloudflare Pages Functions—use file/localStorage */
    }

    const override = loadLocalOverride();
    const merged = override
      ? { ...baseConfig, ...cloudConfig, ...override }
      : { ...baseConfig, ...cloudConfig };

    if (Object.keys(merged).length > 0) {
      applyConfig(merged);
    }
  }

  // Listen for live preview updates from master.html
  window.addEventListener("message", (event) => {
    if (event.origin !== window.location.origin) return;
    if (event.data && event.data.type === "NBR_LIVE_CONFIG") {
      applyConfig(event.data.payload);
    }
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initConfig);
  } else {
    initConfig();
  }
})();
