"use strict";
/* Department Academic Staff page: rank tabs, rank / specialisation / keyword filters, list ↔ grid view.
   Shared header / nav / dialog / search / fade-up behaviour lives in site.js. Without JS every group stays visible. */
(function () {
  const { $, $$, reduced } = window.FOM;
  const dir = $("#staff-directory");
  if (!dir) return;

  const tabs = $$(".programme-filter [data-filter]");
  const groups = $$("[data-group]", dir);
  const cards = $$("[data-rank]", dir);
  const form = $("#staff-filter");
  const selRank = $("#f-rank");
  const selSpec = $("#f-spec");
  const inputQ = $("#f-staff-q");
  const count = $("#staff-count");
  const empty = $("#staff-empty");
  const state = { group: "all", rank: "", spec: "", q: "" };

  function render({ scroll = false } = {}) {
    const words = state.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    cards.forEach((c) => {
      const text = c.textContent.toLowerCase();
      c.hidden = !(
        (!state.rank || c.dataset.rank === state.rank) &&
        (!state.spec || c.dataset.spec.toLowerCase().includes(state.spec.toLowerCase())) &&
        words.every((w) => text.includes(w))
      );
    });
    let shown = 0;
    groups.forEach((g) => {
      const visible = $$("[data-rank]", g).filter((c) => !c.hidden);
      g.hidden = (state.group !== "all" && g.dataset.group !== state.group) || !visible.length;
      if (!g.hidden && (state.group === "support" || g.dataset.group !== "support")) shown += visible.length;
    });
    empty.hidden = groups.some((g) => !g.hidden);
    tabs.forEach((t) => t.setAttribute("aria-pressed", String(t.dataset.filter === state.group)));
    count.innerHTML = "Showing <strong>" + shown + "</strong> staff " + (shown === 1 ? "member" : "members");
    if (scroll) {
      const first = groups.find((g) => !g.hidden) || empty;
      first.scrollIntoView({ block: "start", behavior: reduced() ? "auto" : "smooth" });
    }
    window.FOM.measure();
  }

  tabs.forEach((t) =>
    t.addEventListener("click", () => {
      state.group = t.dataset.filter;
      render({ scroll: true });
    }),
  );

  function readFilters() {
    state.rank = selRank.value;
    state.spec = selSpec.value;
    state.q = inputQ.value;
    render();
  }
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    readFilters();
  });
  [selRank, selSpec].forEach((s) => s.addEventListener("change", readFilters));
  inputQ.addEventListener("search", readFilters);

  $("#staff-clear").addEventListener("click", () => {
    form.reset();
    state.group = "all";
    readFilters();
    selRank.focus();
  });

  /* List / grid view */
  const viewBtns = $$(".view-toggle [data-view]");
  viewBtns.forEach((b) =>
    b.addEventListener("click", () => {
      viewBtns.forEach((o) => o.setAttribute("aria-pressed", String(o === b)));
      dir.classList.toggle("view-grid", b.dataset.view === "grid");
    }),
  );

  /* Header search indexes the whole page: show everyone before results open (capture runs first). */
  document.addEventListener(
    "submit",
    (e) => {
      if (e.target.matches(".search")) {
        form.reset();
        state.group = "all";
        readFilters();
      }
    },
    true,
  );

  render();
})();
