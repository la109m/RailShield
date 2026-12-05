// RailShield clickable prototype
// Plain JavaScript, no libraries. Pages are switched with the URL hash (#/overview, #/events, ...).

let userName = null; // demo login only, kept in memory

// what the user has selected on each page
const state = {
  search: "",
  typeFilter: "All",
  asset: null,
  edge: "E03",
  service: "radio",
  snapshot: null,
  report: null,
  scenario: "dos"
};

const content = document.getElementById("content");

// ---------- small helpers ----------

function getAsset(id) {
  return ASSETS.find(a => a.id === id);
}

function getEdge(id) {
  return EDGES.find(e => e.id === id);
}

function getEvent(id) {
  return EVENTS.find(e => e.id === id);
}

function typeTag(type) {
  let color = "purple";
  if (type === "DoS") color = "red";
  if (type === "Jamming") color = "amber";
  if (type === "Normal") color = "grey";
  return `<span class="tag ${color}">${type}</span>`;
}

function mappingTag(ev) {
  if (ev.mapping === "scenario") return '<span class="tag purple">Scenario-assumed</span>';
  if (ev.mapping === "unresolved") return '<span class="tag amber">Unresolved</span>';
  return '<span class="tag grey">Not needed</span>';
}

function field(label, value) {
  return `<div class="field"><div class="label">${label}</div><div class="value">${value}</div></div>`;
}

function setTitle(title, subtitle) {
  document.getElementById("page-title").textContent = title;
  document.getElementById("page-subtitle").textContent = subtitle;
}

function openModal(title, html) {
  document.getElementById("modal-title").textContent = title;
  document.getElementById("modal-body").innerHTML = html;
  document.getElementById("modal").classList.remove("hidden");
  document.getElementById("modal-close").focus();
}

function closeModal() {
  document.getElementById("modal").classList.add("hidden");
}

// ---------- login ----------

document.getElementById("login-form").addEventListener("submit", function (e) {
  e.preventDefault();
  const name = document.getElementById("workspace").value.trim();
  const pass = document.getElementById("passphrase").value.trim();

  if (name === "" || pass === "") {
    openModal("Fields needed", "<p>Please enter a workspace name and a demo passphrase. This is a demo screen only; nothing is sent to a server.</p>");
    return;
  }

  userName = name;
  document.getElementById("login-page").classList.add("hidden");
  document.getElementById("app").classList.remove("hidden");
  location.hash = "#/overview";
  showPage();
});

document.getElementById("logout").addEventListener("click", function () {
  userName = null;
  location.hash = "#/login";
  showPage();
});

// ---------- pages ----------

function overviewPage() {
  setTitle("RailShield — Security Overview", "Your railway cybersecurity research workspace");

  const threats = EVENTS.filter(e => e.type !== "Normal").length;
  const mapped = EVENTS.filter(e => e.mapping === "scenario").length;
  const experimental = EVENTS.filter(e => e.paths.length > 0).length;

  let rows = "";
  EVENTS.slice(0, 4).forEach(ev => {
    rows += `<tr>
      <td><strong>${ev.id}</strong></td>
      <td>${ev.time}</td>
      <td>${typeTag(ev.type)}</td>
      <td>${mappingTag(ev)}</td>
      <td><button class="btn small outline" data-go="#/events/${ev.id}">Open Analysis →</button></td>
    </tr>`;
  });

  let assetCards = "";
  ASSETS.forEach(a => {
    assetCards += `<button class="asset-mini" data-asset="${a.id}">
      <span class="icon">${a.icon}</span>${a.name}<br><span class="muted small">${a.short}</span>
    </button>`;
  });

  return `
    <div class="hero">
      <p class="kicker small">Research-grade analysis · clear operational insight</p>
      <h2>Railway security, clearly explained.</h2>
      <p class="muted">Understand detected threats, examine railway assets, and explore their potential impact through evidence-backed dependencies.</p>
    </div>

    <div class="grid cols-4">
      ${statCard("▤", "Analyzed Events", EVENTS.length)}
      ${statCard("⬡", "Detected Threats", threats)}
      ${statCard("◈", "Mapped in Demo", mapped)}
      ${statCard("⛬", "Experimental Analyses", experimental)}
    </div>

    <div class="split mt">
      <div class="card">
        <div class="page-head">
          <h3>⚑ Recent security events</h3>
          <button class="link-btn" data-go="#/events">View All Events →</button>
        </div>
        <table>
          <tr><th>Event ID</th><th>Time (Demo)</th><th>Type</th><th>Mapping</th><th>Action</th></tr>
          ${rows}
        </table>
      </div>

      <div class="card steps">
        <h3>How RailShield works</h3>
        <div class="step"><span class="circle">1</span><div><strong>Detect a security event</strong><p class="muted small">Recorded or simulated data classified by an ML model</p></div></div>
        <div class="step"><span class="circle">2</span><div><strong>Identify the related asset</strong><p class="muted small">Evidence-gated mapping to the railway reference model</p></div></div>
        <div class="step"><span class="circle">3</span><div><strong>Explain potential impact</strong><p class="muted small">Conditional graph analysis with traceable dependencies</p></div></div>
      </div>
    </div>

    <div class="card mt">
      <div class="page-head">
        <h3>🚆 Railway reference assets</h3>
        <button class="link-btn" data-go="#/assets">Explore Assets →</button>
      </div>
      <div class="grid cols-6">${assetCards}</div>
    </div>`;
}

function statCard(icon, label, number) {
  return `<div class="card stat">
    <div class="icon">${icon}</div>
    <div><div class="small">${label}</div><div class="num">${number}</div><div class="tiny muted">Illustrative demo records</div></div>
  </div>`;
}

function eventsPage() {
  setTitle("Security Events", "Investigate alerts generated by recorded or simulated input");

  const types = ["All"];
  EVENTS.forEach(e => { if (!types.includes(e.type)) types.push(e.type); });

  const search = state.search.toLowerCase();
  const list = EVENTS.filter(ev => {
    const matchText = ev.id.toLowerCase().includes(search) || ev.record.toLowerCase().includes(search);
    const matchType = state.typeFilter === "All" || ev.type === state.typeFilter;
    return matchText && matchType;
  });

  let rows = "";
  list.forEach(ev => {
    const asset = ev.asset ? getAsset(ev.asset).name : "Not identified";
    rows += `<tr>
      <td><strong>${ev.id}</strong></td>
      <td>${ev.time}</td>
      <td>${typeTag(ev.type)}</td>
      <td>${ev.dataset}</td>
      <td>${asset}</td>
      <td>${mappingTag(ev)}</td>
      <td><button class="btn small outline" data-go="#/events/${ev.id}">Open Analysis →</button></td>
    </tr>`;
  });

  if (list.length === 0) {
    rows = `<tr><td colspan="7"><div class="empty">No events match these filters. Click Clear Filters to show all records.</div></td></tr>`;
  }

  let options = "";
  types.forEach(t => {
    options += `<option ${t === state.typeFilter ? "selected" : ""}>${t}</option>`;
  });

  return `
    <div class="page-head">
      <div><h2>Security Events</h2><p class="muted small">Browse, identify, and review incidents. No user file-upload workflow is part of this Phase 1 prototype.</p></div>
      <span class="pill">${EVENTS.length} illustrative fixtures</span>
    </div>
    <div class="card">
      <div class="filters">
        <input id="search" type="text" placeholder="Search by event ID or source record" aria-label="Search events">
        <select id="type-filter" aria-label="Attack type">${options}</select>
        <button class="btn" data-action="clear-filters">Clear Filters</button>
        <span class="muted small">Source: server/event API in integrated system</span>
      </div>
      <table>
        <tr><th>Event ID</th><th>Demo timestamp</th><th>Attack Type</th><th>Dataset</th><th>Potential Asset</th><th>Mapping</th><th>Action</th></tr>
        ${rows}
      </table>
    </div>
    <p class="muted tiny mt">A predicted attack type is not proof of a mapped asset or operational impact. These fixtures illustrate UI behavior only.</p>`;
}

function analysisPage(id) {
  setTitle("Incident Analysis", "Follow a single event from classification to an explainable outcome");
  const ev = getEvent(id);

  if (!ev) {
    return `<div class="empty">Event "${id.replace(/[<>&"]/g, "")}" was not found. <button class="link-btn" data-go="#/events">Back to Events</button></div>`;
  }

  const resolved = ev.mapping === "scenario";
  const isNormal = ev.type === "Normal";
  const asset = resolved ? getAsset(ev.asset) : null;

  let banner = "";
  if (isNormal) banner = '<div class="note">This record was classified as normal traffic, so no mapping or impact analysis is needed.</div>';
  else if (!resolved) banner = '<div class="note warn">Asset identity unresolved. Impact analysis is blocked; the system does not guess a railway target.</div>';
  else banner = '<div class="note purple">Mapping is scenario-assumed and the impact paths are experimental. Nothing here is an observed or validated effect.</div>';

  const stage2 = isNormal ? "Not needed" : (resolved ? "Scenario-assumed" : "Unresolved");
  const stage3 = resolved ? "Experimental" : "Blocked";
  const stage4 = resolved ? "Available" : "Blocked";

  let assetBox = "";
  if (resolved) {
    assetBox = `<div class="grid cols-2">
      <div class="box">${field("Asset", asset.icon + " " + asset.name + " (" + asset.short + ")")}</div>
      <div class="box">${field("Mapping decision", "Scenario-assumed (demo only)")}</div>
    </div>
    <p class="muted small mt">The dataset identifiers alone do not prove this asset identity. The link comes from the selected test scenario.</p>
    <button class="btn small mt" data-asset="${asset.id}">Explore asset details →</button>`;
  } else {
    assetBox = `<div class="empty">⚠ ${isNormal ? "No mapping needed for normal traffic." : "Mapping unresolved. Dataset identifiers do not establish the identity of a modeled railway asset."}</div>`;
  }

  let impactBox = "";
  if (resolved) {
    impactBox = `<div class="box">${field("Initial functional effect (from scenario)", ev.effect)}</div>`;
    ev.paths.forEach(p => {
      impactBox += `<div class="box mt">
        ${field("Potential path · " + p.edge, p.path)}
        ${field("Proposed effect", p.effect + ' <span class="tag purple">Experimental</span>')}
      </div>`;
    });
    impactBox += `<button class="btn small mt" data-edge="${ev.paths[0].edge}">Inspect path →</button>`;
  } else {
    impactBox = `<div class="empty">No impact path was generated. Analysis is blocked until an approved mapping and functional effect are available.</div>`;
  }

  return `
    <div class="page-head">
      <div><h2>Analysis — ${ev.id}</h2><p class="muted small">All content below is a demonstration fixture, not a field observation.</p></div>
      <div><button class="btn" data-go="#/events">← Back to Events</button> <button class="btn outline" data-go="#/reports">Open Reports</button></div>
    </div>
    ${banner}

    <div class="grid cols-4 mt">
      ${stageCard(1, "Detection", "Available", true)}
      ${stageCard(2, "Mapping", stage2, resolved)}
      ${stageCard(3, "Impact Analysis", stage3, resolved)}
      ${stageCard(4, "Evidence Review", stage4, resolved)}
    </div>

    <div class="split mt">
      <div>
        <div class="card">
          <h3>⬡ Detection summary</h3>
          <div class="grid cols-2">
            <div class="box">${field("Predicted attack", ev.type)}</div>
            <div class="box">${field("Model confidence", "Not available — no trained model connected")}</div>
            <div class="box">${field("Source dataset", ev.dataset)}</div>
            <div class="box">${field("Source record", ev.record)}</div>
          </div>
        </div>
        <div class="card mt"><h3>🚆 Asset identification</h3>${assetBox}</div>
        <div class="card mt"><h3>⛬ Potential functional impact</h3>${impactBox}</div>
      </div>

      <div>
        <div class="card">
          <h3>Why this result?</h3>
          ${field("Event", ev.id + " · " + ev.type)}
          ${field("Classification status", "Demonstration prediction")}
          ${field("Mapping decision", stage2)}
          ${field("Initial functional effect", resolved ? "Qualified for the test scenario" : "Not qualified")}
          ${field("Impact analysis", stage3)}
          ${field("Analysis method", "Conditional DFS in the backend; Ahad's test output shown here")}
          <button class="btn primary full" data-action="evidence">View source evidence & limitations →</button>
        </div>
        <div class="card mt">
          <h3>Related actions</h3>
          <p class="muted small">Open other pages without changing this analysis.</p>
          <button class="btn full" data-go="#/assets">🚆 View Railway Assets</button>
          <button class="btn full" data-go="#/communications">▤ Explore Communications</button>
          <button class="btn full" data-go="#/archive">▣ Check Archive</button>
        </div>
      </div>
    </div>`;
}

function stageCard(num, name, status, on) {
  return `<div class="card stat">
    <span class="circle ${on ? "" : "grey"}">0${num}</span>
    <div><strong>${name}</strong><div class="tiny muted">${status}</div></div>
  </div>`;
}

function assetsPage() {
  setTitle("Railway Asset Registry", "Understand the six modeled railway assets in clear operational language");

  let cards = "";
  ASSETS.forEach(a => {
    cards += `<div class="card asset-card ${state.asset === a.id ? "selected" : ""}">
      <div class="icon">${a.icon}</div>
      <h3>${a.name}</h3>
      <p class="muted small">${a.short} · ${a.tag}</p>
      <p class="small mt">${a.summary}</p>
      <div class="bottom"><span class="pill">${a.id}</span><button class="link-btn" data-asset="${a.id}">Explore details →</button></div>
    </div>`;
  });

  let detail = "";
  if (state.asset) {
    const a = getAsset(state.asset);
    detail = `<div class="card mt" id="asset-detail">
      <div class="page-head">
        <div><p class="kicker small">Selected asset · ${a.id}</p><h2>${a.icon} ${a.name}</h2><p class="muted small">${a.short} · ${a.tag}</p></div>
        <button class="btn" data-action="close-asset">Close ×</button>
      </div>
      <div class="grid cols-2">
        <div class="card">
          <h3>Function & interfaces</h3>
          ${field("Function", a.func)}
          ${field("Inputs", a.inputs)}
          ${field("Outputs", a.outputs)}
          ${field("Identifiers", a.ids)}
          ${field("Zone", a.zone)}
        </div>
        <div class="card">
          <h3>Threats, relationships & source</h3>
          ${field("Threat mechanisms (not confirmed attacks)", a.threats)}
          ${field("Documented relationship IDs", a.edges.join(", "))}
          ${field("Source evidence", a.evidence)}
          <button class="btn primary mt" data-edge="${a.edges[0]}">View dependencies in graph →</button>
        </div>
      </div>
    </div>`;
  }

  return `
    <div class="page-head">
      <div><h2>Railway Assets</h2><p class="muted small">Reference-based ETCS Level 2 functional model. Project IDs are secondary technical metadata.</p></div>
      <span class="pill">6 documented reference assets</span>
    </div>
    <div class="grid cols-3">${cards}</div>
    ${detail}`;
}

// node positions for the dependency map drawing
const POS = {
  A01: { x: 90, y: 60 },
  A02: { x: 300, y: 60 },
  A03: { x: 510, y: 60 },
  A04: { x: 300, y: 250 },
  A05: { x: 630, y: 175 },
  A06: { x: 90, y: 260 }
};

function graphPage() {
  setTitle("Dependency Map", "Explore documented functional relationships, separate from hypothetical impact propagation");
  const sel = getEdge(state.edge);

  // asset buttons on the left
  let list = "";
  ASSETS.forEach(a => {
    const active = sel.from === a.id || sel.to === a.id;
    list += `<button class="btn ${active ? "active" : ""}" data-node="${a.id}">${a.icon} ${a.name}</button>`;
  });

  // edges (lines with arrows)
  let lines = "";
  EDGES.forEach(e => {
    const a = POS[e.from];
    const b = POS[e.to];
    // stop the arrow at the box edge
    const dx = b.x - a.x, dy = b.y - a.y;
    const len = Math.sqrt(dx * dx + dy * dy);
    const shrink = Math.abs(dx) > Math.abs(dy) * 2.5 ? 68 : 34;
    const x2 = b.x - dx / len * shrink;
    const y2 = b.y - dy / len * shrink;
    const midX = (a.x + b.x) / 2, midY = (a.y + b.y) / 2;
    lines += `<g class="edge ${e.id === state.edge ? "active" : ""}" data-edge-select="${e.id}" tabindex="0" role="button" aria-label="${e.id}: ${getAsset(e.from).name} to ${getAsset(e.to).name}">
      <line x1="${a.x}" y1="${a.y}" x2="${x2}" y2="${y2}" marker-end="url(#arrow)"></line>
      <line class="hit" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"></line>
      <text x="${midX + 4}" y="${midY - 10}">${e.id}</text>
    </g>`;
  });

  // asset boxes
  let nodes = "";
  ASSETS.forEach(a => {
    const p = POS[a.id];
    const active = sel.from === a.id || sel.to === a.id;
    const words = a.name.split(" ");
    const line1 = words.slice(0, 2).join(" ");
    const line2 = words.slice(2).join(" ");
    nodes += `<g class="node ${active ? "active" : ""}" data-node="${a.id}">
      <rect x="${p.x - 66}" y="${p.y - 28}" width="132" height="56" rx="8"></rect>
      <text x="${p.x}" y="${p.y - 6}">${line1}</text>
      <text x="${p.x}" y="${p.y + 9}">${line2}</text>
      <text class="sub" x="${p.x}" y="${p.y + 22}">${a.short}</text>
    </g>`;
  });

  // table for screen readers and keyboard users
  let rows = "";
  EDGES.forEach(e => {
    rows += `<tr><td>${e.id}</td><td>${getAsset(e.from).name}</td><td>${getAsset(e.to).name}</td><td>${e.meaning}</td>
      <td><button class="btn small outline" data-edge-select="${e.id}">Inspect</button></td></tr>`;
  });

  return `
    <div class="page-head">
      <div><h2>Railway Dependency Map</h2><p class="muted small">Select a railway component or an arrow to see the actual meaning of that relationship.</p></div>
      <span class="pill">6 assets · 6 functional links</span>
    </div>
    <div class="graph-layout">
      <div class="card asset-list">
        <h3>Reference assets</h3>
        ${list}
        <div class="note small">All propagation rules are proposed and disabled in strict mode unless independently validated. Lines show functional relationships, not observed compromises.</div>
      </div>

      <div class="graph-box">
        <svg viewBox="0 0 720 320" width="100%" role="img" aria-label="Dependency graph of the six railway assets">
          <defs>
            <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
              <path d="M0,0 L10,5 L0,10 z" fill="#8fa9ba"></path>
            </marker>
          </defs>
          ${lines}
          ${nodes}
        </svg>
        <p class="tiny muted">— Functional dependency (provider → dependent) · Proposed propagation rule ≠ validated effect</p>
      </div>

      <div class="card">
        <p class="kicker small">Relationship inspector</p>
        <h3>${sel.id} · ${getAsset(sel.from).name} → ${getAsset(sel.to).name}</h3>
        ${field("Provider", getAsset(sel.from).name)}
        ${field("Dependent", getAsset(sel.to).name)}
        ${field("Dependency meaning", sel.meaning)}
        ${field("Evidence basis", sel.source)}
        ${field("Document status", "Documented functional link")}
        ${field("Impact propagation rule", "Proposed; not operationally validated")}
        <button class="btn primary" data-action="edge-evidence">View evidence explanation →</button>
      </div>
    </div>

    <div class="card mt">
      <h3>▤ Accessible relationship list</h3>
      <table>
        <tr><th>Edge</th><th>Provider</th><th>Dependent</th><th>Meaning</th><th>Inspect</th></tr>
        ${rows}
      </table>
    </div>`;
}

function communicationsPage() {
  setTitle("Railway Communications", "Inspect documented communication services and the indicators available to the research system");
  const s = SERVICES.find(x => x.id === state.service);

  let cards = "";
  SERVICES.forEach(x => {
    cards += `<div class="card ${x.id === state.service ? "selected" : ""}">
      <div style="font-size:22px">◉</div>
      <h3 class="mt">${x.name}</h3>
      <p class="muted small">${x.kind}</p>
      <p class="muted small">Reference model only</p>
      <button class="link-btn mt" data-service="${x.id}">Inspect service →</button>
    </div>`;
  });

  return `
    <div class="page-head">
      <div><h2>Communications</h2><p class="muted small">Reference-service visibility, not live GSM-R telemetry or a message interception console.</p></div>
      <span class="tag amber">No live communication feed</span>
    </div>
    <div class="grid cols-3">${cards}</div>

    <div class="split mt">
      <div class="card">
        <h3>Communication relationships</h3>
        <p class="muted small">These directional relationships describe functional information exchange in the reference model, not actual network traffic.</p>
        <div class="chain">
          <div class="box">◉<br>Railway Radio Network</div><span>↔</span>
          <div class="box">▤<br>Radio Block Centre</div><span>↔</span>
          <div class="box">🚆<br>On-board ETCS</div>
        </div>
        <div class="note">PacketLoss and Latency can be read from STSRS records, but those columns alone do not demonstrate physical GSM-R outages or functional train impacts.</div>
      </div>
      <div class="card">
        <p class="kicker small">Selected reference service</p>
        <h3>${s.name}</h3>
        ${field("Service type", s.kind)}
        ${field("Related reference assets", s.assets)}
        ${field("Available indicators / expected observations", s.indicators)}
        ${field("Evidence / source", s.source)}
        ${field("Current data status", "No live telemetry; backend integration required")}
        <button class="btn primary" data-action="measure">What can we actually measure? →</button>
      </div>
    </div>`;
}

function archivePage() {
  setTitle("Analysis Archive", "Review retained historical runs without changing their original results");

  let list = "";
  ARCHIVE.forEach(s => {
    list += `<div class="card ${state.snapshot === s.id ? "selected" : ""}" style="margin-bottom:12px">
      <div class="page-head" style="margin:0"><h3>▣ ${s.event} · ${s.title}</h3><span class="tag purple">Experimental</span></div>
      <p class="tiny muted">Created ${s.created} · demo artifact</p>
      <p class="small mt">${s.note}</p>
      <button class="btn small outline mt" data-snapshot="${s.id}">Inspect archived run →</button>
    </div>`;
  });

  let detail = `<h3>Choose an archived analysis</h3>
    <p class="muted small">Selecting an archive item shows its original model context, mapping status, and restrictions. A future backend must store versions that cannot be edited.</p>
    <div class="empty mt">No archive snapshot selected yet</div>`;

  if (state.snapshot) {
    const s = ARCHIVE.find(x => x.id === state.snapshot);
    const ev = getEvent(s.event);
    detail = `<p class="kicker small">Archived snapshot · ${s.id}</p>
      <h3>${s.event} · ${s.title}</h3>
      ${field("Source record", ev.dataset + " · " + ev.record)}
      ${field("Model version", "Not available — no trained model connected yet")}
      ${field("Graph / rule version", "Graph v1 (E01–E06) · Rules v1 (R01–R06, proposed)")}
      ${field("Mapping decision", "Scenario-assumed: " + getAsset(ev.asset).name)}
      ${field("Limitations", "Experimental paths only; no independent observation attached")}
      <button class="btn primary" data-go="#/events/${ev.id}">Open analysis details →</button>`;
  }

  return `
    <div class="page-head">
      <div><h2>Archive</h2><p class="muted small">Versioned saved analysis snapshots; separate from the reports generated from those snapshots.</p></div>
      <span class="pill">${ARCHIVE.length} demo archived snapshots</span>
    </div>
    <div class="split">
      <div>${list}</div>
      <div class="card">${detail}</div>
    </div>`;
}

function reportsPage() {
  setTitle("Analysis Reports", "Structured summaries of previous research analyses and their limitations");

  let rows = "";
  REPORTS.forEach(r => {
    rows += `<tr><td>${r.id}</td><td>${r.event}</td><td>${r.title}</td>
      <td><button class="btn small outline" data-report="${r.id}">View Report</button></td></tr>`;
  });

  let preview = `<h3>Select a report to preview</h3>
    <p class="muted small">The report opens in this panel with documented provenance and a clear experimental-status notice.</p>
    <div class="empty mt">Choose "View Report" in the list</div>`;

  if (state.report) {
    const r = REPORTS.find(x => x.id === state.report);
    const ev = getEvent(r.event);
    let paths = "";
    ev.paths.forEach(p => { paths += `<li>${p.edge}: ${p.path} (${p.effect})</li>`; });

    preview = `<p class="kicker small">Report preview · ${r.id}</p>
      <h3>${r.title}</h3>
      <div class="note purple">Demonstration report. Experimental analysis, not a validated impact.</div>
      ${field("Detection", ev.type + " · " + ev.dataset + " · " + ev.record)}
      ${field("Mapping", "Scenario-assumed: " + getAsset(ev.asset).name)}
      ${field("Initial effect", ev.effect)}
      <div class="field"><div class="label">Conditional effects (experimental)</div><ul class="small">${paths}</ul></div>
      ${field("Evidence", "Edges E03 and E04 — European Commission ERTMS page; SUBSET-091 Fig. 2")}
      ${field("Versions", "Graph v1 · Rules v1 · Model: not connected")}
      ${field("Limitations", "No independent simulator observation; mapping assumed by scenario")}
      <button class="btn primary" data-action="download">Download demo report JSON</button>
      <button class="btn" data-go="#/events/${ev.id}">Review incident</button>`;
  }

  return `
    <div class="page-head">
      <div><h2>Reports</h2><p class="muted small">Summarize the event, mapped asset, possible dependency paths, evidence and limitations.</p></div>
      <span class="pill">${REPORTS.length} demo report records</span>
    </div>
    <div class="split">
      <div class="card">
        <h3>▧ Available reports</h3>
        <table><tr><th>Report</th><th>Linked event</th><th>Title</th><th>Action</th></tr>${rows}</table>
      </div>
      <div class="card">${preview}</div>
    </div>`;
}

function evaluationPage() {
  setTitle("Results & Evaluation", "Separate model classification, scenario outcomes, and impact validation");
  const isDos = state.scenario === "dos";
  const name = isDos ? "DoS" : "RF Jamming";

  return `
    <div class="page-head">
      <div><h2>Results & Evaluation</h2><p class="muted small">Academic evaluation presented without exposing experimental settings to end users.</p></div>
      <span class="pill">Research evidence</span>
    </div>
    <div class="split">
      <div class="card">
        <h3>Reference scenarios</h3>
        <p class="muted small">Select a predefined scenario result. These are references, not user-generated attack controls.</p>
        <div class="grid cols-2 mt">
          <button class="card ${isDos ? "selected" : ""}" style="text-align:left;color:inherit;cursor:pointer" data-scenario="dos">
            <div style="font-size:22px">⬡</div><h3 class="mt">Denial-of-Service (DoS)</h3>
            <p class="muted small">Control communications disruption</p>
            <span class="tag ${isDos ? "teal" : "grey"}">${isDos ? "Selected" : "Reference"}</span>
          </button>
          <button class="card ${!isDos ? "selected" : ""}" style="text-align:left;color:inherit;cursor:pointer" data-scenario="jam">
            <div style="font-size:22px">◉</div><h3 class="mt">RF Jamming</h3>
            <p class="muted small">Train-to-ground radio degradation</p>
            <span class="tag ${!isDos ? "teal" : "grey"}">${!isDos ? "Selected" : "Reference"}</span>
          </button>
        </div>

        <div class="card mt" style="background:var(--card2)">
          <h3>${name} · evaluation readiness</h3>
          <div class="grid cols-2">
            <div class="box">${field("Detection example", "STSRS / " + name)}</div>
            <div class="box">${field("Mapping status", "Scenario assumed — demo only")}</div>
            <div class="box">${field("Potential impact", "Experimental conditional path (E03, E04)")}</div>
            <div class="box">${field("Independent observation", "Not supplied")}</div>
          </div>
          <div class="note purple">The research contribution requires comparison against independent simulator observations. Since none are attached to this prototype, impact accuracy is not shown.</div>
        </div>
      </div>

      <div>
        <div class="card">
          <h3>▥ Model evaluation</h3>
          <p class="muted small">Final metrics belong here only after clean held-out evaluation and leakage review by Raghad/Aryam.</p>
          ${field("Metric provenance", '<span class="tag amber">Pending</span>')}
          <div class="note">No fabricated accuracy, F1, or confusion matrix appears in this visual prototype.</div>
        </div>
        <div class="card mt">
          <h3>⊞ Independent impact assessment</h3>
          ${field("Baseline", "Direct-connection baseline: definition documented; run results pending")}
          ${field("RailShield comparison", "Conditional dependency analysis requires independent ground truth")}
          ${field("Outcome", "Not evaluated")}
          <button class="btn primary" data-action="why-accuracy">Why is impact accuracy unavailable? →</button>
        </div>
      </div>
    </div>`;
}

// ---------- page switching ----------

const pages = {
  overview: overviewPage,
  events: eventsPage,
  assets: assetsPage,
  graph: graphPage,
  communications: communicationsPage,
  archive: archivePage,
  reports: reportsPage,
  evaluation: evaluationPage
};

function showPage() {
  const parts = location.hash.replace("#/", "").split("/");
  let page = parts[0] || "overview";

  // not logged in -> show login
  if (!userName) {
    document.getElementById("app").classList.add("hidden");
    document.getElementById("login-page").classList.remove("hidden");
    return;
  }
  document.getElementById("login-page").classList.add("hidden");
  document.getElementById("app").classList.remove("hidden");

  if (page === "login") page = "overview";

  let html;
  if (page === "events" && parts[1]) {
    html = analysisPage(decodeURIComponent(parts[1]));
  } else if (pages[page]) {
    html = pages[page]();
  } else {
    setTitle("Page not found", "");
    html = '<div class="empty">This page does not exist. <button class="link-btn" data-go="#/overview">Go to Overview</button></div>';
  }
  content.innerHTML = html;

  // highlight sidebar link
  document.querySelectorAll("#nav a").forEach(a => {
    a.classList.toggle("active", a.dataset.page === page);
  });

  // events page: fill the search box and listen for typing
  const search = document.getElementById("search");
  if (search) {
    search.value = state.search;
    search.addEventListener("input", function () {
      state.search = search.value;
      showPage();
      const box = document.getElementById("search");
      box.focus();
      box.setSelectionRange(box.value.length, box.value.length);
    });
    document.getElementById("type-filter").addEventListener("change", function (e) {
      state.typeFilter = e.target.value;
      showPage();
    });
  }

  // scroll to the asset detail panel if it is open
  if (page === "assets" && state.asset) {
    document.getElementById("asset-detail").scrollIntoView({ behavior: "smooth" });
  }
}

window.addEventListener("hashchange", showPage);

// ---------- clicks on page content ----------

content.addEventListener("click", function (e) {
  const el = e.target.closest("[data-go], [data-asset], [data-edge], [data-edge-select], [data-node], [data-service], [data-snapshot], [data-report], [data-scenario], [data-action]");
  if (!el) return;

  if (el.dataset.go) {
    location.hash = el.dataset.go;
    return;
  }

  if (el.dataset.asset) {
    state.asset = el.dataset.asset;
    if (location.hash === "#/assets") showPage();
    else location.hash = "#/assets";
    return;
  }

  if (el.dataset.edge) {
    state.edge = el.dataset.edge;
    if (location.hash === "#/graph") showPage();
    else location.hash = "#/graph";
    return;
  }

  if (el.dataset.edgeSelect) {
    state.edge = el.dataset.edgeSelect;
    showPage();
    return;
  }

  if (el.dataset.node) {
    // pick the first relationship that involves this asset
    const id = el.dataset.node;
    const edge = EDGES.find(x => x.from === id) || EDGES.find(x => x.to === id);
    state.edge = edge.id;
    showPage();
    return;
  }

  if (el.dataset.service) { state.service = el.dataset.service; showPage(); return; }
  if (el.dataset.snapshot) { state.snapshot = el.dataset.snapshot; showPage(); return; }
  if (el.dataset.report) { state.report = el.dataset.report; showPage(); return; }
  if (el.dataset.scenario) { state.scenario = el.dataset.scenario; showPage(); return; }

  handleAction(el.dataset.action);
});

// keyboard: Enter on a graph arrow selects it
content.addEventListener("keydown", function (e) {
  if (e.key === "Enter" && e.target.dataset && e.target.dataset.edgeSelect) {
    state.edge = e.target.dataset.edgeSelect;
    showPage();
  }
});

function handleAction(action) {
  if (action === "clear-filters") {
    state.search = "";
    state.typeFilter = "All";
    showPage();
  }

  if (action === "close-asset") {
    state.asset = null;
    showPage();
  }

  if (action === "evidence") {
    openModal("Source evidence & limitations",
      "<p>Asset functions and dependencies come from the team asset register (SUBSET-091, SUBSET-054, ENISA, European Commission ERTMS page) and Ahad's dependency edges E01–E06.</p>" +
      "<p>Impact paths come from proposed propagation rules that are disabled in strict mode. They describe what could happen if the stated conditions hold, not what was observed.</p>" +
      "<p>Mapping from dataset identifiers (e.g. STSRS TrainID, SCADANet IP) to a railway asset is not documented by any source, so it is either scenario-assumed or unresolved.</p>");
  }

  if (action === "edge-evidence") {
    const ed = getEdge(state.edge);
    openModal(ed.id + " evidence explanation",
      `<p><strong>Relationship:</strong> ${getAsset(ed.to).name} depends on a service from ${getAsset(ed.from).name}: ${ed.meaning}.</p>` +
      `<p><strong>Source:</strong> ${ed.source}.</p>` +
      "<p>A documented relationship shows that the two assets exchange this service. It does not prove that an attack on the provider will affect the dependent. That needs a propagation rule plus independent observation.</p>");
  }

  if (action === "measure") {
    openModal("What can we actually measure?",
      "<p><strong>From STSRS (simulated):</strong> PacketLoss, Latency, Speed and Overlap fields change during the simulated DoS, jamming and replay attacks (STSRS Table 2).</p>" +
      "<p><strong>Not available:</strong> real GSM-R operational measurements. STSRS models a simulated TCP/IP and RF channel, not a GSM-R network.</p>" +
      "<p><strong>In real ETCS (reference only):</strong> after radio loss the driver display shows a connection-lost symbol after 45 s; the train reacts only when the configured time limit (T_NVCONTACT) expires (ERA OPE guide p. 106).</p>");
  }

  if (action === "why-accuracy") {
    openModal("Why is impact accuracy unavailable?",
      "<p>Impact accuracy means comparing RailShield's predicted affected assets with effects recorded by an independent simulator for the same scenario.</p>" +
      "<p>No independent simulator observations are attached to this prototype yet, so any accuracy number would be invented. It will appear here once the scenario simulation is run.</p>");
  }

  if (action === "download") {
    downloadReport();
  }
}

function downloadReport() {
  const r = REPORTS.find(x => x.id === state.report);
  const ev = getEvent(r.event);
  const data = {
    warning: "DEMONSTRATION FIXTURE - not a real analysis and not a final PDF report",
    report_id: r.id,
    event_id: ev.id,
    source_dataset: ev.dataset,
    source_record_id: ev.record,
    prediction: { label: ev.type, confidence: null },
    mapping: { status: "scenario_assumed", asset_id: ev.asset },
    initial_effect: { status: "qualified_for_scenario", type: ev.effect },
    impact: { status: "experimental", paths: ev.paths },
    observations: { status: "not_available" },
    versions: { graph: "v1", rules: "v1", model: null }
  };

  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = r.id + "-demo.json";
  link.click();
  setTimeout(function () { URL.revokeObjectURL(link.href); }, 1000);
}

// ---------- popup ----------

document.getElementById("modal-close").addEventListener("click", closeModal);
document.getElementById("modal").addEventListener("click", function (e) {
  if (e.target.id === "modal") closeModal();
});
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape") closeModal();
});

// start
showPage();
