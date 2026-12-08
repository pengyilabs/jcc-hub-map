window.JCC_DATA = {
  sources: [
    { id: "email", name: "Email / IMAP", status: "partial", runtime: "cloud", method: "Manual · IMAP" },
    { id: "wechat", name: "WeChat", status: "partial", runtime: "local", method: "Manual · collector" },
    { id: "sharepoint", name: "SharePoint / M365", status: "exists", runtime: "cloud", method: "Manual · Graph" },
    { id: "portal", name: "Finance portal", status: "partial", runtime: "local", method: "Manual · browser" },
    { id: "zotero", name: "Zotero", status: "exists", runtime: "cloud", method: "Manual · API" },
    { id: "alerts", name: "Alerts / X", status: "partial", runtime: "cloud", method: "Manual · RSS" },
    { id: "calendar", name: "M365 calendar", status: "exists", runtime: "cloud", method: "Manual · API" }
  ],

  digest: [
    { id: "parse", name: "Parse", desc: "MIME, HTML, PDF and portal tables" },
    { id: "extract", name: "Extract fields", desc: "People, dates, amounts, requests" },
    { id: "dedupe", name: "Dedupe", desc: "Thread IDs, DOIs, message IDs" },
    { id: "digest", name: "Digest / classify", desc: "Summarise, tag and categorise" },
    { id: "map", name: "Map to schema", desc: "Write to the curated tables" }
  ],

  tables: [
    { id: "people", name: "people", fields: "role · email · unit", domain: "core", modules: ["01","03","04","05","09","10"] },
    { id: "projects", name: "projects", fields: "title · owner · status", domain: "core", modules: ["01","02","03","04","09","10"] },
    { id: "tasks", name: "tasks", fields: "title · owner · due · status", domain: "core", modules: ["01","03","04","05","09"] },
    { id: "messages", name: "messages", fields: "source · sender · thread", domain: "core", modules: ["01","02","04","05","09"] },
    { id: "files", name: "files", fields: "path · hash · owner", domain: "core", modules: ["all"] },

    { id: "papers", name: "papers", fields: "doi · title · year · venue", domain: "research", modules: ["02","09"] },
    { id: "digests", name: "digests", fields: "paper · method · result", domain: "research", modules: ["02"] },
    { id: "profiles", name: "profiles", fields: "person · topics · keywords", domain: "research", modules: ["02","03"] },

    { id: "grants", name: "grants", fields: "funder · amount · deadline", domain: "grants", modules: ["04","09","10"] },
    { id: "transactions", name: "transactions", fields: "grant · date · amount", domain: "grants", modules: ["04"] },
    { id: "budgets", name: "budgets", fields: "grant · category · planned", domain: "grants", modules: ["04"] },
    { id: "rules", name: "rules", fields: "funder · rule · version", domain: "grants", modules: ["04","09"] },

    { id: "servers", name: "servers", fields: "host · owner · specs", domain: "ops", modules: ["06","07"] },
    { id: "metrics", name: "metrics", fields: "server · cpu · gpu · time", domain: "ops", modules: ["06","07"] },
    { id: "datasets", name: "datasets", fields: "name · owner · path · size", domain: "ops", modules: ["07"] },
    { id: "backups", name: "backups", fields: "dataset · date · status", domain: "ops", modules: ["07"] },

    { id: "events", name: "events", fields: "title · date · owner", domain: "engagement", modules: ["05"] },
    { id: "partners", name: "partners", fields: "name · contact · agreement", domain: "engagement", modules: ["05","10"] },
    { id: "applications", name: "applications", fields: "applicant · type · stage", domain: "engagement", modules: ["09"] },
    { id: "cases", name: "cases", fields: "title · ip · stage · owner", domain: "engagement", modules: ["10"] }
  ],

  crossCutting: [
    { id: "access_roles", name: "access_roles", fields: "role · scope · module" },
    { id: "audit_log", name: "audit_log", fields: "actor · action · target · time" },
    { id: "job_runs", name: "job_runs", fields: "job · status · started · finished" }
  ],

  proposal: {
    currency: "¥",
    milestones: [
      { name: "M1 · Dec 7–31", sub: "Foundation / Priority 1", original: 8000, proposed: 7500 },
      { name: "M2 · Jan 2027", sub: "Research, people, finance", original: 10000, proposed: 9500 },
      { name: "M3 · Feb 2027", sub: "Remaining areas", original: 9000, proposed: 8500 },
      { name: "Final acceptance", sub: "By agreed end date", original: 3000, proposed: 4500 }
    ],
    total: 30000,
    upperRange: 35000,
    delayDays: 14,
    note: "Same total. Shift ¥1,500 from the monthly milestones to final acceptance."
  },

  modules: [
    { id: "01", name: "Coordination", status: "partial", iface: "Static prototype",
      sources: ["email","wechat","calendar"],
      tables: ["people","projects","tasks","messages","files"],
      note: "Email and WeChat intake becomes briefings and tasks." },
    { id: "02", name: "Research / Knowledge", status: "partial", iface: "Static prototype",
      sources: ["alerts","zotero","sharepoint"],
      tables: ["projects","messages","files","papers","digests","profiles"],
      note: "Paper capture, digest and routing to the right researcher." },
    { id: "03", name: "People / Talent", status: "partial", iface: "SPFx v1.8.1",
      sources: ["sharepoint","calendar"],
      tables: ["people","projects","tasks","files","profiles"],
      note: "People, roles, students and supervisors." },
    { id: "04", name: "Grants / Finance", status: "missing", iface: "Not built",
      sources: ["portal","email","calendar"],
      tables: ["people","projects","tasks","messages","files","grants","transactions","budgets","rules"],
      note: "Grant records, budgets, transactions and form preparation." },
    { id: "05", name: "Events / Partnerships", status: "partial", iface: "Local tools",
      sources: ["calendar","email"],
      tables: ["people","projects","tasks","messages","files","events","partners"],
      note: "Events, invitations and partner records." },
    { id: "06", name: "IT Operations", status: "partial", iface: "Read-only view",
      sources: [],
      tables: ["files","servers","metrics"],
      note: "Live server metrics; not stored through the source pipeline." },
    { id: "07", name: "Backup / Recovery", status: "partial", iface: "File checks",
      sources: [],
      tables: ["files","servers","metrics","datasets","backups"],
      note: "Dataset registry, backups and restore checks on the NAS." },
    { id: "08", name: "Cybersecurity", status: "missing", iface: "Not built",
      sources: ["all"],
      tables: ["all"],
      note: "Cross-cutting: access roles, audit log and every source." },
    { id: "09", name: "Application Readiness", status: "partial", iface: "Local checks",
      sources: ["portal","sharepoint","email"],
      tables: ["people","projects","tasks","messages","files","papers","grants","rules","applications"],
      note: "Application checklists, requirements and evidence." },
    { id: "10", name: "Commercialization", status: "partial", iface: "Local workflow",
      sources: ["sharepoint"],
      tables: ["people","projects","files","grants","partners","cases"],
      note: "Cases, IP and partner agreements." }
  ]
};
