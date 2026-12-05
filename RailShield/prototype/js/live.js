// RailShield — real results pages
// Uses the team results in results.js. The theme, data.js and the original helpers in app.js stay as they are.
// Pages follow the proposal (§5.5 dashboard and §6 evaluation):
//   Overview · Security Events (+ incident analysis) · Railway Assets · Dependency Map · Scenarios & Evaluation · Model Results
// Live file upload needs the backend (next step), so it is shown as "not connected yet".


// ---------- icons: one clear line-icon set (same colours as the theme) ----------
// The old symbols (⛬ ⬡ ▥ …) are not in every font, so some showed as small dots or boxes.

const ICON_PATHS = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  shield: '<path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="M12 8v5M12 16.5h.01"/>',
  train: '<rect x="5" y="3" width="14" height="13" rx="3"/><path d="M5 10h14M9 13.2h.01M15 13.2h.01M8 21l2-5M16 21l-2-5"/>',
  network: '<circle cx="12" cy="5" r="2.5"/><circle cx="5" cy="19" r="2.5"/><circle cx="19" cy="19" r="2.5"/><path d="M10.8 7.2L6.2 16.8M13.2 7.2l4.6 9.6M7.5 19h9"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  chart: '<path d="M4 20h16"/><rect x="6" y="11" width="3" height="7"/><rect x="11" y="6" width="3" height="12"/><rect x="16" y="9" width="3" height="9"/>',
  report: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6M9 9h2"/>',
  archive: '<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9M10 13h4"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>',
  pin: '<path d="M12 21s-6-5.6-6-11a6 6 0 0 1 12 0c0 5.4-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/>',
  flag: '<path d="M5 21V4h11l-2 4 2 4H5"/>',
  upload: '<path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>',
  download: '<path d="M12 4v12M7 11l5 5 5-5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>',
  entry: '<path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M10 8l4 4-4 4M14 12H4"/>',
  scan: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  alert: '<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5h.01"/>',
  impact: '<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',
  printer: '<path d="M7 8V3h10v5"/><rect x="3" y="8" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>',
  flask: '<path d="M9 3h6M10 3v6L5 19a1 1 0 0 0 .9 1.5h12.2A1 1 0 0 0 19 19l-5-10V3M7.5 15h9"/>',
  database: '<ellipse cx="12" cy="5.5" rx="7" ry="2.5"/><path d="M5 5.5v13c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-13M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5h.01"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  monitor: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  server: '<rect x="4" y="3" width="16" height="7" rx="1.5"/><rect x="4" y="14" width="16" height="7" rx="1.5"/><path d="M8 6.5h.01M8 17.5h.01"/>',
  radio: '<path d="M12 10v11M8 21h8"/><circle cx="12" cy="8" r="2"/><path d="M7.8 4.8a6 6 0 0 0 0 6.4M16.2 4.8a6 6 0 0 1 0 6.4M5 2.5a10 10 0 0 0 0 11M19 2.5a10 10 0 0 1 0 11"/>',
  rails: '<path d="M8 3L6 21M16 3l2 18M6.6 7h10.8M6.1 12h11.8M5.6 17h12.8"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z"/>'
};

function ic(name) {
  return `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICON_PATHS[name]}</svg>`;
}

// ---------- graph v3: IT asset A07 and the STSRS scenario edge E07 ----------

ASSETS.push({
  id: "A07",
  name: "Railway IT Services",
  short: "IT services",
  tag: "Office / business IT",
  icon: "▢",
  summary: "Business and passenger-facing IT services (web and data). Not safety-related.",
  func: "Hosts business and passenger-facing services such as web applications and data services. It is not part of train control.",
  zone: "Office / business IT zone (ENISA: should not talk directly to OT zones)",
  inputs: "User and system requests over HTTP / TCP-IP",
  outputs: "Web pages, data and business services",
  ids: "SCADANet victim web server 192.168.119.141 (lab analogue, SCADANet paper Table 6)",
  threats: "Flooding (T0814), SQL injection (T0819), data exfiltration (T0882) — RS-THREAT:26–28",
  edges: [],
  evidence: "RailShield proposal §5.2; ENISA Zoning and Conduits (2022) pp.15, 25, 27; SCADANet paper Table 6"
});

EDGES.push({
  id: "E07", from: "A01", to: "A05", scenario: true,
  meaning: "Train supervision service in the STSRS scenario (the control centre manages the train)",
  source: "STSRS paper Table 4 (ControlCentreID: unit managing the train); AssetRegisterV2 A01"
});
getAsset("A01").edges.push("E07");
getAsset("A05").edges.push("E07");
POS.A07 = { x: 630, y: 285 };

// one clear icon per asset
const ASSET_ICONS = { A01: "monitor", A02: "lock", A03: "server", A04: "radio", A05: "train", A06: "rails", A07: "globe" };
ASSETS.forEach(a => { a.icon = ic(ASSET_ICONS[a.id]); });

// propagation rules v3 (dependency graph notebook, Section 17)
const RULES = [
  { id: "R01", edge: "E01", needs: "track_clearance_verification_unavailable", gives: "route_status_information_unavailable", source: "Rail Baltica §4.1–4.2" },
  { id: "R02", edge: "E02", needs: "central_route_command_service_unavailable", gives: "central_route_setting_commands_unavailable", source: "Rail Baltica §4.1, §9.7" },
  { id: "R03", edge: "E03", needs: "communication_unavailable", gives: "radio_communication_unavailable", source: "SUBSET-026-3 §3.5.4" },
  { id: "R04", edge: "E04", needs: "communication_unavailable", gives: "radio_communication_unavailable", source: "SUBSET-026-3 §3.16.3.4" },
  { id: "R05", edge: "E05", needs: "movement_authority_delivery_unavailable", gives: "new_movement_authority_unavailable", source: "SUBSET-026-2 §2.6.6" },
  { id: "R06", edge: "E06", needs: "occupancy_information_unavailable", gives: "track_clearance_verification_unavailable", source: "Rail Baltica §4.1–4.2" },
  { id: "R08", edge: "E07", needs: "train_supervision_degraded", gives: "train_supervision_messages_delayed_or_lost", source: "STSRS paper Table 4; AssetRegisterV2 A01" },
  { id: "R09", edge: "E04", needs: "communication_degraded", gives: "safe_radio_messages_delayed_or_lost", source: "SUBSET-026-3 §3.16.3.4; ERA Subset-093" },
  { id: "R10", edge: "E03", needs: "communication_degraded", gives: "safe_radio_messages_delayed_or_lost", source: "SUBSET-026-3 §3.16.3.4; ERA Subset-093" }
];

// ---------- helpers ----------

function fmt(n) { return Number(n).toLocaleString("en-US"); }

function pct(x) {
  if (x === null || x === undefined || x === "") return "—";
  return (Number(x) * 100).toFixed(2) + "%";
}

function esc(text) {
  return String(text === undefined || text === null ? "" : text).replace(/[<>&"]/g, c => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" }[c]));
}

function nice(text) { return esc(text).replace(/_/g, " "); }

function assetName(id) {
  const a = getAsset(id);
  return a ? a.name : (id || "—");
}

function rsEvent(id) { return RS.events.find(e => e.id === id); }
function impactFor(requestId) { return RS.impact.find(r => r.request_id === requestId); }
function requestFor(requestId) { return RS.requests.find(r => r.request_id === requestId); }

function evidenceRow(id) {
  return RS.evidence.find(e => e.evidence_id === id) || RS.registry.network_evidence.find(e => e.evidence_id === id);
}

const STATUS_TAGS = {
  mapped: ["teal", "Mapped"],
  out_of_scope: ["grey", "Out of scope"],
  not_applicable: ["grey", "Not needed"],
  qualified_observed: ["teal", "Observed effect"],
  qualified_inferred: ["purple", "Inferred effect"],
  potential_only: ["amber", "Potential only"],
  no_functional_effect: ["grey", "No functional effect"],
  potential_impact: ["red", "Potential impact"],
  contained: ["teal", "Contained in its zone"],
  no_supported_propagation: ["amber", "No documented rule"]
};

const STATUS_HELP = {
  qualified_observed: "Effect measured in a published simulation of the same attack type",
  qualified_inferred: "Effect follows from the attack technique (MITRE ATT&CK for ICS); not measured",
  potential_only: "Possible effect, not established",
  no_functional_effect: "Reconnaissance: gathers information, does not change a function",
  potential_impact: "At least one documented path to a dependent asset",
  contained: "The asset has no documented link to other assets",
  no_supported_propagation: "Links exist, but no documented rule for this effect"
};

function statusTag(status) {
  const t = STATUS_TAGS[status] || ["grey", status || "—"];
  return `<span class="tag ${t[0]}" title="${esc(STATUS_HELP[status] || "")}">${t[1]}</span>`;
}

function attackTag(type) {
  let color = "purple";
  if (/dos|flood/i.test(type)) color = "red";
  if (/jamming|scan/i.test(type)) color = "amber";
  if (/normal/i.test(type)) color = "grey";
  return `<span class="tag ${color}">${esc(type)}</span>`;
}

function evidenceList(ids) {
  if (!ids) return "—";
  return ids.split(";").filter(x => x).map(id => `<button class="link-btn" data-rs-evidence="${esc(id)}">${esc(id)}</button>`).join(" · ");
}

function liveStat(icon, label, number, note) {
  return `<div class="card stat">
    <div class="icon">${icon}</div>
    <div><div class="small">${label}</div><div class="num">${number}</div><div class="tiny muted">${note}</div></div>
  </div>`;
}

// events that reach an asset (all events, from the summary counts)
function eventsOnAsset(id) {
  return (RS.summary.STSRS.assets[id] || 0) + (RS.summary.SCADANet.assets[id] || 0);
}

// events whose potential impact reaches an asset through a documented path
function reachedEvents(id) {
  return RS.impact.filter(r => r.potentially_affected_assets.includes(id)).reduce((n, r) => n + r.event_count, 0);
}

function assetCounts(id) {
  const direct = eventsOnAsset(id), reached = reachedEvents(id);
  if (!direct && !reached) return "no events in the current data";
  return (direct ? fmt(direct) + " attacked" : "") + (direct && reached ? " · " : "") + (reached ? fmt(reached) + " potentially affected" : "");
}

// edges used by the paths of one impact result, e.g. "A04 -> A05 via R09"
function pathEdges(imp) {
  const out = [];
  (imp ? imp.paths : []).forEach(p => {
    const nodes = p.split(" via ")[0].split(" -> ");
    for (let i = 0; i < nodes.length - 1; i++) {
      const e = EDGES.find(x => x.from === nodes[i] && x.to === nodes[i + 1]);
      if (e) out.push(e.id);
    }
  });
  return out;
}

const total = {
  events: RS.summary.SCADANet.events + RS.summary.STSRS.events,
  attacks: RS.summary.SCADANet.attacks + RS.summary.STSRS.attacks,
  mapped: (RS.summary.SCADANet.mapping.mapped || 0) + (RS.summary.STSRS.mapping.mapped || 0),
  outOfScope: (RS.summary.SCADANet.mapping.out_of_scope || 0) + (RS.summary.STSRS.mapping.out_of_scope || 0),
  inRequests: RS.summary.SCADANet.in_requests + RS.summary.STSRS.in_requests
};

// ---------- dependency graph drawing (used on several pages) ----------
// opts: target (amber), affected (red list), baseline (dotted list), redEdges, selectedEdge, clickable

function drawGraph(opts) {
  const o = Object.assign({ target: null, affected: [], baseline: [], redEdges: [], selectedEdge: null, clickable: true }, opts);
  let lines = "";
  EDGES.forEach(e => {
    const a = POS[e.from], b = POS[e.to];
    const dx = b.x - a.x, dy = b.y - a.y;
    const len = Math.sqrt(dx * dx + dy * dy);
    const shrink = Math.abs(dx) > Math.abs(dy) * 2.5 ? 68 : 34;
    const x2 = b.x - dx / len * shrink, y2 = b.y - dy / len * shrink;
    // label at 25% of the long scenario edge, so it does not cover E03
    const t = e.id === "E07" ? 0.25 : 0.5;
    const lx = a.x + dx * t, ly = a.y + dy * t;
    const red = o.redEdges.includes(e.id);
    lines += `<g class="edge ${e.id === o.selectedEdge ? "active" : ""}" ${o.clickable ? `data-edge-select="${e.id}" tabindex="0" role="button"` : ""} aria-label="${e.id}">
      <line x1="${a.x}" y1="${a.y}" x2="${x2}" y2="${y2}" marker-end="url(#arrow)" ${e.scenario ? 'stroke-dasharray="6 4"' : ""} ${red ? 'style="stroke:var(--red);stroke-width:3"' : ""}></line>
      <line class="hit" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"></line>
      <text x="${lx + 4}" y="${ly - 8}">${e.id}</text>
    </g>`;
  });

  let nodes = "";
  ASSETS.forEach(a => {
    const p = POS[a.id];
    const words = a.name.split(" ");
    let style = "";
    if (a.id === o.target) style = 'style="stroke:var(--amber);stroke-width:3"';
    else if (o.affected.includes(a.id)) style = 'style="stroke:var(--red);stroke-width:3"';
    else if (o.baseline.includes(a.id)) style = 'style="stroke:var(--text2);stroke-width:2;stroke-dasharray:4 3"';
    const sel = getEdge(o.selectedEdge);
    const active = sel && (sel.from === a.id || sel.to === a.id);
    nodes += `<g class="node ${active ? "active" : ""}" ${o.clickable ? `data-node="${a.id}"` : ""}>
      <rect x="${p.x - 66}" y="${p.y - 28}" width="132" height="56" rx="8" ${style}></rect>
      <text x="${p.x}" y="${p.y - 6}">${words.slice(0, 2).join(" ")}</text>
      <text x="${p.x}" y="${p.y + 9}">${words.slice(2).join(" ")}</text>
      <text class="sub" x="${p.x}" y="${p.y + 22}">${a.short}</text>
    </g>`;
  });

  return `<svg viewBox="0 0 720 330" width="100%" role="img" aria-label="Railway dependency graph">
    <defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#8fa9ba"></path></marker></defs>
    ${lines}${nodes}
  </svg>`;
}

const LEGEND = `<p class="tiny muted">Amber: attacked asset · Red: potentially affected (documented rule) · Dotted: direct-connection baseline only · Dashed arrow: STSRS scenario edge</p>`;

// ---------- Overview ----------

pages.overview = function () {
  setTitle("RailShield — Security Overview", "Results of the full pipeline on the two datasets");

  let rows = "";
  ["STSRS-8000002", "STSRS-8000001", ...RS.events.filter(e => e.dataset === "SCADANet" && e.request).map(e => e.id)].slice(0, 6).forEach(id => {
    const ev = rsEvent(id);
    if (!ev) return;
    rows += `<tr>
      <td><strong>${esc(ev.id)}</strong></td>
      <td>${attackTag(ev.predicted)}</td>
      <td>${assetName(ev.asset)}</td>
      <td>${statusTag(ev.effect_status)}</td>
      <td><button class="btn small outline" data-go="#/events/${ev.id}">Open Analysis →</button></td>
    </tr>`;
  });

  let assetCards = "";
  ASSETS.forEach(a => {
    assetCards += `<button class="asset-mini" data-asset="${a.id}">
      <span class="icon">${a.icon}</span>${a.name}<br><span class="muted small">${a.short} · ${assetCounts(a.id)}</span>
    </button>`;
  });

  return `
    <div class="hero">
      <p class="kicker small">Detection → entry point → asset → effect → potential impact</p>
      <h2>Railway security, clearly explained.</h2>
      <p class="muted">All numbers come from the team notebooks run on the SCADANet and STSRS test data. Impacts are <strong>potential</strong> impacts with conditions still to verify, not confirmed operational effects.</p>
    </div>

    <div class="grid cols-4">
      ${liveStat(ic("list"), "Analyzed Events", fmt(total.events), "SCADANet 89,356 · STSRS 2,000,000")}
      ${liveStat(ic("shield"), "Detected Attacks", fmt(total.attacks), "Model predictions on the test rows")}
      ${liveStat(ic("pin"), "Mapped to an Asset", fmt(total.mapped), fmt(total.outOfScope) + " outside the lab · 0 unresolved")}
      ${liveStat(ic("network"), "In Impact Analysis", fmt(total.inRequests), RS.impact.length + " asset–effect requests")}
    </div>

    <div class="split mt">
      <div class="card">
        <div class="page-head">
          <h3>${ic("flag")} Example security events</h3>
          <button class="link-btn" data-go="#/events">View All Events →</button>
        </div>
        <table>
          <tr><th>Event</th><th>Attack</th><th>Asset</th><th>Initial effect</th><th>Action</th></tr>
          ${rows}
        </table>
      </div>

      <div class="card steps">
        <h3>How RailShield works</h3>
        <div class="step"><span class="circle">1</span><div><strong>Detect</strong><p class="muted small">The model classifies each record (Random Forest; DL compared)</p></div></div>
        <div class="step"><span class="circle">2</span><div><strong>Entry point</strong><p class="muted small">Which channel the attack used and where it entered</p></div></div>
        <div class="step"><span class="circle">3</span><div><strong>Asset</strong><p class="muted small">Scenario-specific mapping table (proposal §5.3)</p></div></div>
        <div class="step"><span class="circle">4</span><div><strong>Initial effect</strong><p class="muted small">Observed, inferred or potential — with its source</p></div></div>
        <div class="step"><span class="circle">5</span><div><strong>Potential impact</strong><p class="muted small">Documented rules on the dependency graph</p></div></div>
      </div>
    </div>

    <div class="card mt">
      <div class="page-head">
        <h3>${ic("train")} Assets and the attacks that reach them</h3>
        <button class="link-btn" data-go="#/assets">Explore Assets →</button>
      </div>
      <div class="grid cols-6">${assetCards}</div>
    </div>`;
};

// ---------- Security Events ----------

const rsFilter = { search: "", dataset: "All", status: "All" };

pages.events = function () {
  setTitle("Security Events", "Detected events with their entry point, asset and initial effect");

  const search = rsFilter.search.toLowerCase();
  const list = RS.events.filter(ev => {
    const text = (ev.id + " " + ev.predicted + " " + assetName(ev.asset)).toLowerCase();
    return text.includes(search)
      && (rsFilter.dataset === "All" || ev.dataset === rsFilter.dataset)
      && (rsFilter.status === "All" || ev.effect_status === rsFilter.status);
  });

  let rows = "";
  list.forEach(ev => {
    rows += `<tr>
      <td><strong>${esc(ev.id)}</strong></td>
      <td>${esc(ev.dataset)}</td>
      <td>${attackTag(ev.predicted)}</td>
      <td class="small">${esc(ev.actual)}</td>
      <td class="small">${ev.entry ? esc(ev.entry) : "—"}</td>
      <td>${ev.asset ? assetName(ev.asset) : "—"}</td>
      <td>${statusTag(ev.effect_status)}</td>
      <td><button class="btn small outline" data-go="#/events/${ev.id}">Open Analysis →</button></td>
    </tr>`;
  });
  if (list.length === 0) rows = `<tr><td colspan="8"><div class="empty">No events match these filters.</div></td></tr>`;

  const statuses = ["All", ...new Set(RS.events.map(e => e.effect_status))];
  const statusOptions = statuses.map(s => `<option value="${s}" ${s === rsFilter.status ? "selected" : ""}>${s === "All" ? "All effect statuses" : (STATUS_TAGS[s] || [0, s])[1]}</option>`).join("");
  const datasetOptions = ["All", "STSRS", "SCADANet"].map(d => `<option ${d === rsFilter.dataset ? "selected" : ""}>${d}</option>`).join("");

  function countTable(name) {
    const s = RS.summary[name];
    let r = "";
    Object.entries(s.effect).forEach(([k, v]) => { r += `<tr><td>${statusTag(k)}</td><td class="small muted">${STATUS_HELP[k] || (k === "out_of_scope" ? "Target outside the modelled lab network" : "Predicted normal traffic")}</td><td>${fmt(v)}</td></tr>`; });
    return `<div class="card"><h3>${name} · ${fmt(s.events)} events</h3>
      <table><tr><th>Status</th><th>Meaning</th><th>Events</th></tr>${r}</table>
      ${name === "STSRS" ? `<p class="tiny muted mt">${fmt(s.episodes)} attack episodes (consecutive attack records of the same train).</p>` : ""}</div>`;
  }

  return `
    <div class="page-head">
      <div><h2>Security Events</h2><p class="muted small">The table lists ${RS.events.length} real events (a few from every attack, asset and status group). The counts cover all ${fmt(total.events)} events.</p></div>
    </div>

    <div class="grid cols-2">${countTable("STSRS")}${countTable("SCADANet")}</div>

    <div class="card mt">
      <div class="filters">
        <input id="rs-search" type="text" placeholder="Search by event, attack or asset" aria-label="Search events">
        <select id="rs-dataset" aria-label="Dataset">${datasetOptions}</select>
        <select id="rs-status" aria-label="Effect status">${statusOptions}</select>
        <button class="btn" data-rs-action="clear">Clear Filters</button>
      </div>
      <table>
        <tr><th>Event</th><th>Dataset</th><th>Predicted attack</th><th>True label</th><th>Entry point</th><th>Asset</th><th>Initial effect</th><th>Action</th></tr>
        ${rows}
      </table>
    </div>

    <div class="card mt">
      <h3>${ic("upload")} Analyze a new file</h3>
      <p class="muted small">Upload a SCADANet or STSRS CSV file. The model classifies every row and each attack follows the same path as above. A file with labels also shows the accuracy; a wrong file is rejected with the reason.</p>
      <div class="filters">
        <input type="file" accept=".csv" disabled aria-label="CSV file">
        <button class="btn primary" disabled>Analyze file</button>
        <span class="tag amber">Available when the backend is connected</span>
      </div>
    </div>`;
};

// ---------- Incident analysis (one event) ----------

analysisPage = function (id) {
  setTitle("Incident Analysis", "One event from detection to its potential impact, with the evidence for each step");
  const ev = rsEvent(id);
  if (!ev) return `<div class="empty">Event "${esc(id)}" was not found. <button class="link-btn" data-go="#/events">Back to Events</button></div>`;

  const isNormal = ev.mapping === "not_applicable";
  const mapped = ev.mapping === "mapped";
  const imp = ev.request ? impactFor(ev.request) : null;
  const correct = ev.predicted === ev.actual;
  const channel = RS.registry.channels.find(c => c.channel_id === ev.channel) || {};
  const entry = RS.registry.entry_points.find(p => p.entry_point_id === ev.entry) || {};

  let banner = "";
  if (isNormal) banner = '<div class="note">The model predicted normal traffic, so no mapping or impact analysis is needed.</div>';
  else if (!mapped) banner = `<div class="note warn">Out of scope: ${esc(ev.mapping_reason)}.</div>`;
  else banner = '<div class="note purple">The asset comes from the scenario-specific mapping table (proposal §5.3). The impact is potential: the conditions listed below still need to be verified.</div>';

  let source = ev.dataset === "STSRS"
    ? `${field("Train / signal", esc(ev.train) + " · " + esc(ev.signal))}${field("Timestamp", esc(ev.time))}
       ${field("Attack episode", ev.episode ? esc(ev.episode) + " · " + fmt(ev.episode_records) + " records · " + fmt(Math.round(ev.episode_seconds)) + " s" : "—")}`
    : `${field("Source → destination", esc(ev.src) + " → " + esc(ev.dst) + " (" + esc(ev.protocol) + ")")}
       ${field("Victim device (SCADANet Table 6)", nice(ev.victim || "—"))}${field("Capture time", esc(ev.time))}`;

  let impactBox;
  if (imp) {
    impactBox = `
      ${field("Impact status", statusTag(imp.impact_status) + " <span class='tiny muted'>" + esc(STATUS_HELP[imp.impact_status]) + "</span>")}
      ${field("Potentially affected assets", imp.potentially_affected_assets.length ? imp.potentially_affected_assets.map(assetName).join(", ") : "None beyond the attacked asset")}
      <div class="field"><div class="label">Why (path → rule → source)</div><ul class="small">${explainPaths(imp)}</ul></div>
      <div class="field"><div class="label">Conditions still to verify</div><ul class="small">${imp.conditions_to_verify.map(c => `<li>${esc(c)}</li>`).join("") || "<li>None</li>"}</ul></div>
      ${field("Direct-connection baseline would mark", imp.direct_baseline_assets.map(assetName).join(", ") || "Nothing")}`;
  } else {
    impactBox = `<div class="empty">${isNormal ? "Not needed for normal traffic." : (mapped ? "This effect does not start an impact analysis (" + (STATUS_TAGS[ev.effect_status] || [0, ev.effect_status])[1] + ")." : "No impact analysis: the target is outside the modelled environment.")}</div>`;
  }

  return `
    <div class="page-head">
      <div><h2>Analysis — ${esc(ev.id)}</h2><p class="muted small">Real event from the ${esc(ev.dataset)} test data · source row ${fmt(ev.row)}</p></div>
      <div><button class="btn" data-go="#/events">← Back to Events</button> <button class="btn outline" data-rs-download="${esc(ev.id)}">${ic("download")} Download analysis (JSON)</button>${ev.request ? ` <button class="btn outline" data-rs-report="${esc(ev.request)}">${ic("report")} Open report</button>` : ""}</div>
    </div>
    ${banner}

    <div class="grid cols-4 mt">
      ${stageCard(1, "Detection", ev.predicted + (correct ? " (correct)" : " (true: " + ev.actual + ")"), true)}
      ${stageCard(2, "Entry point & asset", mapped ? assetName(ev.asset) : (isNormal ? "Not needed" : "Out of scope"), mapped)}
      ${stageCard(3, "Initial effect", ev.effect ? nice(ev.effect) : "None", !!ev.effect)}
      ${stageCard(4, "Potential impact", imp ? (STATUS_TAGS[imp.impact_status] || [0, ""])[1] : "Not started", !!imp)}
    </div>

    <div class="split mt">
      <div>
        <div class="card">
          <h3>${ic("scan")} Detection</h3>
          <div class="grid cols-2">
            <div class="box">${field("Predicted attack", attackTag(ev.predicted))}</div>
            <div class="box">${field("True label (evaluation only)", esc(ev.actual))}</div>
            <div class="box">${field(ev.dataset === "STSRS" ? "Model confidence" : "Attack probability", ev.score)}</div>
            <div class="box">${field("Model", esc(ev.model))}</div>
          </div>
          ${source}
        </div>
        <div class="card mt">
          <h3>${ic("entry")} Entry point & asset</h3>
          ${mapped ? `<div class="grid cols-2">
            <div class="box">${field("Channel", esc(ev.channel) + " · " + esc(channel.channel_name) + " (" + esc(channel.transport) + ")")}</div>
            <div class="box">${field("Entry point", esc(ev.entry) + " · " + esc(entry.entry_type))}</div>
            <div class="box">${field("Asset", assetName(ev.asset) + " (" + esc(ev.asset) + ")")}</div>
            <div class="box">${field("Asset function", esc((getAsset(ev.asset) || {}).summary))}</div>
          </div>
          ${field("Why this asset", esc(ev.mapping_reason) + " · basis: " + nice(ev.basis))}
          ${field("Mapping evidence", evidenceList(ev.mapping_evidence))}` : `<div class="empty">${esc(ev.mapping_reason)}</div>`}
        </div>
        <div class="card mt"><h3>${ic("impact")} Initial effect and potential impact</h3>
          ${ev.effect ? field("Initial effect on the asset", nice(ev.effect) + " " + statusTag(ev.effect_status)) : field("Initial effect", statusTag(ev.effect_status))}
          ${ev.technique ? field("Attack technique", "MITRE ATT&CK for ICS " + esc(ev.technique)) : ""}
          ${ev.effect_evidence ? field("Effect evidence (" + nice(ev.effect_type) + ")", evidenceList(ev.effect_evidence)) : ""}
          ${impactBox}
        </div>
      </div>

      <div>
        <div class="card">
          <h3>Dependency subgraph</h3>
          ${mapped ? drawGraph({ target: ev.asset, affected: imp ? imp.potentially_affected_assets : [], baseline: imp ? imp.direct_baseline_assets : [], redEdges: pathEdges(imp), clickable: false }) + LEGEND : '<div class="empty">No asset to show.</div>'}
        </div>
        <div class="card mt">
          <h3>Why this result?</h3>
          ${field("Detection", "Model prediction on the raw row")}
          ${field("Mapping rule", mapped ? (ev.dataset === "STSRS" ? "Attack class " + esc(ev.predicted) : "Victim role " + nice(ev.victim)) + " → " + esc(ev.asset) : "—")}
          ${field("Impact method", "Conditional DFS: follow an edge only when its documented rule matches the current effect")}
          <button class="btn primary full" data-action="evidence">Evidence types & limitations →</button>
        </div>
      </div>
    </div>`;
};

function explainPaths(imp) {
  if (!imp.paths.length) return "<li>No documented rule leaves this asset for this effect</li>";
  return imp.paths.map(p => {
    const rule = RULES.find(r => r.id === p.split(" via ")[1]);
    const ends = p.split(" via ")[0].split(" -> ");
    return `<li>${assetName(ends[0])} → ${assetName(ends[ends.length - 1])} · ${rule.id} (${rule.edge}): ${nice(rule.needs)} → ${nice(rule.gives)} · <span class="muted">${esc(rule.source)}</span></li>`;
  }).join("");
}

// ---------- Railway assets: asset + attacks + effects ----------

pages.assets = function () {
  setTitle("Railway Asset Registry", "Each modeled asset, the attacks that reach it, and what they can affect");

  let cards = "";
  ASSETS.forEach(a => {
    cards += `<div class="card asset-card ${state.asset === a.id ? "selected" : ""}">
      <div class="icon">${a.icon}</div>
      <h3>${a.name}</h3>
      <p class="muted small">${a.short} · ${a.tag}</p>
      <p class="small mt">${a.summary}</p>
      <div class="bottom"><span class="pill">${a.id} · ${assetCounts(a.id)}</span><button class="link-btn" data-asset="${a.id}">Explore details →</button></div>
    </div>`;
  });

  let detail = "";
  if (state.asset) {
    const a = getAsset(state.asset);
    const attacks = RS.registry.attack_paths.filter(p => p.asset_id.split("/").map(x => x.trim()).includes(a.id));
    let attackRows = attacks.map(p => `<tr><td>${esc(p.dataset)}</td><td>${attackTag(p.attack_class)}</td><td>${esc(p.mitre_ics_technique)}</td><td>${esc(p.channel_id)}</td><td>${esc(p.entry_point_id)}</td><td class="small">${nice(p.attribution_basis)}</td></tr>`).join("");
    if (!attackRows) attackRows = `<tr><td colspan="6"><div class="empty">No attack in the current datasets reaches this asset directly.</div></td></tr>`;

    const reqs = RS.impact.filter(r => r.target_asset_id === a.id);
    let effectRows = reqs.map(r => `<tr><td>${esc(r.dataset)}</td><td>${nice(r.initial_effect)}</td><td>${fmt(r.event_count)}</td><td>${statusTag(r.impact_status)}</td><td>${r.potentially_affected_assets.map(assetName).join(", ") || "—"}</td></tr>`).join("");
    if (!effectRows) effectRows = `<tr><td colspan="5"><div class="empty">No events in the current datasets start at this asset.</div></td></tr>`;

    const reachedBy = RS.impact.filter(r => r.potentially_affected_assets.includes(a.id));
    const providers = EDGES.filter(e => e.to === a.id).map(e => `${assetName(e.from)} (${e.id})`).join(", ") || "None";
    const dependents = EDGES.filter(e => e.from === a.id).map(e => `${assetName(e.to)} (${e.id})`).join(", ") || "None";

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
          ${field("Source evidence", a.evidence)}
        </div>
        <div class="card">
          <h3>Dependencies</h3>
          ${field("Depends on (providers)", providers)}
          ${field("Used by (dependents)", dependents)}
          ${field("Can be affected through another asset", reachedBy.length ? reachedBy.map(r => esc(r.request_id) + " (" + fmt(r.event_count) + " events)").join("<br>") : "Not in the current results")}
          ${field("Threat mechanisms (register)", a.threats)}
          ${a.edges.length ? `<button class="btn primary mt" data-edge="${a.edges[0]}">View in dependency map →</button>` : ""}
        </div>
      </div>
      <div class="card mt">
        <h3>${ic("shield")} Attacks that reach this asset</h3>
        <table><tr><th>Dataset</th><th>Attack</th><th>Technique</th><th>Channel</th><th>Entry point</th><th>Basis</th></tr>${attackRows}</table>
      </div>
      <div class="card mt">
        <h3>${ic("impact")} Initial effects on this asset and their potential impact</h3>
        <table><tr><th>Dataset</th><th>Initial effect</th><th>Events</th><th>Impact status</th><th>Potentially affected</th></tr>${effectRows}</table>
      </div>
    </div>`;
  }

  return `
    <div class="page-head">
      <div><h2>Railway Assets</h2><p class="muted small">Six ETCS Level 2 reference assets from the team register, plus A07 for the IT systems listed in proposal §5.2.</p></div>
      <span class="pill">${ASSETS.length} modeled assets</span>
    </div>
    <div class="grid cols-3">${cards}</div>
    ${detail}`;
};

// ---------- Dependency map ----------

const overlay = { request: null };

pages.graph = function () {
  setTitle("Dependency Map", "Documented functional dependencies and the rules that let an effect move between assets");
  const sel = getEdge(state.edge) || EDGES[0];
  const imp = overlay.request ? impactFor(overlay.request) : null;

  let list = "";
  ASSETS.forEach(a => {
    const active = sel.from === a.id || sel.to === a.id;
    list += `<button class="btn ${active ? "active" : ""}" data-node="${a.id}">${a.icon} ${a.name}</button>`;
  });

  let rows = "";
  EDGES.forEach(e => {
    rows += `<tr><td>${e.id}</td><td>${assetName(e.from)}</td><td>${assetName(e.to)}</td><td>${e.meaning}${e.scenario ? ' <span class="tag purple">STSRS scenario</span>' : ""}</td>
      <td class="small">${e.source}</td><td class="small">${RULES.filter(r => r.edge === e.id).map(r => r.id).join(", ") || "—"}</td>
      <td><button class="btn small outline" data-edge-select="${e.id}">Inspect</button></td></tr>`;
  });

  // attack -> channel -> entry point -> asset
  let pathRows = "";
  RS.registry.attack_paths.forEach(p => {
    pathRows += `<tr><td>${esc(p.dataset)}</td><td>${attackTag(p.attack_class)}</td><td>${esc(p.mitre_ics_technique)}</td>
      <td>${esc(p.channel_id)}</td><td>${esc(p.entry_point_id)}</td><td>${p.asset_id.split("/").map(x => assetName(x.trim())).join(" / ")}</td>
      <td class="small">${nice(p.victim_role)}</td><td class="small">${nice(p.attribution_basis)}</td></tr>`;
  });

  const traced = EDGES.filter(e => e.source && e.meaning).length;
  const overlayOptions = `<option value="">Show an attack on the map…</option>` + RS.impact.map(r =>
    `<option value="${esc(r.request_id)}" ${r.request_id === overlay.request ? "selected" : ""}>${esc(r.request_id)} · ${fmt(r.event_count)} events</option>`).join("");

  let overlayBox = '<p class="muted small">Choose an attack to see the attacked asset (amber), the assets reached through documented rules (red) and the assets the direct-connection baseline would mark (dotted).</p>';
  if (imp) {
    overlayBox = `${field("Attacked asset", assetName(imp.target_asset_id) + " · " + nice(imp.initial_effect))}
      ${field("Impact status", statusTag(imp.impact_status))}
      <div class="field"><div class="label">Why</div><ul class="small">${explainPaths(imp)}</ul></div>`;
  }

  const rulesHere = RULES.filter(r => r.edge === sel.id);

  return `
    <div class="page-head">
      <div><h2>Railway Dependency Map</h2><p class="muted small">Arrows point from the provider to the dependent asset. Select an arrow to see its meaning, source and rules.</p></div>
      <span class="pill">${ASSETS.length} assets · ${EDGES.length} links · ${traced}/${EDGES.length} links with a source and meaning</span>
    </div>
    <div class="graph-layout">
      <div class="card asset-list">
        <h3>Assets</h3>
        ${list}
        <div class="note small">A07 (IT) has no link to the train-control assets: ENISA zoning says office IT should not talk directly to OT zones.</div>
      </div>

      <div class="graph-box">
        ${drawGraph({ target: imp ? imp.target_asset_id : null, affected: imp ? imp.potentially_affected_assets : [], baseline: imp ? imp.direct_baseline_assets : [], redEdges: pathEdges(imp), selectedEdge: sel.id })}
        ${LEGEND}
        <div class="filters mt"><select id="rs-overlay" aria-label="Show an attack">${overlayOptions}</select></div>
        ${overlayBox}
      </div>

      <div class="card">
        <p class="kicker small">Relationship inspector</p>
        <h3>${sel.id} · ${assetName(sel.from)} → ${assetName(sel.to)}</h3>
        ${field("Dependency meaning", sel.meaning)}
        ${field("Evidence basis", sel.source)}
        ${field("Scope", sel.scenario ? "STSRS scenario architecture (not the ERTMS reference graph)" : "Documented reference architecture")}
        <div class="field"><div class="label">Propagation rules on this link</div>${rulesHere.length ? "<ul class='small'>" + rulesHere.map(r => `<li><strong>${r.id}</strong>: ${nice(r.needs)} → ${nice(r.gives)}<br><span class="muted">${esc(r.source)}</span></li>`).join("") + "</ul>" : "<div class='value'>None</div>"}</div>
        <button class="btn primary" data-action="edge-evidence">View evidence explanation →</button>
      </div>
    </div>

    <div class="card mt">
      <h3>${ic("entry")} How each attack reaches an asset</h3>
      <p class="muted small">Attack → MITRE ATT&CK for ICS technique → channel → entry point → asset. For SCADANet the asset depends on the victim device of each event.</p>
      <table>
        <tr><th>Dataset</th><th>Attack</th><th>Technique</th><th>Channel</th><th>Entry point</th><th>Asset</th><th>Victim device</th><th>Basis</th></tr>
        ${pathRows}
      </table>
      <p class="tiny muted mt">Channels: ${RS.registry.channels.map(c => `<strong>${c.channel_id}</strong> ${esc(c.channel_name)} (${esc(c.transport)})`).join(" · ")}</p>
      <p class="tiny muted">Entry points: ${RS.registry.entry_points.filter(p => p.dataset_observable.indexOf("none") !== 0).map(p => `<strong>${p.entry_point_id}</strong> ${esc(p.entry_type)}`).join(" · ")}</p>
    </div>

    <div class="card mt">
      <h3>${ic("list")} Dependency list</h3>
      <table>
        <tr><th>Link</th><th>Provider</th><th>Dependent</th><th>Meaning</th><th>Source</th><th>Rules</th><th>Inspect</th></tr>
        ${rows}
      </table>
    </div>`;
};

// ---------- Scenarios & evaluation (proposal §5.5 scenario panel and §6) ----------

const SCENARIOS = {
  DoS: { request: "STSRS:A01:train_supervision_degraded", title: "Denial-of-Service (DoS)", text: "TCP flood on the control-centre server" },
  Jamming: { request: "STSRS:A04:communication_degraded", title: "RF Jamming", text: "Noise on the train–control radio channel" },
  Replay: { request: "STSRS:A04:message_integrity_compromised", title: "Stealthy Replay", text: "Replayed messages on the radio channel" }
};
let scenario = "DoS";

pages.evaluation = function () {
  setTitle("Scenarios & Evaluation", "Choose a predefined attack and compare predicted and observed outcomes");
  const sc = SCENARIOS[scenario];
  const imp = impactFor(sc.request);
  const req = requestFor(sc.request);
  const ref = RS.evaluation_reference.find(r => r.scenario === scenario);
  const observed = ref ? ref.observed_affected_assets.split(";") : [];
  const ours = [imp.target_asset_id, ...imp.potentially_affected_assets];
  const base = [imp.target_asset_id, ...imp.direct_baseline_assets];
  const effectRows = RS.evidence.filter(e => e.scenario.split(";").includes(scenario) && e.evidence_type === "observed_effect" && e.verification_status.startsWith("verified"));

  let buttons = "";
  Object.entries(SCENARIOS).forEach(([k, v]) => {
    buttons += `<button class="card ${k === scenario ? "selected" : ""}" style="text-align:left;color:inherit;cursor:pointer" data-rs-scenario="${k}">
      <h3>${v.title}</h3><p class="muted small">${v.text}</p>
      <span class="tag ${k === "Replay" ? "grey" : "teal"}">${k === "Replay" ? "Demonstration only" : "Evaluated"}</span></button>`;
  });

  let compare = "";
  ASSETS.forEach(a => {
    const inOurs = ours.includes(a.id), inBase = base.includes(a.id), inObs = observed.includes(a.id);
    if (!inOurs && !inBase && !inObs) return;
    const mark = (p) => !ref ? (p ? "✓" : "—") : (p && inObs ? '<span class="tag teal">TP</span>' : p ? '<span class="tag red">FP</span>' : inObs ? '<span class="tag amber">FN</span>' : "—");
    compare += `<tr><td>${a.name}</td><td>${mark(inOurs)}</td><td>${mark(inBase)}</td><td>${ref ? (inObs ? "Observed" : (ref.not_observed_assets.includes(a.id) ? "Not simulated" : "—")) : "No observation"}</td></tr>`;
  });

  let scenRows = RS.evaluation_by_scenario.filter(r => r.scenario === scenario && r.view === "all assets")
    .map(r => `<tr><td>${r.method}</td><td>${r.TP}</td><td>${r.FP}</td><td>${r.FN}</td><td>${r.f1}</td></tr>`).join("");
  let totRows = RS.evaluation_totals.map(r => `<tr><td>${r.method}</td><td>${r.view}</td><td>${r.TP}</td><td>${r.FP}</td><td>${r.FN}</td><td>${r.precision}</td><td>${r.recall}</td><td><strong>${r.f1}</strong></td></tr>`).join("");

  return `
    <div class="page-head">
      <div><h2>Scenarios & Evaluation</h2><p class="muted small">Predicted affected assets (RailShield and the direct-connection baseline) against the outcomes observed in a published simulation [6].</p></div>
      <span class="pill">No RailShield rule was written from [6]</span>
    </div>
    <div class="grid cols-3">${buttons}</div>

    <div class="split mt">
      <div class="card">
        <h3>${sc.title} · detected in STSRS</h3>
        <div class="grid cols-2">
          <div class="box">${field("Detected events", fmt(imp.event_count))}</div>
          <div class="box">${field("Mean model confidence", req.mean_confidence)}</div>
          <div class="box">${field("Entry point", (RS.registry.mapping_table.find(m => m.identifier_value === scenario) || {}).entry_point_id + " · " + (RS.registry.mapping_table.find(m => m.identifier_value === scenario) || {}).channel_id)}</div>
          <div class="box">${field("Attacked asset", assetName(imp.target_asset_id))}</div>
        </div>
        ${field("Initial effect", nice(imp.initial_effect) + " " + statusTag(scenario === "Replay" ? "qualified_inferred" : "qualified_observed"))}
        ${effectRows.length ? field("Published observations [6]", effectRows.map(e => `${esc(e.statement)}: <strong>${esc(e.value)} ${esc(e.unit)}</strong>`).join("<br>")) : field("Published observations", "None for this attack, so it is demonstration only (proposal §5.4)")}
        <div class="field"><div class="label">Why RailShield predicts this</div><ul class="small">${explainPaths(imp)}</ul></div>
        <h3 class="mt">Predicted vs observed</h3>
        <table><tr><th>Asset</th><th>RailShield</th><th>Baseline</th><th>Published simulation</th></tr>${compare}</table>
        ${ref ? `<table class="mt"><tr><th>Method</th><th>TP</th><th>FP</th><th>FN</th><th>F1</th></tr>${scenRows}</table>` : ""}
      </div>
      <div class="card">
        <h3>Dependency subgraph</h3>
        ${drawGraph({ target: imp.target_asset_id, affected: imp.potentially_affected_assets, baseline: imp.direct_baseline_assets, redEdges: pathEdges(imp), clickable: false })}
        ${LEGEND}
        <h3 class="mt">All evaluated scenarios</h3>
        <table><tr><th>Method</th><th>View</th><th>TP</th><th>FP</th><th>FN</th><th>Precision</th><th>Recall</th><th>F1</th></tr>${totRows}</table>
        <p class="tiny muted mt">"Simulated scope" counts only the assets that exist in the published simulation (A01, A04, A05). Two scenarios from one study: this shows the method works as designed; it is not a general accuracy claim.</p>
      </div>
    </div>`;
};

// ---------- Model results (detection reported separately, proposal §6) ----------

pages.models = function () {
  setTitle("Model Results", "Detection performance on the held-out test data");
  const sc = RS.detection.SCADANet, st = RS.detection.STSRS;

  function matrix(m, labels) {
    const head = "<tr><th>True \\ Predicted</th>" + labels.map(l => `<th>${l}</th>`).join("") + "</tr>";
    const body = m.map((row, i) => "<tr><th>" + labels[i] + "</th>" + row.map((v, j) => `<td ${i === j ? 'style="color:var(--teal);font-weight:600"' : ""}>${fmt(v)}</td>`).join("") + "</tr>").join("");
    return `<table>${head}${body}</table>`;
  }

  const scRows = RS.model_comparison.SCADANet.map(r => `<tr><td>${r.model}</td><td>${r.task}</td><td>${pct(r.accuracy)}</td><td>${Number(r.macro_f1).toFixed(4)}</td><td>${r.fpr === undefined || r.fpr === null ? "—" : pct(r.fpr)}</td></tr>`).join("");
  const stRows = RS.model_comparison.STSRS.map(r => `<tr${r.model.includes("selected") ? ' class="row-selected"' : ""}><td>${r.model}</td><td class="small">${r.input}</td><td>${pct(r.accuracy)}</td><td>${Number(r.macro_f1).toFixed(4)}</td></tr>`).join("");
  const notes = RS.model_notes;
  const onsetRows = notes.stsrs_onset.map(r => `<tr><td>${r.position}</td><td>${pct(r.RF)}</td><td>${pct(r.GRU)}</td></tr>`).join("");
  const th = notes.scada_threshold;
  const perClass = Object.entries(st.per_class).map(([k, v]) => `<tr><td>${k}</td><td>${pct(v.precision)}</td><td>${pct(v.recall)}</td><td>${Number(v["f1-score"]).toFixed(4)}</td><td>${fmt(v.support)}</td></tr>`).join("");

  return `
    <div class="page-head">
      <div><h2>Model Results</h2><p class="muted small">Models were selected and tuned on validation data; the test set was used once. Each model is compared with a majority-class baseline.</p></div>
      <span class="pill">Random Forest selected · DNN and GRU compared</span>
    </div>

    <div class="grid cols-4">
      ${liveStat(ic("target"), "SCADANet cascade accuracy", pct(sc.cascade.accuracy), "RF · " + fmt(sc.test_rows) + " test rows")}
      ${liveStat(ic("alert"), "SCADANet false-positive rate", pct(sc.binary.false_positive_rate), "Recall " + pct(sc.binary.recall))}
      ${liveStat(ic("target"), "STSRS accuracy", pct(st.accuracy), "RF · " + fmt(st.test_rows) + " test rows")}
      ${liveStat(ic("alert"), "STSRS false-positive rate", pct(st.binary_false_positive_rate), "Macro F1 " + Number(st.macro_f1).toFixed(4))}
    </div>

    <div class="split mt">
      <div class="card">
        <h3>SCADANet · RF vs DNN vs baseline</h3>
        <table><tr><th>Model</th><th>Task</th><th>Accuracy</th><th>Macro F1</th><th>FPR</th></tr>${scRows}</table>
        <p class="tiny muted mt">Macro F1 over the classes in the test set (modbus_fdi has no test rows). Network-aware split: no network group is shared between train, validation and test.</p>
        <details class="explain mt"><summary>${ic("info")} How was the attack threshold (${th.value}) chosen?</summary>
          <p class="small">The threshold was chosen on validation data only. In ${th.bootstraps} bootstrap resamples of the validation set, ${th.value} gave the best score in ${pct(th.bootstrap_wins)} of them, and validation F1 stayed between ${th.val_f1_range[0]} and ${th.val_f1_range[1]} around it, so the choice is stable.</p>
          <p class="small">The false-positive rate was ${pct(th.val_fpr)} on validation but ${pct(th.test_fpr)} on test: the test networks are new to the model. This is reported as a limitation, not hidden.</p>
        </details>
        <h3 class="mt">Attack vs normal (RF)</h3>
        ${matrix(sc.binary.confusion_matrix, ["Normal", "Attack"])}
        <p class="tiny muted mt">Precision ${pct(sc.binary.precision)} · recall ${pct(sc.binary.recall)} · F1 ${Number(sc.binary.f1).toFixed(4)}</p>
      </div>
      <div class="card">
        <h3>STSRS · all models on the same test rows</h3>
        <table><tr><th>Model</th><th>Input</th><th>Accuracy</th><th>Macro F1</th></tr>${stRows}</table>
        <details class="explain mt"><summary>${ic("info")} Why not use the GRU if it scores 99.99%?</summary>
          <p class="small">The GRU looks at the last 10 readings of the same train. A Random Forest given the plain average of the same 10 readings also reaches 99.99%, so the gain comes from the history (it averages out the noise), not from deep learning itself.</p>
          <p class="small">The history has a cost: at the start of an attack the GRU still sees mostly normal readings, so it reacts late. Only ${notes.stsrs_onset_rows} test rows are attack starts, which is why the overall score hides this.</p>
          <table class="mt"><tr><th>Where in the attack</th><th>RF (one reading)</th><th>GRU (10 readings)</th></tr>${onsetRows}</table>
          <p class="small mt">RailShield keeps the one-reading Random Forest because it raises the alarm from the first reading. The test period also contains only two trains, so the GRU result needs more data before it can be trusted.</p>
        </details>
        <h3 class="mt">Per class (RF)</h3>
        <table><tr><th>Class</th><th>Precision</th><th>Recall</th><th>F1</th><th>Support</th></tr>${perClass}</table>
        <p class="tiny muted mt">Attack vs normal: false-positive rate ${pct(st.binary_false_positive_rate)} · false-negative rate ${pct(st.binary_false_negative_rate)}. Chronological split: the test period is the last 20% of the time range.</p>
      </div>
    </div>

    <div class="card mt">
      <h3>STSRS confusion matrix (RF)</h3>
      ${matrix(st.confusion_matrix, ["Normal", "DoS", "Jamming", "Replay"])}
      <div class="note mt">STSRS is a simulated dataset and SCADANet is an industrial lab, not a railway network. These results describe detection on these datasets, not on live railway traffic.</div>
    </div>`;
};

// pages the proposal does not need
delete pages.communications;

// ---------- clicks and inputs for these pages ----------

content.addEventListener("click", function (e) {
  const el = e.target.closest("[data-rs-evidence], [data-rs-overlay], [data-rs-action], [data-rs-scenario], [data-rs-download], [data-rs-report], [data-rs-tab], [data-rs-snapshot], [data-rs-export]");
  if (!el) return;

  if (el.dataset.rsEvidence) {
    const r = evidenceRow(el.dataset.rsEvidence);
    if (!r) { openModal(el.dataset.rsEvidence, "<p>This ID comes from the team asset register (AssetRegisterV2).</p>"); return; }
    openModal(r.evidence_id, `<p><strong>${esc(r.source_short || r.source_title)}</strong></p>
      <p>${esc(r.statement || r.supports)}</p>
      <p class="small">Location: ${esc(r.location || r.locator)}${r.value ? " · Value: " + esc(r.value) + " " + esc(r.unit) : ""}</p>
      <p class="small">Evidence type: ${nice(r.evidence_type)}${r.verification_status ? " · " + nice(r.verification_status) : ""}</p>
      ${r.limitation ? `<p class="small muted">Limitation: ${esc(r.limitation)}</p>` : ""}
      ${(r.doi || r.source_url) ? `<p class="small"><a href="${r.doi ? "https://doi.org/" + esc(r.doi) : esc(r.source_url)}" target="_blank" rel="noopener">Open source</a></p>` : ""}`);
    return;
  }

  if (handleReportClick(el)) return;

  if (el.dataset.rsScenario) { scenario = el.dataset.rsScenario; showPage(); return; }

  if (el.dataset.rsOverlay) {
    overlay.request = el.dataset.rsOverlay;
    if (location.hash === "#/graph") showPage(); else location.hash = "#/graph";
    return;
  }

  if (el.dataset.rsAction === "clear") {
    rsFilter.search = ""; rsFilter.dataset = "All"; rsFilter.status = "All";
    showPage();
  }

  if (el.dataset.rsDownload) {
    const ev = rsEvent(el.dataset.rsDownload);
    const data = { note: "RailShield analysis (snapshot). Impacts are potential, not confirmed.", event: ev, impact: ev.request ? impactFor(ev.request) : null };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = ev.id + "-analysis.json";
    link.click();
    setTimeout(function () { URL.revokeObjectURL(link.href); }, 1000);
  }
});

// A07 has no dependency link, so open its asset card instead
content.addEventListener("click", function (e) {
  const el = e.target.closest('[data-node="A07"]');
  if (!el) return;
  e.stopPropagation();
  state.asset = "A07";
  location.hash = "#/assets";
}, true);

// bind the inputs each time a page is drawn
new MutationObserver(function () {
  const search = document.getElementById("rs-search");
  if (search && !search.dataset.bound) {
    search.dataset.bound = "1";
    search.value = rsFilter.search;
    search.addEventListener("input", function () {
      rsFilter.search = search.value;
      showPage();
      const box = document.getElementById("rs-search");
      box.focus();
      box.setSelectionRange(box.value.length, box.value.length);
    });
    document.getElementById("rs-dataset").addEventListener("change", e => { rsFilter.dataset = e.target.value; showPage(); });
    document.getElementById("rs-status").addEventListener("change", e => { rsFilter.status = e.target.value; showPage(); });
  }
  const ov = document.getElementById("rs-overlay");
  if (ov && !ov.dataset.bound) {
    ov.dataset.bound = "1";
    ov.addEventListener("change", e => { overlay.request = e.target.value || null; showPage(); });
  }
}).observe(content, { childList: true });

// evidence popup with the current method (other popups unchanged)
const originalHandleAction = handleAction;
handleAction = function (action) {
  if (action === "evidence") {
    openModal("Evidence types & limitations",
      "<p><strong>Asset:</strong> scenario-specific mapping table (proposal §5.3). STSRS uses the attack class (published simulation [6], dataset paper); SCADANet uses the victim device role (paper Table 6). This links a scenario to a modeled asset; it does not prove a real railway device was attacked.</p>" +
      "<p><strong>Initial effect:</strong> <em>observed</em> = measured in a published simulation of the same attack type; <em>inferred</em> = follows from the MITRE ATT&CK for ICS technique; <em>potential</em> = possible only.</p>" +
      "<p><strong>Impact:</strong> an edge is followed only when its documented rule matches the current effect. Each path lists the operational conditions still to verify.</p>");
    return;
  }
  originalHandleAction(action);
};
