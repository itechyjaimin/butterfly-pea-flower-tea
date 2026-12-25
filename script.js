(() => {
  "use strict";

  const WHATSAPP_NUMBER = "919898583789";
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ----------------------------------------------------------
     1. 3D Interactive Pouch: Flip + Mouse Tilt Parallax
  ---------------------------------------------------------- */
  const tiltZone = document.getElementById("pouchTiltZone");
  const pouchCard = document.getElementById("pouchCard");
  const showFrontBtn = document.getElementById("showFrontBtn");
  const showBackBtn = document.getElementById("showBackBtn");
  const flipPouchBtn = document.getElementById("flipPouchBtn");

  let isFlipped = false;

  function setFlipped(nextState) {
    isFlipped = Boolean(nextState);
    if (!pouchCard) return;

    pouchCard.classList.toggle("is-flipped", isFlipped);
    pouchCard.setAttribute("aria-pressed", String(isFlipped));

    if (showFrontBtn && showBackBtn) {
      showFrontBtn.classList.toggle("is-active", !isFlipped);
      showFrontBtn.setAttribute("aria-pressed", String(!isFlipped));
      showBackBtn.classList.toggle("is-active", isFlipped);
      showBackBtn.setAttribute("aria-pressed", String(isFlipped));
    }
  }

  if (showFrontBtn) {
    showFrontBtn.addEventListener("click", () => setFlipped(false));
  }

  if (showBackBtn) {
    showBackBtn.addEventListener("click", () => setFlipped(true));
  }

  if (flipPouchBtn) {
    flipPouchBtn.addEventListener("click", () => setFlipped(!isFlipped));
  }

  if (pouchCard) {
    pouchCard.addEventListener("click", () => setFlipped(!isFlipped));
    pouchCard.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        setFlipped(!isFlipped);
      }
    });
  }

  if (tiltZone && pouchCard && !prefersReducedMotion) {
    let rafId = null;

    const resetTilt = () => {
      pouchCard.classList.remove("is-tilting");
      pouchCard.style.setProperty("--tilt-x", "0deg");
      pouchCard.style.setProperty("--tilt-y", "0deg");
      pouchCard.style.setProperty("--sheen-x", "50%");
      pouchCard.style.setProperty("--sheen-y", "30%");
    };

    tiltZone.addEventListener("pointermove", (event) => {
      if (event.pointerType === "touch") return;
      const rect = tiltZone.getBoundingClientRect();
      const relX = (event.clientX - rect.left) / rect.width;
      const relY = (event.clientY - rect.top) / rect.height;

      const rotateY = (relX - 0.5) * 18;
      const rotateX = (0.5 - relY) * 14;
      const sheenX = Math.max(10, Math.min(90, relX * 100));
      const sheenY = Math.max(10, Math.min(90, relY * 100));

      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        pouchCard.classList.add("is-tilting");
        pouchCard.style.setProperty("--tilt-x", `${rotateX.toFixed(2)}deg`);
        pouchCard.style.setProperty("--tilt-y", `${rotateY.toFixed(2)}deg`);
        pouchCard.style.setProperty("--sheen-x", `${sheenX.toFixed(1)}%`);
        pouchCard.style.setProperty("--sheen-y", `${sheenY.toFixed(1)}%`);
      });
    });

    tiltZone.addEventListener("pointerleave", resetTilt);
  }

  /* ----------------------------------------------------------
     2. Floating Ambient Botanical Petals
  ---------------------------------------------------------- */
  const petalLayer = document.getElementById("ambientPetals");
  if (petalLayer && !prefersReducedMotion) {
    const petalCount = window.innerWidth < 680 ? 10 : 18;
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < petalCount; i += 1) {
      const petal = document.createElement("span");
      petal.className = "petal";

      const size = 10 + Math.random() * 14;
      const left = Math.random() * 100;
      const duration = 15 + Math.random() * 14;
      const delay = -Math.random() * 20;
      const drift = (Math.random() - 0.5) * 120;
      const spin = (Math.random() > 0.5 ? 1 : -1) * (180 + Math.random() * 220);
      const opacity = 0.25 + Math.random() * 0.35;
      const blur = Math.random() > 0.65 ? 1.5 : 0;

      petal.style.left = `${left}%`;
      petal.style.setProperty("--size", `${size.toFixed(1)}px`);
      petal.style.setProperty("--dur", `${duration.toFixed(1)}s`);
      petal.style.setProperty("--delay", `${delay.toFixed(1)}s`);
      petal.style.setProperty("--drift", `${drift.toFixed(0)}px`);
      petal.style.setProperty("--spin", `${spin.toFixed(0)}deg`);
      petal.style.setProperty("--max-opacity", opacity.toFixed(2));
      petal.style.setProperty("--blur", `${blur}px`);

      fragment.appendChild(petal);
    }

    petalLayer.appendChild(fragment);
  }

  /* ----------------------------------------------------------
     3. Scroll-Reveal Animations & Subtle Hero Parallax
  ---------------------------------------------------------- */
  const revealItems = document.querySelectorAll(".reveal-up, .reveal-tilt");

  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -36px 0px" }
    );

    revealItems.forEach((el) => revealObserver.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add("is-visible"));
  }

  const header = document.getElementById("siteHeader");
  const heroBg = document.getElementById("heroParallaxBg");
  const navLinks = Array.from(document.querySelectorAll(".nav-links a"));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  const onScroll = () => {
    const scrollY = window.scrollY || 0;

    if (header) {
      header.classList.toggle("scrolled", scrollY > 18);
    }

    if (heroBg && !prefersReducedMotion && scrollY < 900) {
      heroBg.style.transform = `translate3d(0, ${(scrollY * 0.14).toFixed(1)}px, 0)`;
    }

    const probe = scrollY + 150;
    let activeId = "";
    for (const section of sections) {
      if (probe >= section.offsetTop && probe < section.offsetTop + section.offsetHeight) {
        activeId = `#${section.id}`;
        break;
      }
    }

    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === activeId);
    });
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ----------------------------------------------------------
     4. Interactive 5-Step Brewing Timeline
  ---------------------------------------------------------- */
  const brewSteps = [
    {
      label: "Step 1 of 5",
      title: "Boil Fresh Water",
      detail: "Bring freshly drawn water to a gentle rolling boil in a kettle for the cleanest herbal aroma.",
      height: "18%",
      color: "linear-gradient(180deg, rgba(214, 224, 248, 0.7), rgba(185, 200, 242, 0.85))"
    },
    {
      label: "Step 2 of 5",
      title: "Warm Your Cup",
      detail: "Pour hot water into your teacup or mug to gently warm the vessel before adding the flowers.",
      height: "42%",
      color: "linear-gradient(180deg, rgba(190, 204, 245, 0.78), rgba(145, 162, 226, 0.88))"
    },
    {
      label: "Step 3 of 5",
      title: "Add Dried Flowers",
      detail: "Place 1 to 2 grams of dried Butterfly Pea flowers into the cup and pour 120ml of hot water or milk over them.",
      height: "60%",
      color: "linear-gradient(180deg, rgba(112, 128, 212, 0.85), rgba(76, 92, 184, 0.92))"
    },
    {
      label: "Step 4 of 5",
      title: "Steep to Perfection",
      detail: "Let the flowers steep for 5 to 6 minutes as the infusion transforms into a deep royal blue.",
      height: "74%",
      color: "linear-gradient(180deg, rgba(64, 78, 170, 0.92), rgba(45, 58, 140, 0.98))"
    },
    {
      label: "Step 5 of 5",
      title: "Strain & Enjoy",
      detail: "Strain or remove the flowers, gently squeeze if desired, and enjoy morning or night.",
      height: "80%",
      color: "linear-gradient(180deg, #3948A2, #232E76)"
    }
  ];

  const stepButtons = Array.from(document.querySelectorAll(".timeline-step"));
  const timelineProgress = document.getElementById("timelineProgress");
  const cupLiquid = document.getElementById("cupLiquid");
  const infusionStepLabel = document.getElementById("infusionStepLabel");
  const infusionTitle = document.getElementById("infusionTitle");
  const infusionDetail = document.getElementById("infusionDetail");

  function selectBrewStep(index) {
    const step = brewSteps[index];
    if (!step) return;

    stepButtons.forEach((btn, i) => {
      const active = i === index;
      btn.classList.toggle("is-active", active);
      btn.classList.toggle("is-complete", i < index);
      btn.setAttribute("aria-selected", String(active));
    });

    if (timelineProgress) {
      const pct = ((index + 1) / brewSteps.length) * 100;
      timelineProgress.style.height = `${pct}%`;
    }

    if (cupLiquid) {
      cupLiquid.style.height = step.height;
      cupLiquid.style.background = step.color;
    }

    if (infusionStepLabel) infusionStepLabel.textContent = step.label;
    if (infusionTitle) infusionTitle.textContent = step.title;
    if (infusionDetail) infusionDetail.textContent = step.detail;
  }

  stepButtons.forEach((btn, index) => {
    btn.addEventListener("click", () => selectBrewStep(index));
  });

  /* ----------------------------------------------------------
     5. Quick WhatsApp Enquiry Form (No Backend, Sanitized)
  ---------------------------------------------------------- */
  const sanitizeInput = (value, maxLen) =>
    String(value || "")
      .replace(/[\u0000-\u001F\u007F]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, maxLen);

  const ENQUIRIES_KEY = "nbr_enquiries_v1";
  const whatsappForm = document.getElementById("whatsappForm");
  const senderName = document.getElementById("senderName");
  const senderEmail = document.getElementById("senderEmail");
  const senderMessage = document.getElementById("senderMessage");
  const formFeedback = document.getElementById("formFeedback");

  const saveEnquiry = (entry) => {
    try {
      const existing = JSON.parse(localStorage.getItem(ENQUIRIES_KEY) || "[]");
      const list = Array.isArray(existing) ? existing : [];
      list.unshift(entry);
      localStorage.setItem(ENQUIRIES_KEY, JSON.stringify(list.slice(0, 200)));
    } catch {
      /* ignore storage errors */
    }

    try {
      fetch("/api/enquiries", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(entry),
        keepalive: true
      }).catch(() => {
        /* local preview without Cloudflare KV—already stored locally */
      });
    } catch {
      /* ignore */
    }
  };

  if (whatsappForm && senderName && senderMessage) {
    whatsappForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const name = sanitizeInput(senderName.value, 80);
      const email = senderEmail ? sanitizeInput(senderEmail.value, 120) : "";
      const message = sanitizeInput(senderMessage.value, 600);

      if (!name || !message) {
        if (formFeedback) {
          formFeedback.textContent = "Please enter both your name and quantity or message.";
        }
        (!name ? senderName : senderMessage).focus();
        return;
      }

      if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
        if (formFeedback) {
          formFeedback.textContent = "Please enter a valid email address or leave it blank.";
        }
        senderEmail.focus();
        return;
      }

      saveEnquiry({
        id: `${Date.now()}`,
        name,
        email,
        message,
        createdAt: new Date().toISOString()
      });

      const emailLine = email ? `\nEmail: ${email}` : "";
      const composedText = `Hi, I am ${name}.${emailLine}\nI would like to enquire about Butterfly Pea Flower Tea (100g).\n\n${message}`;
      const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(composedText)}`;

      if (formFeedback) {
        formFeedback.textContent = "Saved! Opening WhatsApp with your pre-filled message…";
      }

      window.open(waUrl, "_blank", "noopener,noreferrer");
    });
  }

  /* ----------------------------------------------------------
     6. Copy / Paste / Right-Click Deterrents
     (Allows typing/editing inside form inputs only)
  ---------------------------------------------------------- */
  const isFormField = (target) =>
    target instanceof HTMLElement &&
    (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);

  document.addEventListener("contextmenu", (event) => {
    if (!isFormField(event.target)) event.preventDefault();
  });

  ["copy", "cut", "dragstart"].forEach((evtName) => {
    document.addEventListener(evtName, (event) => {
      if (!isFormField(event.target)) event.preventDefault();
    });
  });

  document.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    const ctrlOrMeta = event.ctrlKey || event.metaKey;

    if (event.key === "F12") {
      event.preventDefault();
      return;
    }

    if (ctrlOrMeta && event.shiftKey && ["i", "j", "c"].includes(key)) {
      event.preventDefault();
      return;
    }

    if (ctrlOrMeta && ["u", "s", "p"].includes(key)) {
      event.preventDefault();
      return;
    }

    if (ctrlOrMeta && ["c", "x", "a"].includes(key) && !isFormField(event.target)) {
      event.preventDefault();
    }
  });

  /* ----------------------------------------------------------
     7. View-Only Brochure Fullscreen Modal
  ---------------------------------------------------------- */
  const brochureModal = document.getElementById("brochureModal");
  const brochureModalFrame = document.getElementById("brochureModalFrame");
  const openBrochureModalBtn = document.getElementById("openBrochureModalBtn");
  const closeBrochureModalBtn = document.getElementById("closeBrochureModalBtn");
  const brochureModalBackdrop = document.getElementById("brochureModalBackdrop");
  const brochureShield = document.querySelector(".brochure-shield");

  const openBrochure = () => {
    if (!brochureModal) return;
    if (brochureModalFrame && !brochureModalFrame.getAttribute("src")) {
      brochureModalFrame.setAttribute("src", brochureModalFrame.dataset.src || "assets/brochure.pdf#toolbar=0&navpanes=0&scrollbar=0&view=FitH");
    }
    brochureModal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
    if (closeBrochureModalBtn) closeBrochureModalBtn.focus();
  };

  const closeBrochure = () => {
    if (!brochureModal) return;
    brochureModal.classList.add("hidden");
    document.body.style.overflow = "";
  };

  if (openBrochureModalBtn) openBrochureModalBtn.addEventListener("click", openBrochure);
  if (brochureShield) brochureShield.addEventListener("click", openBrochure);
  if (closeBrochureModalBtn) closeBrochureModalBtn.addEventListener("click", closeBrochure);
  if (brochureModalBackdrop) brochureModalBackdrop.addEventListener("click", closeBrochure);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && brochureModal && !brochureModal.classList.contains("hidden")) {
      closeBrochure();
    }
  });
})();
