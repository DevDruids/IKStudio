"use strict";

// ========================================
// IK STUDIO - MAIN JAVASCRIPT
// ========================================

document.addEventListener("DOMContentLoaded", () => {

  const burger = document.querySelector("#burger");
  const nav = document.querySelector("#nav");
  const header = document.querySelector(".header");

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );

  // ========================================
  // MOBILE MENU
  // ========================================

  function closeMenu() {
    if (!burger || !nav) return;

    nav.classList.remove("active");

    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Відкрити меню");
  }

  function toggleMenu() {
    if (!burger || !nav) return;

    const isOpen = nav.classList.toggle("active");

    burger.setAttribute("aria-expanded", String(isOpen));

    burger.setAttribute(
      "aria-label",
      isOpen ? "Закрити меню" : "Відкрити меню"
    );
  }

  if (burger && nav) {

    burger.addEventListener("click", toggleMenu);

    nav.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", event => {
      if (event.key === "Escape") {
        closeMenu();
      }
    });

    document.addEventListener("click", event => {
      if (
        nav.classList.contains("active") &&
        !nav.contains(event.target) &&
        !burger.contains(event.target)
      ) {
        closeMenu();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 760) {
        closeMenu();
      }
    });
  }

  // ========================================
  // HEADER SCROLL EFFECT
  // ========================================

  function updateHeader() {
    if (!header) return;

    header.classList.toggle(
      "scrolled",
      window.scrollY > 30
    );
  }

  window.addEventListener("scroll", updateHeader, {
    passive: true
  });

  updateHeader();

  // ========================================
  // SCROLL REVEAL ANIMATIONS
  // ========================================

  const animatedElements = document.querySelectorAll(
    [
      ".about-left",
      ".about-right",
      ".section-heading",
      ".project-card",
      ".service-item",
      ".process-step",
      ".contact-content"
    ].join(", ")
  );

  let revealObserver = null;

  function showAllElements() {
    animatedElements.forEach(element => {
      element.classList.remove("reveal");
      element.classList.add("visible");
    });
  }

  function setupAnimations() {

    if (revealObserver) {
      revealObserver.disconnect();
      revealObserver = null;
    }

    if (
      reducedMotion.matches ||
      !("IntersectionObserver" in window)
    ) {
      showAllElements();
      return;
    }

    revealObserver = new IntersectionObserver(
      entries => {

        entries.forEach(entry => {

          if (!entry.isIntersecting) return;

          entry.target.classList.add("visible");

          revealObserver.unobserve(entry.target);
        });

      },
      {
        threshold: 0.08,
        rootMargin: "0px 0px -20px 0px"
      }
    );

    animatedElements.forEach(element => {
      element.classList.add("reveal");
      element.classList.remove("visible");

      revealObserver.observe(element);
    });
  }

  setupAnimations();

  reducedMotion.addEventListener(
    "change",
    setupAnimations
  );

  // ========================================
  // ACTIVE NAVIGATION LINK
  // ========================================

  const sections = document.querySelectorAll(
    "main section[id]"
  );

  const navLinks = document.querySelectorAll(
    ".nav a[href^='#']"
  );

  function updateActiveNavigation() {

    let currentSection = "home";

    sections.forEach(section => {

      const sectionTop =
        section.getBoundingClientRect().top;

      if (sectionTop <= 160) {
        currentSection = section.id;
      }
    });

    navLinks.forEach(link => {

      const isActive =
        link.getAttribute("href") ===
        `#${currentSection}`;

      link.classList.toggle("active-link", isActive);

      if (isActive) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  window.addEventListener(
    "scroll",
    updateActiveNavigation,
    { passive: true }
  );

  updateActiveNavigation();

  // ========================================
  // SMOOTH ANCHOR NAVIGATION
  // ========================================

  document.querySelectorAll('a[href^="#"]').forEach(link => {

    link.addEventListener("click", event => {

      const href = link.getAttribute("href");

      if (!href || href === "#") return;

      const target = document.getElementById(
        href.slice(1)
      );

      if (!target) return;

      event.preventDefault();

      target.scrollIntoView({
        behavior: reducedMotion.matches
          ? "instant"
          : "smooth",
        block: "start"
      });

      history.replaceState(null, "", href);

      closeMenu();
    });
  });

});

// LANGUAGE SWITCHER

const languageButtons = document.querySelectorAll(".lang-btn");

function changeLanguage(lang) {
  const translations = window.IK_TRANSLATIONS;

  if (!translations?.[lang]) return;

  document.querySelectorAll("[data-i18n]").forEach(element => {
    const key = element.dataset.i18n;
    const translation = translations[lang][key];

    if (translation !== undefined) {
      element.textContent = translation;
    }
  });

  document.documentElement.lang = lang;

  document.title = translations[lang]["meta.title"];

  const description = document.querySelector(
    'meta[name="description"]'
  );

  if (description) {
    description.content = translations[lang]["meta.desc"];
  }

  languageButtons.forEach(button => {
    const active = button.dataset.lang === lang;

    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });

  localStorage.setItem("ik-lang", lang);
}

languageButtons.forEach(button => {
  button.addEventListener("click", () => {
    changeLanguage(button.dataset.lang);
  });
});

changeLanguage(localStorage.getItem("ik-lang") || "uk");