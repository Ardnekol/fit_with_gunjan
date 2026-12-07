/* =========================================================
   SITE SETTINGS: fill these in
   ========================================================= */
const CONFIG = {
  // WhatsApp number with country code, digits only. Example: "919876543210"
  whatsappNumber: "919630145598",
  // Instagram username, without the @. Example: "gunjan.fitness"
  instagram: "fit_with_gunjan",
  // Email address. Example: "hello@example.com"
  email: "gunjam.mandloi@gmail.com",
};

/* =========================================================
   Everything below works on its own. No need to edit.
   ========================================================= */
(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  const waNumber = CONFIG.whatsappNumber.replace(/\D/g, "");
  const igHandle = CONFIG.instagram.trim().replace(/^@/, "");
  const email = CONFIG.email.trim();

  /* ---------- Navigation ---------- */
  const nav = $(".nav");
  const toggle = $(".nav-toggle");
  const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 20);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  const setMenu = (open) => {
    document.body.classList.toggle("nav-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };
  toggle.addEventListener("click", () => setMenu(!document.body.classList.contains("nav-open")));
  $$(".nav-links a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

  /* ---------- Scroll reveal ---------- */
  $$("[data-stagger]").forEach((group) => {
    [...group.children].forEach((child, i) => child.style.setProperty("--d", `${i * 90}ms`));
  });

  const reveal = (el) => {
    el.classList.add("in");
    // Once shown, drop the reveal classes so hover effects run at their own speed.
    const delay = parseFloat(el.style.getPropertyValue("--d")) || 0;
    setTimeout(() => {
      el.classList.remove("reveal", "in");
      el.style.removeProperty("--d");
    }, 900 + delay);
  };

  const revealEls = $$(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { reveal(entry.target); io.unobserve(entry.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach(reveal);
  }

  /* ---------- Videos ----------
     Each card looks for videos/video1.mp4 (then .webm, then .mov).
     If a file is found it is shown; otherwise "Coming soon" stays. */
  const VIDEO_EXTS = ["mp4", "webm", "mov"];
  $$(".video-card[data-video]").forEach((card) => {
    const video = $("video", card);
    const base = card.dataset.video;
    let i = 0;
    const tryNext = () => {
      if (i >= VIDEO_EXTS.length) return;
      video.src = `${base}.${VIDEO_EXTS[i++]}#t=0.1`; // #t=0.1 shows the first frame as a preview
    };
    video.addEventListener("loadedmetadata", () => {
      card.classList.add("has-video");
      video.removeAttribute("tabindex");
    });
    video.addEventListener("error", tryNext);
    tryNext();
  });

  // Only one video plays at a time.
  document.addEventListener("play", (e) => {
    $$("video").forEach((v) => { if (v !== e.target) v.pause(); });
  }, true);

  /* ---------- Pre-fill the contact form from program / plan buttons ---------- */
  const goalSelect = $("#goal-select");
  const planSelect = $("#plan-select");
  $$("[data-goal]").forEach((el) => el.addEventListener("click", () => { goalSelect.value = el.dataset.goal; }));
  $$("[data-plan]").forEach((el) => el.addEventListener("click", () => { planSelect.value = el.dataset.plan; }));

  /* ---------- Calorie calculator (Mifflin–St Jeor) ---------- */
  const calcForm = $("#calc-form");
  const calcResults = $("#calc-results");
  const calcError = $("#calc-error");
  const out = (key, value) => { $(`[data-out="${key}"]`, calcResults).textContent = value; };
  const kcal = (n) => (Math.round(n / 10) * 10).toLocaleString("en-IN");

  calcForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(calcForm);
    const age = Number(data.get("age"));
    const height = Number(data.get("height"));
    const weight = Number(data.get("weight"));
    const activity = Number(data.get("activity"));
    const female = data.get("sex") === "female";

    if (!(age >= 14 && age <= 90) || !(height >= 120 && height <= 230) || !(weight >= 30 && weight <= 250)) {
      calcError.textContent = "Please enter your age (14–90), height (120–230 cm) and weight (30–250 kg).";
      return;
    }
    calcError.textContent = "";

    const bmr = 10 * weight + 6.25 * height - 5 * age + (female ? -161 : 5);
    const tdee = bmr * activity;

    out("cut", kcal(tdee * 0.8));
    out("maintain", kcal(tdee));
    out("bulk", kcal(tdee * 1.1));
    out("protein", `${Math.round(weight * 1.6)}–${Math.round(weight * 2.2)}`);

    calcResults.classList.add("has-results");
    calcResults.classList.remove("flash");
    void calcResults.offsetWidth; // restart the animation
    calcResults.classList.add("flash");
    if (window.matchMedia("(max-width: 900px)").matches) {
      calcResults.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });

  /* ---------- Contact links ---------- */
  const links = {
    whatsapp: waNumber ? `https://wa.me/${waNumber}` : "",
    instagram: igHandle ? `https://instagram.com/${igHandle}` : "",
    email: email ? `mailto:${email}` : "",
  };
  $$("[data-link]").forEach((a) => {
    const url = links[a.dataset.link];
    if (!url) return;
    a.href = url;
    if (!url.startsWith("mailto:")) { a.target = "_blank"; a.rel = "noopener"; }
  });
  if (waNumber) {
    const local = waNumber.slice(-10);
    const cc = waNumber.slice(0, -10);
    $('[data-handle="whatsapp"]').textContent =
      waNumber.length > 10 ? `+${cc} ${local.slice(0, 5)} ${local.slice(5)}` : `+${waNumber}`;
  }
  if (igHandle) $('[data-handle="instagram"]').textContent = `@${igHandle}`;
  if (email) $('[data-handle="email"]').textContent = email;

  /* ---------- Contact form → WhatsApp (or email) ---------- */
  const contactForm = $("#contact-form");
  const status = $("#form-status");
  const setStatus = (msg, type = "") => { status.textContent = msg; status.className = `form-msg ${type}`; };

  contactForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(contactForm);
    const name = String(data.get("name") || "").trim();
    const message = String(data.get("message") || "").trim();

    if (!name) {
      setStatus("Please enter your name.", "error");
      contactForm.elements.name.focus();
      return;
    }

    const lines = [
      "Hi Gunjan! I'd like to start training.",
      "",
      `Name: ${name}`,
      `Goal: ${data.get("goal")}`,
      `Plan: ${data.get("plan")}`,
    ];
    if (message) lines.push(`Message: ${message}`);
    const text = lines.join("\n");

    if (waNumber) {
      window.open(`https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
      setStatus("Opening WhatsApp… just press send there.", "ok");
    } else if (email) {
      window.location.href = `mailto:${email}?subject=${encodeURIComponent("Training enquiry from " + name)}&body=${encodeURIComponent(text)}`;
      setStatus("Opening your email app…", "ok");
    } else {
      // No WhatsApp number or email in CONFIG yet (see the top of this file).
      setStatus("Online messaging is coming soon. Please check back in a little while.", "error");
    }
  });

  /* ---------- Footer year ---------- */
  $("#year").textContent = new Date().getFullYear();
})();
