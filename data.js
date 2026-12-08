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
      {
        id: "M1",
        name: "M1 · Dec 7–31",
        title: "Foundation vs definition",
        date: "7–31 Dec 2026",
        sub: "Foundation / Priority 1",
        ourSub: "Definition & data readiness",
        original: 8000,
        proposed: 7500,
        theirs: [
          "Inventory and confirm live access",
          "Shared Hub: navigation, sign-in, live intake, scheduler, logs and approval",
          "Portal access test and first grant procedure",
          "Security baseline"
        ],
        theirModules: ["01"],
        ours: [
          "Scope and acceptance test for each module",
          "Data inventory and gap analysis",
          "Connection plan for each source and module",
          "Architecture and security baseline",
          "Wireframes for all ten modules",
          "Clickable skeleton and Jan–Feb build plan"
        ],
        ourModules: ["01 prototype", "02–10 wireframes"]
      },
      {
        id: "M2",
        name: "M2 · Jan 2027",
        title: "Research, people, finance vs build 01–04",
        date: "January 2027",
        sub: "Research, people, finance",
        ourSub: "Build 01–04 on the wireframes",
        original: 10000,
        proposed: 9500,
        theirs: [
          "Integrated SharePoint workflows",
          "Literature digestion and personalised distribution",
          "Live grant dashboard, regulations and one form-preparation workflow",
          "Calendar and notification links"
        ],
        theirModules: ["02", "03", "04"],
        ours: [
          "Finish 01 Coordination against the M1 prototype",
          "Build 02 Research, 03 People and 04 Grants to the signed wireframes",
          "Connect each module to shared intake, cleanup and database",
          "Per-module acceptance test; new scope needs a change order"
        ],
        ourModules: ["01–04"]
      },
      {
        id: "M3",
        name: "M3 · Feb 2027",
        title: "Remaining areas vs build 05–10",
        date: "February 2027",
        sub: "Remaining areas",
        ourSub: "Build 05–10 and integrate",
        original: 9000,
        proposed: 8500,
        theirs: [
          "Events and partnerships",
          "Four-server monitoring and agreed resource allocation",
          "NAS registry and restore",
          "Application readiness and commercialisation",
          "Cross-module workflows, deployment and documented tests"
        ],
        theirModules: ["05", "06", "07", "08", "09", "10"],
        ours: [
          "Build 05 Events, 06 IT Ops, 07 Backup, 08 Cybersecurity, 09 Application Readiness and 10 Commercialisation",
          "Cross-module workflows and notifications",
          "Deploy to the agreed host; documented tests and runbooks",
          "Data-quality and permission checks"
        ],
        ourModules: ["05–10"]
      },
      {
        id: "Final",
        name: "Final acceptance",
        title: "Acceptance vs handover",
        date: "By agreed end date",
        sub: "Integrated acceptance",
        ourSub: "Handover and acceptance",
        original: 3000,
        proposed: 4500,
        theirs: [
          "All ten area outcomes demonstrated together",
          "Owner-approved access tests",
          "Handover, defect resolution and source delivery"
        ],
        theirModules: ["All ten"],
        ours: [
          "All ten demonstrated on live records",
          "Owner-approved access and permission tests",
          "Handover, source, runbooks and defect fixes against the signed tests"
        ],
        ourModules: ["All ten"]
      }
    ],
    total: 30000,
    upperRange: 35000,
    delayDays: 14,
    targetDate: "28 Feb 2027",
    deadline: "14 Mar 2027",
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
