"use strict";
/* Department Academic (Programmes) page: category filter tabs + scroll buttons.
   Shared header / nav / dialog / search / fade-up behaviour lives in site.js. Without JS every level stays visible. */
(function () {
  const { $, $$, reduced } = window.FOM;
  const buttons = $$(".programme-filter [data-filter]");
  const levels = $$(".level-section[data-level]");
  const status = $("#filter-status");
  if (!buttons.length || !levels.length) return;

  const labelOf = (btn) => btn.firstChild.textContent.trim();
  const scrollToNode = (node) => node.scrollIntoView({ block: "start", behavior: reduced() ? "auto" : "smooth" });

  function applyFilter(level, { scroll = false, announce = true } = {}) {
    const btn = buttons.find((b) => b.dataset.filter === level) || buttons[0];
    buttons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
    levels.forEach((s) => (s.hidden = level !== "all" && s.dataset.level !== level));
    if (announce && status) {
      const count = btn.querySelector(".count-badge")?.textContent.trim();
      status.textContent = "Showing " + labelOf(btn).toLowerCase() + (count ? " (" + count + ")" : "");
    }
    if (scroll) {
      const first = levels.find((s) => !s.hidden);
      if (first) scrollToNode(first);
    }
    window.FOM.measure();
  }

  buttons.forEach((b) => b.addEventListener("click", () => applyFilter(b.dataset.filter, { scroll: true })));

  /* Buttons that jump to a section (sticky-tab "Apply Now"). */
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-scroll]");
    if (!el) return;
    const target = $(el.dataset.scroll);
    if (target) {
      e.preventDefault();
      scrollToNode(target);
    }
  });

  /* Any link to content inside a filtered-out level shows everything again first. */
  function revealHash() {
    const id = decodeURIComponent(location.hash.slice(1));
    const target = id && document.getElementById(id);
    if (target && target.closest(".level-section[hidden]")) {
      applyFilter("all", { announce: false });
      scrollToNode(target);
    }
  }
  window.addEventListener("hashchange", revealHash);
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute("href").length < 2) return;
    const target = document.getElementById(a.getAttribute("href").slice(1));
    if (target && target.closest(".level-section[hidden]")) applyFilter("all", { announce: false });
  }, true);

  /* Header search indexes the whole page, so clear the filter before results are shown (capture runs first). */
  document.addEventListener(
    "submit",
    (e) => {
      if (e.target.matches(".search")) applyFilter("all", { announce: false });
    },
    true,
  );
})();
