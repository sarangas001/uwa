"use strict";
/* Department Home page behaviour: featured-course level filter.
   Header, navigation, dialogs, search and fade-up are shared in site.js. */
(function () {
  const { $, $$ } = window.FOM;
  const buttons = $$("#course-filter button");
  const courses = $$(".dh-course");
  const status = $("#course-status");
  if (!buttons.length) return;
  buttons.forEach((btn) =>
    btn.addEventListener("click", () => {
      const level = btn.dataset.level;
      buttons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      let shown = 0;
      courses.forEach((c) => {
        const match = level === "all" || c.dataset.level === level;
        c.hidden = !match;
        if (match) shown++;
      });
      status.textContent = "Showing " + shown + (shown === 1 ? " course" : " courses");
    }),
  );
  /* A search jump to a hidden course resets the filter first. */
  document.addEventListener(
    "click",
    (e) => {
      if (e.target.closest("[data-hit]") && courses.some((c) => c.hidden)) buttons[0].click();
    },
    true,
  );
})();
