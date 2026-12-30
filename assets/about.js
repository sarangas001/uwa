"use strict";
/* About page behaviour: two-tier sticky tabs (scroll-spy), staff filter, Dean enquiry form (no backend),
   FAQ reveal from search. Header, navigation, dialogs, search and fade-up are shared in site.js. */
(function () {
  const { $, $$, reduced, mobileMedia } = window.FOM;
  const root = document.documentElement;

  /* ---------- Sticky tab height -> scroll padding ---------- */
  const tabs = $("#about-tabs");
  const secondary = $("#tabs-secondary");
  function measureTabs() {
    root.style.setProperty("--about-tabs-h", tabs.offsetHeight + "px");
  }
  if ("ResizeObserver" in window) new ResizeObserver(measureTabs).observe(tabs);
  window.addEventListener("resize", measureTabs);
  measureTabs();

  /* ---------- Scroll-spy for both tab rows ---------- */
  const primaryLinks = $$(".tabs-primary a", tabs);
  const secondaryLinks = $$(".tabs-secondary a", tabs);
  const sections = $$("main section[data-group]");
  function scrollIntoRow(link) {
    const row = link.parentElement;
    if (row.scrollWidth > row.clientWidth)
      row.scrollTo({ left: link.offsetLeft - 16, behavior: reduced() ? "auto" : "smooth" });
  }
  function mark(links, test) {
    links.forEach((a) => {
      const on = test(a);
      const was = a.getAttribute("aria-current") === "true";
      if (on) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
      if (on && !was) scrollIntoRow(a);
    });
  }
  function setActive(section) {
    const group = section.dataset.group;
    mark(primaryLinks, (a) => a.dataset.group === group);
    const inAbout = group === "about-fom";
    /* Secondary row keeps its last About FOM item but loses the underline outside that group. */
    secondary.classList.toggle("is-dimmed", !inAbout);
    if (inAbout) mark(secondaryLinks, (a) => a.getAttribute("href") === "#" + section.id);
  }
  function spy() {
    const stackTop = parseFloat(getComputedStyle(root).getPropertyValue("--stack-top")) || 0;
    const line = stackTop + tabs.offsetHeight + 48;
    let current = sections[0];
    sections.forEach((s) => {
      if (s.getBoundingClientRect().top <= line) current = s;
    });
    if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) current = sections[sections.length - 1];
    setActive(current);
  }
  let queued = false;
  window.addEventListener(
    "scroll",
    () => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(() => ((queued = false), spy()));
      }
    },
    { passive: true },
  );
  window.addEventListener("resize", spy);
  spy();
  [...primaryLinks, ...secondaryLinks].forEach((a) =>
    a.addEventListener("click", () => {
      const target = $(a.getAttribute("href"));
      if (target) setActive(target);
    }),
  );

  /* ---------- Staff directory filter ---------- */
  const filterButtons = $$("#staff-filter button");
  const staffCards = $$("#staff-grid .staff-card");
  const staffStatus = $("#staff-status");
  filterButtons.forEach((btn) =>
    btn.addEventListener("click", () => {
      const dept = btn.dataset.dept;
      filterButtons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      let shown = 0;
      staffCards.forEach((card) => {
        const match = dept === "all" || card.dataset.dept === dept;
        card.hidden = !match;
        if (match) shown++;
      });
      staffStatus.textContent =
        "Showing " + shown + (shown === 1 ? " staff member" : " staff members") + (dept === "all" ? "" : " in " + dept);
    }),
  );
  /* A search jump to a hidden staff card resets the filter first. */
  document.addEventListener(
    "click",
    (e) => {
      if (e.target.closest("[data-hit]") && staffCards.some((c) => c.hidden)) filterButtons[0].click();
    },
    true,
  );

  /* ---------- FAQ: open the matching item when search jumps to it ---------- */
  new MutationObserver((records) =>
    records.forEach((r) => {
      const n = r.target;
      if (n.classList.contains("highlight") && n.matches("details.faq")) n.open = true;
    }),
  ).observe($("#faqs"), { subtree: true, attributes: true, attributeFilter: ["class"] });

  /* ---------- Dean enquiry form (validation only; no backend yet) ---------- */
  const form = $("#dean-form");
  const status = $("#dean-status");
  const message = $("#dq-message");
  const count = $("#dq-count");
  const required = $$("[required]", form);
  function errorFor(field) {
    if (!field.value.trim()) return field.tagName === "SELECT" ? "Please choose a topic." : "Please complete this field.";
    if (field.type === "email" && !field.checkValidity()) return "Enter a valid email address.";
    return "";
  }
  function show(field) {
    const msg = errorFor(field);
    const el = $("#" + field.id + "-error");
    field.setAttribute("aria-invalid", String(!!msg));
    if (el) {
      el.hidden = !msg;
      el.textContent = msg;
    }
    return msg;
  }
  required.forEach((f) => {
    f.addEventListener("blur", () => show(f));
    f.addEventListener(f.tagName === "SELECT" ? "change" : "input", () => {
      if (f.getAttribute("aria-invalid") === "true") show(f);
    });
  });
  message.addEventListener("input", () => {
    count.textContent = message.value.length ? message.value.length + " / 1000 characters" : "Maximum 1000 characters";
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let first = null;
    required.forEach((f) => {
      if (show(f) && !first) first = f;
    });
    status.hidden = false;
    status.className = "alert " + (first ? "error" : "info");
    status.textContent = first
      ? "Please correct the highlighted fields."
      : "Thank you. Online submission is not connected yet, so your message has not been sent. Please email the Dean's Office at dhananjaya@uwu.ac.lk or call +94 55 355 3029.";
    if (first) first.focus();
    else status.scrollIntoView({ block: "center", behavior: reduced() ? "auto" : "smooth" });
  });

  mobileMedia.addEventListener("change", () => (measureTabs(), spy()));
})();
