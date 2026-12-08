(function () {
  "use strict";

  const D = window.JCC_DATA;
  const state = { type: null, id: null };

  const STATUS_COLOR = {
    exists: "var(--green)",
    partial: "var(--amber)",
    missing: "var(--brick)",
    unconfirmed: "var(--faint)",
    manual: "var(--amber)",
    automated: "var(--green)"
  };
  const STATUS_TEXT = {
    exists: "EXISTS",
    partial: "PARTIAL",
    missing: "MISSING",
    unconfirmed: "UNCONFIRMED",
    manual: "MANUAL",
    automated: "AUTOMATED"
  };
  const STATUS_OPTIONS = {
    source: ["exists", "partial", "missing"],
    retrieval: ["unconfirmed", "manual", "automated"],
    table: ["missing", "partial", "exists"],
    module: ["missing", "partial", "exists"]
  };
  const STORAGE_KEY = "jcc-path-statuses-v1";
  let stored = {};
  try {
    stored = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch (e) {
    stored = {};
  }
  const DOMAIN_COLOR = {
    core: "var(--slate)",
    research: "var(--violet)",
    grants: "var(--ochre)",
    ops: "var(--green)",
    engagement: "var(--brick)",
    cross: "var(--faint)"
  };

  const $ = (sel) => document.querySelector(sel);
  const flow = $("#flow");
  const panel = $("#panel");
  const proposalHost = $("#proposal");
  const digestLayer = $("#digestLayer");
  const dialog = $("#proposal-dialog");
  const traceBar = $("#trace-bar");
  const money = new Intl.NumberFormat("en-US");

  const moduleById = (id) => D.modules.find((m) => m.id === id);
  const sourceById = (id) => D.sources.find((s) => s.id === id);
  const tableById = (id) => {
    const t = D.tables.find((x) => x.id === id);
    if (t) return t;
    const c = D.crossCutting.find((x) => x.id === id);
    return c ? { ...c, modules: ["all"], domain: "cross" } : null;
  };

  const moduleTables = (m) =>
    m.tables.includes("all")
      ? D.tables.map((t) => t.id).concat(D.crossCutting.map((t) => t.id))
      : m.tables;
  const moduleSources = (m) =>
    m.sources.includes("all") ? D.sources.map((s) => s.id) : m.sources;
  const tableModules = (t) =>
    t.modules.includes("all") ? D.modules.map((m) => m.id) : t.modules;

  const modsLabel = (mods) => (mods.includes("all") ? "all" : mods.join(" "));

  function statusFor(type, id, fallback) {
    const value = stored[type + ":" + id];
    return STATUS_OPTIONS[type].includes(value) ? value : fallback;
  }

  function statusSelect(type, id, current, label) {
    const options = STATUS_OPTIONS[type]
      .map(
        (value) =>
          '<option value="' + value + '"' +
          (value === current ? " selected" : "") + ">" +
          STATUS_TEXT[value] + "</option>"
      )
      .join("");
    return (
      '<select class="status-select" data-status-type="' + type +
      '" data-status-id="' + id + '" aria-label="Status for ' + label +
      '" style="color:' + STATUS_COLOR[current] + '">' + options + "</select>"
    );
  }

  function applyStatus(select, value) {
    const card = select.closest(".card");
    if (!card) return;
    select.style.color = STATUS_COLOR[value];
    const dot = card.querySelector(".dot");
    if (dot) dot.className = "dot " + value;
  }

  function saveStatus(select, value) {
    const type = select.dataset.statusType;
    const id = select.dataset.statusId;
    stored[type + ":" + id] = value;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
    } catch (e) {
      /* storage can be unavailable in private mode */
    }
    applyStatus(select, value);
  }

  function traceStep(text) {
    return '<span class="trace-arrow">→</span><span class="trace-step">' + text + "</span>";
  }

  function renderTrace(active) {
    if (!active) {
      traceBar.hidden = true;
      traceBar.innerHTML = "";
      return;
    }

    traceBar.hidden = false;
    let html = '<span class="trace-kicker">Tracing</span>';

    if (state.type === "module") {
      const m = moduleById(state.id);
      html += '<strong class="trace-name">' + m.id + " · " + m.name + "</strong>";
      html += traceStep(active.tables.size + " tables");
      html += traceStep(D.digest.length + " steps");
      if (active.sources.size) {
        html += traceStep(active.sources.size + " workers");
        html += traceStep(active.sources.size + " sources");
      } else {
        html += traceStep("live / storage");
      }
    } else if (state.type === "table") {
      const t = tableById(state.id);
      html += '<strong class="trace-name">table ' + t.name + "</strong>";
      html += traceStep(active.modules.size + " modules");
      html += traceStep(active.sources.size + " sources");
    } else if (state.type === "source") {
      const s = sourceById(state.id);
      html += '<strong class="trace-name">' + s.name + "</strong>";
      html += traceStep(active.modules.size + " modules");
      html += traceStep(active.tables.size + " tables");
    }

    traceBar.innerHTML = html;
  }

  function cardButton(cls, type, id, accent, html) {
    const b = document.createElement("div");
    b.className = "card " + cls;
    b.dataset.type = type;
    b.dataset.id = id;
    b.setAttribute("role", "button");
    b.tabIndex = 0;
    if (accent) b.style.setProperty("--accent", accent);
    b.innerHTML = html;
    return b;
  }

  function renderSources() {
    const host = $("#sources");
    D.sources.forEach((s) => {
      const status = statusFor("source", s.id, s.status);
      const html =
        '<span class="name">' + s.name + "</span>" +
        '<span class="meta"><i class="dot ' + status + '"></i>' +
        statusSelect("source", s.id, status, s.name) +
        '<span class="runtime">· ' + s.runtime.toUpperCase() + "</span></span>";
      host.appendChild(cardButton("source", "source", s.id, null, html));
    });
  }

  function renderRetrieval() {
    const host = $("#retrieval");
    D.sources.forEach((s) => {
      const status = statusFor("retrieval", s.id, "unconfirmed");
      const html =
        '<span class="name">' + s.method + "</span>" +
        '<span class="meta"><i class="dot ' + status + '"></i>' +
        statusSelect("retrieval", s.id, status, s.method) +
        '<span class="runtime">· ' + s.runtime.toUpperCase() + "</span></span>";
      host.appendChild(cardButton("retrieval", "source", s.id, null, html));
    });
  }

  function renderDigest() {
    const host = $("#steps");
    D.digest.forEach((d) => {
      const el = document.createElement("div");
      el.className = "step";
      el.innerHTML =
        '<i class="dot" style="background:var(--slate)"></i>' +
        "<span>" + d.name + "<small>" + d.desc + "</small></span>";
      host.appendChild(el);
    });
  }

  function renderTables() {
    const host = $("#tables");
    D.tables.forEach((t) => {
      const status = statusFor("table", t.id, "missing");
      const html =
        '<span class="t-head"><span class="t-name">' + t.name + "</span>" +
        '<span class="t-mods">' + modsLabel(t.modules) + "</span></span>" +
        '<span class="t-fields">' + t.fields + "</span>" +
        '<span class="t-foot"><span class="t-domain">' + t.domain.toUpperCase() + "</span>" +
        '<span class="status-inline"><i class="dot ' + status + '"></i>' +
        statusSelect("table", t.id, status, t.name) + "</span></span>";
      host.appendChild(cardButton("table", "table", t.id, DOMAIN_COLOR[t.domain], html));
    });

    const cross = $("#cross");
    const lead = document.createElement("span");
    lead.textContent = "Cross-cutting:";
    cross.appendChild(lead);
    D.crossCutting.forEach((c) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "chip";
      b.dataset.type = "table";
      b.dataset.id = c.id;
      b.innerHTML = c.name;
      cross.appendChild(b);
    });
  }

  function renderModules() {
    const host = $("#modules");
    D.modules.forEach((m) => {
      const status = statusFor("module", m.id, m.status);
      const html =
        '<span class="m-num">' + m.id + "</span>" +
        '<span class="m-name">' + m.name + "</span>" +
        '<span class="m-iface">' + m.iface + "</span>" +
        '<span class="m-status"><i class="dot ' + status + '"></i>' +
        statusSelect("module", m.id, status, m.name) + "</span>";
      host.appendChild(cardButton("module", "module", m.id, null, html));
    });
  }

  function renderProposal() {
    const p = D.proposal;
    const final = p.milestones[p.milestones.length - 1];

    const list = (items) =>
      "<ul>" + items.map((x) => "<li>" + x + "</li>").join("") + "</ul>";

    const chips = (items, cls) =>
      '<div class="plan-chips"><span class="chip-key">Modules</span>' +
      items.map((x) => '<span class="chip ' + cls + '">' + x + "</span>").join("") +
      "</div>";

    const cards = p.milestones
      .map((m) => {
        return (
          '<article class="plan-card">' +
            '<header class="plan-head">' +
              '<div class="plan-title">' +
                '<span class="plan-id">' + m.id + "</span>" +
                "<div><h3>" + m.title + '</h3><span class="plan-date">' + m.date + "</span></div>" +
              "</div>" +
              '<div class="plan-head-right">' +
                '<button class="plan-toggle" type="button" aria-expanded="true" aria-controls="plan-body-' + m.id + '" data-plan-toggle="' + m.id + '" aria-label="Toggle milestone scope"><span class="chev">▾</span></button>' +
                '<div class="plan-money"><s>' + p.currency + money.format(m.original) + "</s><strong>" + p.currency + money.format(m.proposed) + "</strong></div>" +
              "</div>" +
            "</header>" +
            '<div class="plan-grid" id="plan-body-' + m.id + '">' +
              '<div class="plan-col theirs">' +
                '<span class="plan-label">Their document</span>' +
                "<h4>" + m.sub + "</h4>" +
                list(m.theirs) +
                chips(m.theirModules, "chip-theirs") +
              "</div>" +
              '<div class="plan-col ours">' +
                '<span class="plan-label">Our proposal</span>' +
                "<h4>" + m.ourSub + "</h4>" +
                list(m.ours) +
                chips(m.ourModules, "chip-ours") +
              "</div>" +
            "</div>" +
          "</article>"
        );
      })
      .join("");

    proposalHost.innerHTML =
      '<p class="proposal-note">' + p.note + " The difference is sequence: their document builds first; we define and wireframe first, then build against it.</p>" +
      '<div class="plan-toolbar"><span class="plan-toolbar-label">Four milestones</span><button type="button" class="ghost plan-all" data-plan-all>Collapse all</button></div>' +
      '<div class="plan-list">' + cards + "</div>" +
      '<div class="plan-total"><span class="plan-total-label">Total</span><span class="plan-total-note">M1–M3 in advance · final ' + p.currency + money.format(final.proposed) + ' on delivery</span><strong class="plan-total-amount">' + p.currency + money.format(p.total) + "</strong></div>" +
      '<div class="plan-outcomes">' +
        '<div class="outcome early"><span class="outcome-label">Finish by ' + p.targetDate + '</span><p>Discuss the <strong>CNY 35,000</strong> upper range — a <strong>CNY 5,000</strong> uplift.</p></div>' +
        '<div class="outcome late"><span class="outcome-label">Not delivered by ' + p.deadline + '</span><p>The final <strong>' + p.currency + money.format(final.proposed) + "</strong> is waived.</p></div>" +
      "</div>" +
      '<div class="plan-map"><span class="label">Original module map</span><span>M1 · 01</span><span>M2 · 02 03 04</span><span>M3 · 05–10</span></div>' +
      '<div class="section"><div class="label">Terms</div>' +
        '<ul class="terms">' +
          "<li>M1–M3 are paid in advance, month by month.</li>" +
          "<li>Final " + p.currency + money.format(final.proposed) + " is due on delivery by " + p.deadline + ".</li>" +
          "<li>The fixed total is " + p.currency + money.format(p.total) + "; the upper range is CNY " + money.format(p.upperRange) + ".</li>" +
        "</ul>" +
      "</div>";
  }

  function computeActive() {
    if (!state.type) return null;

    if (state.type === "module") {
      const m = moduleById(state.id);
      if (!m) return null;
      return {
        modules: new Set([m.id]),
        tables: new Set(moduleTables(m)),
        sources: new Set(moduleSources(m))
      };
    }

    if (state.type === "table") {
      const t = tableById(state.id);
      if (!t) return null;
      const mods = tableModules(t);
      const sources = new Set();
      mods.forEach((id) => moduleSources(moduleById(id)).forEach((s) => sources.add(s)));
      return { modules: new Set(mods), tables: new Set([t.id]), sources };
    }

    if (state.type === "source") {
      const mods = D.modules
        .filter((m) => moduleSources(m).includes(state.id))
        .map((m) => m.id);
      const tables = new Set();
      mods.forEach((id) => moduleTables(moduleById(id)).forEach((t) => tables.add(t)));
      return { modules: new Set(mods), tables, sources: new Set([state.id]) };
    }

    return null;
  }

  function chips(items) {
    if (!items.length) return '<p class="muted">None.</p>';
    return (
      '<div class="chips">' +
      items.map((x) => '<span class="chip">' + x + "</span>").join("") +
      "</div>"
    );
  }

  function renderPanel(active) {
    if (!state.type || !active) {
      panel.innerHTML =
        "<h3>Pick a path</h3>" +
        "<p>Select one of the ten modules to highlight the tables it reads, the sources it needs, and the cleanup steps in between.</p>" +
        '<p class="hint">You can also click a table or a source. Press Esc to clear.</p>';
      return;
    }

    if (state.type === "module") {
      const m = moduleById(state.id);
      const sourceNames = moduleSources(m).map((id) => sourceById(id).name);
      const tableNames = moduleTables(m).map((id) => tableById(id).name);

      const sourcesHtml = sourceNames.length
        ? chips(sourceNames)
        : '<p class="muted">None — reads live metrics or NAS storage directly.</p>';
      const tablesHtml =
        m.id === "08"
          ? '<p class="muted">All 20 curated tables, plus access_roles, audit_log and job_runs.</p>'
          : chips(tableNames);

      panel.innerHTML =
        "<h3>" + m.id + " · " + m.name + "</h3>" +
        '<span class="badge ' + m.status + '">' + m.iface + "</span>" +
        "<p>" + m.note + "</p>" +
        '<div class="counts">' +
          "<span><b>" + active.tables.size + "</b>tables</span>" +
          "<span><b>" + active.sources.size + "</b>sources</span>" +
          "<span><b>5</b>steps</span>" +
        "</div>" +
        '<div class="section"><div class="label">Sources</div>' + sourcesHtml + "</div>" +
        '<div class="section"><div class="label">Tables</div>' + tablesHtml + "</div>" +
        '<p class="hint">All five digestion steps run for this module.</p>';
      return;
    }

    if (state.type === "table") {
      const t = tableById(state.id);
      const mods = tableModules(t).map((id) => id + " " + moduleById(id).name);
      const isCross = t.domain === "cross";
      panel.innerHTML =
        "<h3>" + t.name + "</h3>" +
        '<span class="badge neutral">' + (isCross ? "CROSS-CUTTING" : t.domain.toUpperCase()) + "</span>" +
        (t.fields ? "<p>" + t.fields + "</p>" : "") +
        '<div class="section"><div class="label">Read by</div>' +
        (isCross ? '<p class="muted">All ten modules.</p>' : chips(mods)) +
        "</div>";
      return;
    }

    if (state.type === "source") {
      const s = sourceById(state.id);
      const status = statusFor("source", s.id, s.status);
      const mods = D.modules
        .filter((m) => moduleSources(m).includes(s.id))
        .map((m) => m.id + " " + m.name);
      panel.innerHTML =
        "<h3>" + s.name + "</h3>" +
        '<span class="badge ' + status + '">' + STATUS_TEXT[status] + "</span>" +
        "<p>" + s.method + " · " + s.runtime.toUpperCase() + " · persistence unconfirmed.</p>" +
        '<div class="section"><div class="label">Feeds modules</div>' + chips(mods) + "</div>";
    }
  }

  function update() {
    const active = computeActive();
    const has = Boolean(active);

    flow.classList.toggle("has-selection", has);
    $("#reset").disabled = !has;

    document.querySelectorAll("[data-type]").forEach((el) => {
      let on = false;
      if (has) {
        if (el.dataset.type === "source") on = active.sources.has(el.dataset.id);
        if (el.dataset.type === "table") on = active.tables.has(el.dataset.id);
        if (el.dataset.type === "module") on = active.modules.has(el.dataset.id);
      }
      el.classList.toggle("is-active", has && on);
      el.classList.toggle("is-dim", has && !on);
    });

    digestLayer.classList.toggle("is-active", has);

    renderPanel(active);
    renderTrace(active);

    if (state.type) {
      history.replaceState(null, "", "#" + state.type + ":" + state.id);
    } else {
      history.replaceState(null, "", location.pathname + location.search);
    }
  }

  function select(type, id) {
    if (state.type === type && state.id === id) {
      state.type = null;
      state.id = null;
    } else {
      state.type = type;
      state.id = id;
    }
    update();
  }

  flow.addEventListener("click", (event) => {
    if (event.target.closest(".status-select")) return;
    const el = event.target.closest("[data-type]");
    if (!el || !flow.contains(el)) return;
    select(el.dataset.type, el.dataset.id);
  });

  flow.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    if (event.target.closest(".status-select")) return;
    const el = event.target.closest("[data-type]");
    if (!el) return;
    event.preventDefault();
    select(el.dataset.type, el.dataset.id);
  });

  flow.addEventListener("change", (event) => {
    const control = event.target.closest(".status-select");
    if (!control) return;
    saveStatus(control, control.value);
  });

  $("#reset").addEventListener("click", () => {
    state.type = null;
    state.id = null;
    update();
  });

  $("#open-proposal").addEventListener("click", () => {
    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
  });

  document.querySelectorAll("[data-close-proposal]").forEach((button) => {
    button.addEventListener("click", () => dialog.close());
  });

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (dialog.open) return;
    state.type = null;
    state.id = null;
    update();
  });

  function readHash() {
    const raw = location.hash.replace(/^#/, "");
    if (!raw) return;
    const parts = raw.split(":");
    if (parts.length !== 2) return;
    const [type, id] = parts;
    if (type === "module" && moduleById(id)) {
      state.type = "module";
      state.id = id;
    } else if (type === "source" && sourceById(id)) {
      state.type = "source";
      state.id = id;
    } else if (type === "table" && tableById(id)) {
      state.type = "table";
      state.id = id;
    }
  }

  renderSources();
  renderRetrieval();
  renderDigest();
  renderTables();
  renderModules();
  renderProposal();

  function syncPlanAll() {
    const cards = Array.from(proposalHost.querySelectorAll(".plan-card"));
    const allCollapsed =
      cards.length > 0 && cards.every((card) => card.classList.contains("is-collapsed"));
    const button = proposalHost.querySelector("[data-plan-all]");
    if (button) button.textContent = allCollapsed ? "Expand all" : "Collapse all";
  }

  proposalHost.addEventListener("click", (event) => {
    const all = event.target.closest("[data-plan-all]");
    if (all) {
      const cards = Array.from(proposalHost.querySelectorAll(".plan-card"));
      const collapse = !cards.every((card) => card.classList.contains("is-collapsed"));
      cards.forEach((card) => card.classList.toggle("is-collapsed", collapse));
      proposalHost.querySelectorAll("[data-plan-toggle]").forEach((button) => {
        button.setAttribute("aria-expanded", String(!collapse));
      });
      syncPlanAll();
      return;
    }

    const toggle = event.target.closest("[data-plan-toggle]");
    if (!toggle) return;
    const card = toggle.closest(".plan-card");
    if (!card) return;
    const collapsed = card.classList.toggle("is-collapsed");
    toggle.setAttribute("aria-expanded", String(!collapsed));
    syncPlanAll();
  });

  readHash();
  update();
})();
