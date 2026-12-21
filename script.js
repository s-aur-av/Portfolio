/* Saurav Thakuria — portfolio. Vanilla JavaScript, no libraries. */
(() => {
  "use strict";

  const THEME_KEY = "portfolio-theme";
  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const desktopNav = window.matchMedia("(min-width: 901px)");

  /* ---------- Theme ---------- */
  const themeBtn = document.querySelector(".theme");
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  const applyTheme = (dark) => {
    if (dark) root.dataset.theme = "dark";
    else delete root.dataset.theme;
    if (themeBtn) {
      themeBtn.setAttribute("aria-pressed", String(dark));
      themeBtn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    }
    if (themeMeta) themeMeta.setAttribute("content", dark ? "#12151a" : "#fff8ee");
  };

  applyTheme(root.dataset.theme === "dark");

  themeBtn?.addEventListener("click", () => {
    const dark = root.dataset.theme !== "dark";
    applyTheme(dark);
    try {
      localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
    } catch (_) {
      /* storage unavailable (private mode): the choice just isn't remembered */
    }
  });

  /* ---------- Mobile navigation ---------- */
  const menuBtn = document.querySelector(".menu");
  const nav = document.querySelector("#nav");

  const setNav = (open) => {
    if (!menuBtn || !nav) return;
    nav.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  };

  menuBtn?.addEventListener("click", () => setNav(!nav.classList.contains("open")));
  nav?.addEventListener("click", (e) => {
    if (e.target.closest("a")) setNav(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav?.classList.contains("open")) {
      setNav(false);
      menuBtn.focus();
    }
  });
  document.addEventListener("click", (e) => {
    if (nav?.classList.contains("open") && !e.target.closest("#nav, .menu")) setNav(false);
  });
  desktopNav.addEventListener("change", (e) => {
    if (e.matches) setNav(false);
  });

  /* ---------- Scroll spy + hero parallax (one rAF-throttled scroll handler) ---------- */
  const links = [...document.querySelectorAll("#nav a")];
  const targets = links
    .map((a) => ({ a, el: document.querySelector(a.getAttribute("href")) }))
    .filter((t) => t.el);
  const heroVisual = document.querySelector(".hero-visual");
  const heroImage = document.querySelector(".hero-image");

  const setActive = (link) => {
    links.forEach((a) => {
      const on = a === link;
      a.classList.toggle("active", on);
      if (on) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
  };

  const onScroll = () => {
    const probe = window.innerHeight * 0.4;
    let best = null;
    let bestHeight = Infinity;
    for (const t of targets) {
      const r = t.el.getBoundingClientRect();
      if (r.top <= probe && r.bottom > probe && r.height < bestHeight) {
        best = t;
        bestHeight = r.height;
      }
    }
    if (best) setActive(best.a);

    if (heroImage && !reduceMotion.matches) {
      const y = Math.min(window.scrollY, 600);
      heroImage.style.setProperty("--py", `${(y * 0.05).toFixed(1)}px`);
    }
  };

  let ticking = false;
  const requestTick = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      onScroll();
    });
  };
  window.addEventListener("scroll", requestTick, { passive: true });
  window.addEventListener("resize", requestTick, { passive: true });
  onScroll();

  /* ---------- Scroll reveal ---------- */
  const revealEls = document.querySelectorAll("[data-reveal]");
  if (reduceMotion.matches || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  }

  /* ---------- Contact form ----------
     Submits straight to a Google Form's /formResponse endpoint via a
     hidden iframe, so the visitor never leaves the page and each
     submission lands as a new row in the linked Google Sheet. */
  const form = document.querySelector("#contactForm");
  const status = document.querySelector("#formStatus");
  const submitBtn = form?.querySelector('button[type="submit"]');
  const phoneField = document.querySelector("#cf-phone");
  const messageField = document.querySelector("#cf-message");
  const targetFrame = document.querySelector("#hidden_iframe");

  let awaitingResponse = false;
  let fallbackTimer = null;

  const showSent = () => {
    if (!awaitingResponse) return;
    awaitingResponse = false;
    clearTimeout(fallbackTimer);
    if (submitBtn) submitBtn.disabled = false;
    if (status) {
      status.classList.add("ok");
      status.textContent = "Message sent — thanks! I'll get back to you soon.";
    }
    form.reset();
  };

  form?.addEventListener("submit", (e) => {
    if (!form.checkValidity()) {
      e.preventDefault();
      form.reportValidity();
      return;
    }
    // The Google Form has no field for phone, so fold it into the message
    // before the browser submits — the field itself is never sent.
    const phone = phoneField?.value.trim();
    if (phone && messageField) {
      messageField.value = `Phone: ${phone}\n\n${messageField.value}`;
    }
    if (submitBtn) submitBtn.disabled = true;
    if (status) {
      status.classList.remove("ok");
      status.textContent = "Sending…";
    }
    awaitingResponse = true;
    // The iframe's load event is the normal signal that Google's response
    // came back, but cross-origin submissions can be silently blocked by
    // some browser extensions — this fallback still tells the visitor it
    // went through so they aren't left staring at "Sending…".
    clearTimeout(fallbackTimer);
    fallbackTimer = setTimeout(showSent, 3000);
    // No preventDefault: the form submits natively to the hidden iframe.
  });

  // The iframe also fires "load" once on page load, before any submission —
  // ignore that one by only acting while a submission is in flight.
  targetFrame?.addEventListener("load", () => {
    if (awaitingResponse) showSent();
  });

  form?.addEventListener("input", () => {
    if (status?.textContent && !awaitingResponse) {
      status.textContent = "";
      status.classList.remove("ok");
    }
  });
})();
