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
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  unlock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.5-2"/>',
  off: '<path d="M12 3v8"/><path d="M6.3 6.3a8 8 0 1 0 11.4 0"/>',
  arrow: '<path d="M4 12h15M14 6l6 6-6 6"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  plug: '<path d="M9 3v5M15 3v5M7 8h10v3a5 5 0 0 1-10 0zM12 16v5"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.2a2.6 2.6 0 0 1 5 .9c0 1.8-2.5 2.3-2.5 4M12 17h.01"/>',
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

const STATUS_HELP = {
  qualified_observed: "The same attack was measured to cause this effect in a published simulation",
  qualified_inferred: "Expected from the way this type of attack works; not measured",
  potential_only: "Possible, but not established",
  no_functional_effect: "Scanning only: it collects information and does not change how the asset works",
  potential_impact: "The effect can reach other assets through their dependencies",
  contained: "The effect stays in this asset: it has no link to the train-control assets",
  no_supported_propagation: "The effect stays at this asset for now: no confirmed way for it to spread",
  out_of_scope: "The target is outside the monitored network",
  not_applicable: "Normal traffic: no action needed"
};

const STATUS_TAGS = {
  mapped: ["teal", "Mapped"],
  out_of_scope: ["grey", "Outside the network"],
  not_applicable: ["grey", "Normal"],
  qualified_observed: ["teal", "Measured effect"],
  qualified_inferred: ["purple", "Expected effect"],
  potential_only: ["amber", "Possible effect"],
  no_functional_effect: ["grey", "Scanning only"],
  potential_impact: ["red", "Can affect other assets"],
  contained: ["teal", "Contained"],
  no_supported_propagation: ["amber", "Stays at this asset"]
};

const STATUS_HELP_OLD = {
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

const LEGEND = `<div class="legend tiny"><span><i class="lg amber"></i>Attacked asset</span><span><i class="lg red"></i>Can be affected</span><span><i class="lg dot"></i>A simple method would also mark it</span><span><i class="lg dash"></i>Link used in the train simulation</span></div>`;

