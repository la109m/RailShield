// RailShield — pages for the end user (analyst of the railway security team)
// Data: results.js (generated from the team notebooks). No backend in Senior Project 1.
// Design rules used on every page (Shneiderman / Nielsen):
//   one title per page, the same layout and words everywhere, details only when asked (dialogs),
//   every dialog closes with the Close button, Esc or a click outside, and returns to the same place,
//   colour is never the only signal (every status also has a word and an icon).

// ---------- words and icons for effects and attacks ----------

const EFFECTS = {
  train_supervision_degraded: ["Train supervision degraded", "monitor"],
  communication_degraded: ["Radio communication degraded", "radio"],
  message_integrity_compromised: ["Old radio messages can be replayed", "unlock"],
  unauthorized_command_accepted: ["Unauthorized control command accepted", "alert"],
  application_data_compromised: ["Application data compromised", "database"],
  operational_information_stolen: ["Operational information stolen", "eye"],
  service_unavailable: ["IT service unavailable", "off"],
  train_supervision_messages_delayed_or_lost: ["Supervision messages late or lost", "clock"],
  safe_radio_messages_delayed_or_lost: ["Safety radio messages late or lost", "clock"],
  communication_unavailable: ["Radio communication lost", "radio"],
  radio_communication_unavailable: ["Radio link lost", "radio"],
  track_clearance_verification_unavailable: ["Track clearance cannot be checked", "rails"],
  route_status_information_unavailable: ["Route status missing", "alert"],
  central_route_command_service_unavailable: ["Central route commands unavailable", "off"],
  central_route_setting_commands_unavailable: ["Route commands not delivered", "clock"],
  movement_authority_delivery_unavailable: ["Movement permission cannot be sent", "off"],
  new_movement_authority_unavailable: ["Train gets no new movement permission", "train"],
  occupancy_information_unavailable: ["Track occupancy unknown", "rails"]
};

function effectName(code) { return (EFFECTS[code] || [nice(code)])[0]; }
function effectIcon(code) { return ic((EFFECTS[code] || [0, "impact"])[1]); }
function effectChip(code) { return `<span class="chip effect">${effectIcon(code)} ${esc(effectName(code))}</span>`; }

const ATTACKS = {
  DoS: "Denial of service", Jamming: "Radio jamming", Replay: "Message replay", Normal: "Normal",
  normal_traffic: "Normal", udp_flood: "UDP flood", tcp_syn_flood: "TCP SYN flood", tcp_ack_flood: "TCP ACK flood",
  icmp_flood: "ICMP flood", http_flood: "HTTP flood", port_scan: "Port scan", os_scan: "OS scan", vuln_scan: "Vulnerability scan",
  sql_injection: "SQL injection", apt_exfil: "Data theft (exfiltration)", modbus_abuse: "Modbus command abuse",
  modbus_fdi: "Modbus false data", insider_threat: "Insider activity"
};
function attackName(code) { return ATTACKS[code] || nice(code); }
function attackBadge(code) {
  let c = "purple";
  if (/dos|flood/i.test(code)) c = "red";
  if (/jamming|scan/i.test(code)) c = "amber";
  if (/normal/i.test(code)) c = "grey";
  return `<span class="tag ${c}">${esc(attackName(code))}</span>`;
}

const GROUP_NAMES = {
  "SCADANet:A01:unauthorized_command_accepted": "Modbus command abuse on the Traffic Control Centre",
  "SCADANet:A02:unauthorized_command_accepted": "Modbus command abuse on the Interlocking",
  "SCADANet:A07:application_data_compromised": "SQL injection on Railway IT Services",
  "SCADANet:A07:operational_information_stolen": "Data theft from Railway IT Services",
  "SCADANet:A07:service_unavailable": "Flooding of Railway IT Services",
  "STSRS:A01:train_supervision_degraded": "Denial of service on the Traffic Control Centre",
  "STSRS:A04:communication_degraded": "Jamming of the Railway Radio Network",
  "STSRS:A04:message_integrity_compromised": "Message replay on the Railway Radio Network"
};
function groupName(id) { return GROUP_NAMES[id] || id; }

const ENTRY_NAMES = {};
RS.registry.entry_points.forEach(p => { ENTRY_NAMES[p.entry_point_id] = p.entry_type; });
const CHANNEL_NAMES = {};
RS.registry.channels.forEach(c => { CHANNEL_NAMES[c.channel_id] = c.channel_name; });

function assetIcon(id) { return ic(ASSET_ICONS[id] || "pin"); }
function assetChip(id) { return id ? `<span class="chip">${assetIcon(id)} ${esc(assetName(id))}</span>` : "—"; }
function assetChips(list) { return list && list.length ? list.map(assetChip).join(" ") : '<span class="muted">None</span>'; }

function exampleEvent(requestId) {
  return RS.events.find(e => e.request === requestId && e.predicted === e.actual) || RS.events.find(e => e.request === requestId);
}

// "A04 -> A03 via R10" -> one row: asset --(effect)--> asset, what is affected, condition
function spreadRows(imp) {
  if (!imp || !imp.paths.length) return "";
  return imp.paths.map((p, i) => {
    const nodes = p.split(" via ")[0].split(" -> ");
    const rule = RULES.find(r => r.id === p.split(" via ")[1]) || {};
    const cond = imp.conditions_to_verify.length === imp.paths.length ? imp.conditions_to_verify[i] : "";
    return `<div class="spread">
      <div class="spread-line">${assetChip(nodes[0])}
        <span class="spread-arrow">${effectIcon(rule.needs)} <span class="tiny">${esc(effectName(rule.needs))}</span> ${ic("arrow")}</span>
        ${assetChip(nodes[nodes.length - 1])}</div>
      <div class="small"><strong>What is affected:</strong> ${effectIcon(rule.gives)} ${esc(effectName(rule.gives))}</div>
      ${cond ? `<div class="small muted"><strong>Only if:</strong> ${esc(cond)}</div>` : ""}
    </div>`;
  }).join("");
}

// the path of an attack as a row of steps with icons
function flow(steps) {
  return `<ol class="flow">${steps.map(s => `<li class="${s.state || ""}">
      <span class="flow-ic">${ic(s.icon)}</span>
      <span><span class="tiny muted">${s.label}</span><br><strong>${s.value}</strong></span></li>`).join(`<li class="flow-sep" aria-hidden="true">${ic("arrow")}</li>`)}</ol>`;
}

function impactSentence(imp) {
  if (!imp) return "";
  if (imp.impact_status === "potential_impact") return `It can also affect ${imp.potentially_affected_assets.map(assetName).join(" and ")}, if the conditions below hold.`;
  if (imp.impact_status === "contained") return "The effect stays inside this asset: it has no link to the train-control assets.";
  return "For now the effect stays at this asset: there is no confirmed way for it to spread.";
}

const NEXT_STEPS = {
  normal: ["No action needed."],
  out_of_scope: ["Pass the event to the IT security team: the target is an internet address outside the monitored railway network."],
  no_functional_effect: ["Watch the same source: scanning often comes before a real attack on the same asset."],
  potential_only: ["Check the asset logs before acting: the effect is possible but not established."],
  potential_impact: ["Check the conditions listed for each asset that can be affected.",
                     "Prepare for degraded operation of those assets until the conditions are ruled out."],
  contained: ["Handle the attack inside the IT zone.", "Confirm that the IT network is still separated from the train-control network."],
  no_supported_propagation: ["Investigate the attacked asset directly.", "Do not treat the attack as harmless: other assets depend on this one."]
};
function nextSteps(ev, imp) {
  if (ev.mapping === "not_applicable") return NEXT_STEPS.normal;
  if (ev.mapping !== "mapped") return NEXT_STEPS.out_of_scope;
  return (imp ? NEXT_STEPS[imp.impact_status] : NEXT_STEPS[ev.effect_status]) || [];
}
function stepsList(items) { return `<ul class="next-steps">${items.map(t => `<li>${esc(t)}</li>`).join("")}</ul>`; }

function confidenceWord(x) { return x >= 0.9 ? "high" : x >= 0.6 ? "medium" : "low"; }

// ---------- dialog (details on demand) ----------

const dlg = document.createElement("div");
dlg.id = "rs-dialog";
dlg.className = "dlg hidden";
dlg.innerHTML = `<div class="dlg-box" role="dialog" aria-modal="true" aria-labelledby="dlg-title">
  <div class="dlg-head"><div><p class="kicker small" id="dlg-kicker"></p><h2 id="dlg-title"></h2></div>
    <button class="btn small" data-dlg-close aria-label="Close">${ic("x")} Close</button></div>
  <div class="dlg-body" id="dlg-body"></div>
  <div class="dlg-foot" id="dlg-foot"></div></div>`;
document.body.appendChild(dlg);
let dlgReturn = null;

function openDialog(kicker, title, body, foot) {
  dlgReturn = document.activeElement;
  document.getElementById("dlg-kicker").textContent = kicker;
  document.getElementById("dlg-title").innerHTML = title;
  document.getElementById("dlg-body").innerHTML = body;
  document.getElementById("dlg-foot").innerHTML = (foot || "") + `<button class="btn" data-dlg-close>Close</button>`;
  dlg.classList.remove("hidden");
  document.getElementById("dlg-body").scrollTop = 0;
  dlg.querySelector("[data-dlg-close]").focus();
}
function closeDialog() {
  if (dlg.classList.contains("hidden")) return;
  dlg.classList.add("hidden");
  if (dlgReturn && document.body.contains(dlgReturn)) dlgReturn.focus();
}
function printDialog() {
  document.body.classList.add("print-dialog");
  window.print();
  document.body.classList.remove("print-dialog");
}

// ---------- Overview ----------

pages.overview = function () {
  setTitle("Overview", "What RailShield found in the two test datasets, from detected attacks to their possible impact");
  const spreading = RS.impact.filter(r => r.impact_status === "potential_impact");
  const spreadEvents = spreading.reduce((n, r) => n + r.event_count, 0);

  const order = { potential_impact: 0, no_supported_propagation: 1, contained: 2 };
  const groups = RS.impact.slice().sort((a, b) => order[a.impact_status] - order[b.impact_status] || b.event_count - a.event_count);
  const rows = groups.map(r => {
    const ex = exampleEvent(r.request_id);
    return `<tr>
      <td><div class="cell-title">${assetIcon(r.target_asset_id)} <strong>${esc(groupName(r.request_id))}</strong></div><div class="tiny muted">${esc(r.dataset)} · ${effectName(r.initial_effect)}</div></td>
      <td class="num-cell">${fmt(r.event_count)}</td>
      <td>${statusTag(r.impact_status)}</td>
      <td>${assetChips(r.potentially_affected_assets)}</td>
      <td class="actions">${ex ? `<button class="btn small primary" data-go="#/events/${esc(ex.id)}">Open analysis</button>` : ""}
        <button class="btn small" data-map-request="${esc(r.request_id)}" aria-label="Show on map">${ic("network")} Map</button></td></tr>`;
  }).join("");

  return `
    <div class="grid cols-4">
      ${liveStat(ic("list"), "Records analysed", fmt(total.events), "Test data of both datasets")}
      ${liveStat(ic("shield"), "Attacks detected", fmt(total.attacks), "By the detection models")}
      ${liveStat(ic("pin"), "Linked to a railway asset", fmt(total.mapped), fmt(total.outOfScope) + " outside the network · 0 unknown")}
      ${liveStat(ic("impact"), "Can affect other assets", fmt(spreadEvents), spreading.length + " of " + RS.impact.length + " attack groups")}
    </div>

    <div class="card mt">
      <div class="card-head"><h3>${ic("flag")} Attack groups and their possible impact</h3>
        <button class="link-btn" data-go="#/events">All events →</button></div>
      <p class="muted small">Attacks with the same target and the same first effect form one group. Groups that can reach other assets are listed first.</p>
      <div class="table-wrap"><table>
        <tr><th>Attack group</th><th>Events</th><th>Result</th><th>Can also affect</th><th></th></tr>${rows}
      </table></div>
    </div>

    <div class="card mt">
      <h3>${ic("info")} How RailShield reads an attack</h3>
      ${flow([
        { icon: "scan", label: "1. Detect", value: "The model flags the record" },
        { icon: "entry", label: "2. Entry point", value: "Where the attack came in" },
        { icon: "pin", label: "3. Asset", value: "Which railway asset it reached" },
        { icon: "impact", label: "4. First effect", value: "What it does to that asset" },
        { icon: "network", label: "5. Possible impact", value: "Which other assets can suffer" }
      ])}
      <p class="tiny muted mt">An effect moves to another asset only when that asset depends on the attacked one and a confirmed rule allows it. Impacts are possible impacts with conditions to check, not confirmed damage.</p>
    </div>`;
};

// ---------- Security Events ----------

const evFilter = { search: "", dataset: "All", result: "All", page: 0 };
const PER_PAGE = 15;

pages.events = function () {
  setTitle("Security Events", "Each row is one test record analysed by RailShield");
  const s = evFilter.search.toLowerCase();
  const list = RS.events.filter(ev =>
    (ev.id + " " + attackName(ev.predicted) + " " + assetName(ev.asset)).toLowerCase().includes(s)
    && (evFilter.dataset === "All" || ev.dataset === evFilter.dataset)
    && (evFilter.result === "All" || ev.effect_status === evFilter.result));

  const pagesN = Math.max(1, Math.ceil(list.length / PER_PAGE));
  if (evFilter.page >= pagesN) evFilter.page = 0;
  const shown = list.slice(evFilter.page * PER_PAGE, (evFilter.page + 1) * PER_PAGE);
  const pager = pagesN > 1 ? `<div class="pager"><button class="btn small" data-ev-page="-1" ${evFilter.page === 0 ? "disabled" : ""}>← Previous</button>
    <span class="small muted">Page ${evFilter.page + 1} of ${pagesN}</span>
    <button class="btn small" data-ev-page="1" ${evFilter.page === pagesN - 1 ? "disabled" : ""}>Next →</button></div>` : "";
  const rows = shown.map(ev => `<tr>
    <td><strong>${esc(ev.id)}</strong><div class="tiny muted">${esc(ev.dataset)}</div></td>
    <td>${attackBadge(ev.predicted)}${ev.predicted !== ev.actual ? `<div class="tiny muted">Actual: ${esc(attackName(ev.actual))}</div>` : ""}</td>
    <td class="small">${ev.entry ? esc(ENTRY_NAMES[ev.entry] || ev.entry) : "—"}</td>
    <td>${ev.asset ? assetChip(ev.asset) : "—"}</td>
    <td>${statusTag(ev.effect_status)}</td>
    <td class="actions"><button class="btn small primary" data-go="#/events/${esc(ev.id)}">Open analysis</button></td></tr>`).join("")
    || `<tr><td colspan="6"><div class="empty">No events match these filters. <button class="link-btn" data-ev-clear>Clear filters</button></div></td></tr>`;

  const results = ["All", ...new Set(RS.events.map(e => e.effect_status))];
  const resultOpts = results.map(r => `<option value="${r}" ${r === evFilter.result ? "selected" : ""}>${r === "All" ? "All results" : (STATUS_TAGS[r] || [0, r])[1]}</option>`).join("");
  const dsOpts = ["All", "STSRS", "SCADANet"].map(d => `<option value="${d}" ${d === evFilter.dataset ? "selected" : ""}>${d === "All" ? "Both datasets" : d}</option>`).join("");

  const summary = name => {
    const x = RS.summary[name];
    return `<div class="card">
      <h3>${ic("database")} ${name}</h3>
      <div class="mini-stats">
        <div><span class="tiny muted">Records</span><strong>${fmt(x.events)}</strong></div>
        <div><span class="tiny muted">Attacks</span><strong>${fmt(x.attacks)}</strong></div>
        <div><span class="tiny muted">Linked to an asset</span><strong>${fmt(x.mapping.mapped || 0)}</strong></div>
        <div><span class="tiny muted">Outside the network</span><strong>${fmt(x.mapping.out_of_scope || 0)}</strong></div>
      </div>
      <p class="tiny muted">${name === "STSRS" ? "Simulated train-to-control-centre traffic." : "Industrial control lab traffic. Attacks on internet addresses outside the lab cannot be linked to a railway asset, so they are passed to IT."}</p>
    </div>`;
  };

  return `
    <div class="grid cols-2">${summary("STSRS")}${summary("SCADANet")}</div>
    <div class="card mt">
      <div class="filters">
        <input id="ev-search" type="search" placeholder="Search event, attack or asset" aria-label="Search events">
        <select id="ev-dataset" aria-label="Dataset">${dsOpts}</select>
        <select id="ev-result" aria-label="Result">${resultOpts}</select>
        <button class="btn" data-ev-clear>Clear filters</button>
        <span class="tiny muted filters-count">${list.length} of ${RS.events.length} example events</span>
      </div>
      <div class="table-wrap"><table>
        <tr><th>Event</th><th>Detected attack</th><th>Entry point</th><th>Asset</th><th>Result</th><th></th></tr>${rows}
      </table></div>
      ${pager}
      <p class="tiny muted mt">The table shows examples from every attack, asset and result. The numbers above count all records.</p>
    </div>
    <div class="card mt soft">
      <h3>${ic("upload")} Analyse a new file</h3>
      <p class="muted small">Uploading a new SCADANet or STSRS file needs the RailShield server, which is part of the full system (Senior Project 2). The results on this site come from the team's test runs.</p>
    </div>`;
};

// ---------- Analysis of one event ----------

analysisPage = function (id) {
  setTitle("Event Analysis", "One event from detection to its possible impact");
  const ev = rsEvent(id);
  if (!ev) return `<div class="empty">Event "${esc(id)}" was not found. <button class="link-btn" data-go="#/events">Back to events</button></div>`;
  const imp = ev.request ? impactFor(ev.request) : null;
  const mapped = ev.mapping === "mapped", normal = ev.mapping === "not_applicable";

  let story = `RailShield detected <strong>${esc(attackName(ev.predicted))}</strong> in ${esc(ev.dataset)} record ${fmt(ev.row)}`;
  story += ev.predicted === ev.actual ? " (the label confirms it). " : ` (the actual label is ${esc(attackName(ev.actual))}). `;
  if (normal) story += "This is normal traffic, so nothing else is needed.";
  else if (!mapped) story += "The target is an internet address outside the monitored railway network, so it is not linked to a railway asset.";
  else {
    story += `It came in through the <strong>${esc(ENTRY_NAMES[ev.entry] || ev.entry)}</strong> and reached the <strong>${esc(assetName(ev.asset))}</strong>. `;
    story += ev.effect ? `First effect: <strong>${esc(effectName(ev.effect))}</strong>. ` : "It only scanned the asset and did not change how it works. ";
    story += impactSentence(imp);
  }

  const steps = [
    { icon: "scan", label: "Detected attack", value: esc(attackName(ev.predicted)), state: normal ? "off" : "" },
    { icon: "plug", label: "Channel", value: ev.channel ? esc(CHANNEL_NAMES[ev.channel]) : "—", state: mapped ? "" : "off" },
    { icon: "entry", label: "Entry point", value: ev.entry ? esc(ENTRY_NAMES[ev.entry]) : "—", state: mapped ? "" : "off" },
    { icon: ASSET_ICONS[ev.asset] || "pin", label: "Asset", value: mapped ? esc(assetName(ev.asset)) : (normal ? "—" : "Outside the network"), state: mapped ? "" : "off" },
    { icon: ev.effect ? (EFFECTS[ev.effect] || [0, "impact"])[1] : "impact", label: "First effect", value: ev.effect ? esc(effectName(ev.effect)) : "None", state: ev.effect ? "" : "off" },
    { icon: "network", label: "Possible impact", value: imp ? (imp.potentially_affected_assets.length ? imp.potentially_affected_assets.map(assetName).join(", ") : (STATUS_TAGS[imp.impact_status] || [0, ""])[1]) : "Not needed", state: imp && imp.impact_status === "potential_impact" ? "alert" : (imp ? "" : "off") }
  ];

  const source = ev.dataset === "STSRS"
    ? `${field("Train · signal", esc(ev.train) + " · " + esc(ev.signal))}${field("Time", esc(ev.time))}
       ${ev.episode ? field("Attack period", fmt(ev.episode_records) + " records in a row on this train") : ""}`
    : `${field("Traffic", esc(ev.src) + " → " + esc(ev.dst) + " · " + esc(ev.protocol))}${field("Capture time (seconds from the start of the recording)", esc(Number(ev.time).toFixed(1)))}`;

  const left = `
    <div class="card">
      <h3>${ic("scan")} Detection</h3>
      <div class="grid cols-2">
        <div class="box">${field("Detected attack", attackBadge(ev.predicted))}</div>
        <div class="box">${field("Actual label (test data)", esc(attackName(ev.actual)) + (ev.predicted === ev.actual ? ` <span class="ok-word">${ic("check")} correct</span>` : ` <span class="bad-word">${ic("x")} wrong</span>`))}</div>
        <div class="box">${field("Model confidence", Number(ev.score).toFixed(2) + " · " + confidenceWord(ev.score))}</div>
        <div class="box">${field("Model", ev.dataset === "STSRS" ? "Random Forest (STSRS)" : "Random Forest cascade (SCADANet)")}</div>
      </div>
      <div class="mt">${source}</div>
    </div>
    <div class="card mt">
      <h3>${ic("entry")} Entry point and asset</h3>
      ${mapped ? `${field("Came in through", esc(ENTRY_NAMES[ev.entry]) + " <span class='muted small'>(" + esc(CHANNEL_NAMES[ev.channel]) + ")</span>")}
        ${field("Reached asset", assetChip(ev.asset))}
        ${field("What this asset does", esc((getAsset(ev.asset) || {}).summary))}
        ${field("Why this asset", ev.dataset === "STSRS" ? "In this simulation, " + esc(attackName(ev.predicted).toLowerCase()) + " always targets this part of the system." : "The attacked lab device plays the same role as this railway asset.")}`
        : `<div class="empty">${normal ? "Normal traffic: no asset needed." : "The target (" + esc(ev.dst) + ") is outside the monitored network, so RailShield does not link it to a railway asset. The event is passed to the IT security team."}</div>`}
    </div>`;

  const right = `
    <div class="card">
      <h3>${ic("impact")} Effect and possible impact</h3>
      ${ev.effect ? field("First effect on the asset", effectChip(ev.effect) + " " + statusTag(ev.effect_status)) : field("First effect", statusTag(ev.effect_status))}
      <p class="small muted">${esc(STATUS_HELP[ev.effect_status] || "")}</p>
      ${imp ? `${field("Result", statusTag(imp.impact_status))}<p class="small">${esc(impactSentence(imp))}</p>${spreadRows(imp)}` : ""}
      ${mapped ? `<div class="graph-mini">${drawGraph({ target: ev.asset, affected: imp ? imp.potentially_affected_assets : [], baseline: imp ? imp.direct_baseline_assets : [], redEdges: pathEdges(imp), clickable: false })}${LEGEND}</div>` : ""}
    </div>
    <div class="card mt">
      <h3>${ic("flag")} What to do</h3>
      ${stepsList(nextSteps(ev, imp))}
      <p class="tiny muted">Guidance for the analyst. RailShield does not change any system by itself.</p>
    </div>`;

  return `
    <div class="toolbar">
      <button class="btn" data-go="#/events">← Back to events</button>
      <div class="toolbar-right">
        ${imp ? `<button class="btn" data-map-request="${esc(ev.request)}">${ic("network")} Show on map</button>
                 <button class="btn" data-open-report="${esc(ev.request)}">${ic("report")} Report</button>` : ""}
        <button class="btn" data-print-page>${ic("printer")} Print</button>
      </div>
    </div>
    <div class="card story-card"><p class="kicker small">${esc(ev.id)} · ${esc(ev.dataset)}</p><p>${story}</p></div>
    <div class="card mt">${flow(steps)}</div>
    <div class="grid cols-2 mt align-start"><div>${left}</div><div>${right}</div></div>`;
};

// ---------- Railway Assets ----------

function assetScore(id) { return eventsOnAsset(id) + reachedEvents(id); }

pages.assets = function () {
  setTitle("Railway Assets", "The seven railway assets RailShield protects, most affected first");
  const sorted = ASSETS.slice().sort((a, b) => assetScore(b.id) - assetScore(a.id));
  const cards = sorted.map(a => {
    const direct = eventsOnAsset(a.id), reached = reachedEvents(a.id);
    const next = [...new Set(RS.impact.filter(r => r.target_asset_id === a.id).flatMap(r => r.potentially_affected_assets))];
    return `<button class="card asset-tile" data-open-asset="${a.id}" aria-label="Details of ${esc(a.name)}">
      <div class="asset-top"><span class="asset-ic">${a.icon}</span><div><h3>${esc(a.name)}</h3><p class="tiny muted">${esc(a.short)} · ${esc(a.tag)}</p></div></div>
      <p class="small">${esc(a.summary)}</p>
      <div class="asset-nums">
        <div><span class="tiny muted">Attacked directly</span><strong>${fmt(direct)}</strong></div>
        <div><span class="tiny muted">Can be affected</span><strong>${fmt(reached)}</strong></div>
      </div>
      <div class="tiny muted">Can affect next: ${next.length ? next.map(assetName).join(", ") : "none"}</div>
      <span class="link-btn">Details →</span>
    </button>`;
  }).join("");
  return `<p class="muted small page-intro">Numbers are events from the test data. "Can be affected" counts attacks on other assets that can reach this one.</p>
    <div class="asset-grid">${cards}</div>`;
};

function openAsset(id) {
  const a = getAsset(id);
  if (!a) return;
  const attacks = RS.registry.mapping_table.filter(m => m.asset_id === id && m.mapping_status === "mapped").map(m => {
    const classes = [...new Set(RS.events.filter(e => e.asset === id && e.entry === m.entry_point_id && e.predicted !== "normal_traffic").map(e => attackName(e.predicted)))];
    return `<div class="spread"><div class="spread-line"><span class="chip">${ic("scan")} ${esc(classes.join(", ") || attackName(m.identifier_value))}</span>
      <span class="spread-arrow">${ic("arrow")}</span><span class="chip">${ic("entry")} ${esc(ENTRY_NAMES[m.entry_point_id])}</span>
      <span class="spread-arrow">${ic("arrow")}</span>${assetChip(id)}</div><div class="tiny muted">${esc(m.dataset)} · ${esc(CHANNEL_NAMES[m.channel_id])}</div></div>`;
  }).join("") || '<p class="muted small">No attack in the test data reaches this asset directly.</p>';

  const starts = RS.impact.filter(r => r.target_asset_id === id).map(r => `<tr><td>${esc(groupName(r.request_id))}</td><td>${effectChip(r.initial_effect)}</td><td class="num-cell">${fmt(r.event_count)}</td><td>${statusTag(r.impact_status)}</td></tr>`).join("");
  const reached = RS.impact.filter(r => r.potentially_affected_assets.includes(id));
  const providers = EDGES.filter(e => e.to === id).map(e => e.from);
  const users = EDGES.filter(e => e.from === id).map(e => e.to);

  const body = `
    <p>${esc(a.func)}</p>
    <div class="grid cols-2 mt">
      <div class="box">${field("Receives", esc(a.inputs))}</div>
      <div class="box">${field("Sends", esc(a.outputs))}</div>
      <div class="box">${field("Depends on", assetChips(providers))}</div>
      <div class="box">${field("Used by", assetChips(users))}</div>
    </div>
    <h3 class="mt">${ic("shield")} How attacks reach it</h3>${attacks}
    <h3 class="mt">${ic("impact")} Effects that start here</h3>
    ${starts ? `<div class="table-wrap"><table><tr><th>Attack group</th><th>First effect</th><th>Events</th><th>Result</th></tr>${starts}</table></div>` : '<p class="muted small">None in the test data.</p>'}
    <h3 class="mt">${ic("network")} Can be affected through another asset</h3>
    ${reached.length ? reached.map(spreadRowsFor(id)).join("") : '<p class="muted small">Not in the current results.</p>'}`;
  const foot = a.edges.length ? `<button class="btn primary" data-edge-go="${a.edges[0]}">${ic("network")} View on map</button>` : "";
  openDialog("Asset · " + id, `${a.icon} ${esc(a.name)}`, body, foot);
}

// rows of one impact result that end at a given asset
function spreadRowsFor(id) {
  return imp => {
    const only = Object.assign({}, imp);
    const keep = imp.paths.map((p, i) => [p, i]).filter(([p]) => p.split(" via ")[0].split(" -> ").pop() === id);
    only.paths = keep.map(x => x[0]);
    only.conditions_to_verify = imp.conditions_to_verify.length === imp.paths.length ? keep.map(x => imp.conditions_to_verify[x[1]]) : [];
    return `<p class="tiny muted">${esc(groupName(imp.request_id))} · ${fmt(imp.event_count)} events</p>` + spreadRows(only);
  };
}

// ---------- Dependency Map ----------

const mapView = { request: null };

pages.graph = function () {
  setTitle("Dependency Map", "Which railway assets depend on each other, and where an attack can spread");
  const sel = getEdge(state.edge) || EDGES[0];
  const imp = mapView.request ? impactFor(mapView.request) : null;
  const opts = `<option value="">Choose an attack to show it on the map…</option>` + RS.impact.map(r =>
    `<option value="${esc(r.request_id)}" ${r.request_id === mapView.request ? "selected" : ""}>${esc(groupName(r.request_id))} (${fmt(r.event_count)} events)</option>`).join("");

  const attackPanel = imp ? `<div class="card">
      <p class="kicker small">Attack on the map</p>
      <h3>${assetIcon(imp.target_asset_id)} ${esc(groupName(imp.request_id))}</h3>
      ${field("First effect", effectChip(imp.initial_effect))}
      ${field("Result", statusTag(imp.impact_status))}
      <p class="small">${esc(impactSentence(imp))}</p>
      ${spreadRows(imp)}
      ${field("A simple method would mark", assetChips(imp.direct_baseline_assets))}
      <p class="tiny muted">The simple method marks every asset directly connected to the attacked one. RailShield marks only the assets the effect can really reach.</p>
      <button class="btn small" data-map-clear>Clear the map</button>
    </div>` : `<div class="card soft"><p class="small muted">${ic("info")} Choose an attack above to see where it starts (amber) and which assets it can reach (red).</p></div>`;

  const rules = RULES.filter(r => r.edge === sel.id);
  const linkPanel = `<div class="card mt">
      <p class="kicker small">Selected link</p>
      <div class="spread-line">${assetChip(sel.from)}<span class="spread-arrow">${ic("arrow")}</span>${assetChip(sel.to)}</div>
      <p class="small mt"><strong>${esc(assetName(sel.to))}</strong> depends on <strong>${esc(assetName(sel.from))}</strong> for: ${esc(sel.meaning.charAt(0).toLowerCase() + sel.meaning.slice(1))}.</p>
      <div class="label tiny muted mt">Effects that can travel on this link</div>
      ${rules.length ? rules.map(r => `<div class="spread small">${effectIcon(r.needs)} ${esc(effectName(r.needs))} at ${esc(assetName(sel.from))}
         <span class="spread-arrow">${ic("arrow")}</span> ${effectIcon(r.gives)} ${esc(effectName(r.gives))} at ${esc(assetName(sel.to))}</div>`).join("") : '<p class="small muted">None confirmed yet.</p>'}
    </div>`;

  const links = EDGES.map(e => `<button class="link-row ${e.id === sel.id ? "selected" : ""}" data-edge-select="${e.id}">
      ${assetChip(e.from)}<span class="spread-arrow">${ic("arrow")}</span>${assetChip(e.to)}
      <span class="small muted link-meaning">${esc(e.meaning)}</span>
      <span class="tag ${RULES.some(r => r.edge === e.id) ? "teal" : "grey"}">${RULES.filter(r => r.edge === e.id).length} effect${RULES.filter(r => r.edge === e.id).length === 1 ? "" : "s"}</span></button>`).join("");

  const entries = RS.registry.mapping_table.filter(m => m.mapping_status === "mapped").map(m => `<tr>
      <td>${esc(m.dataset === "STSRS" ? attackName(m.identifier_value) : { scada_hmi: "Attacks on the SCADA / HMI host", modbus_server: "Attacks on the field controller", web_server: "Attacks on the web server" }[m.identifier_value])}</td>
      <td>${ic("plug")} ${esc(CHANNEL_NAMES[m.channel_id])}</td><td>${ic("entry")} ${esc(ENTRY_NAMES[m.entry_point_id])}</td><td>${assetChip(m.asset_id)}</td></tr>`).join("");

  return `
    <div class="map-layout">
      <div>
        <div class="card">
          <div class="filters"><select id="map-request" aria-label="Show an attack on the map">${opts}</select></div>
          <div class="graph-box">${drawGraph({ target: imp ? imp.target_asset_id : null, affected: imp ? imp.potentially_affected_assets : [], baseline: imp ? imp.direct_baseline_assets : [], redEdges: pathEdges(imp), selectedEdge: sel.id })}</div>
          ${LEGEND}
          <p class="tiny muted">Arrows point from the asset that gives a service to the asset that needs it. Click an arrow or an asset to see the link. Railway IT Services has no link to the train-control assets: the IT network is kept separate.</p>
        </div>
      </div>
      <div>${attackPanel}${linkPanel}</div>
    </div>
    <div class="card mt">
      <h3>${ic("list")} All links</h3>
      <div class="link-list">${links}</div>
    </div>
    <div class="card mt">
      <h3>${ic("entry")} How attacks enter</h3>
      <p class="muted small">An attack never jumps straight to an asset: it travels on a channel and comes in through an entry point.</p>
      <div class="table-wrap"><table><tr><th>Attack</th><th>Channel</th><th>Entry point</th><th>Asset</th></tr>${entries}</table></div>
    </div>`;
};

// ---------- Scenarios & Evaluation ----------

const SCENARIOS = {
  DoS: { request: "STSRS:A01:train_supervision_degraded", title: "Denial of service", icon: "off",
         text: "Floods the control centre server, so messages between trains and the centre arrive late or not at all." },
  Jamming: { request: "STSRS:A04:communication_degraded", title: "Radio jamming", icon: "radio",
             text: "Adds noise to the train radio channel, so radio messages are corrupted or lost." },
  Replay: { request: "STSRS:A04:message_integrity_compromised", title: "Message replay", icon: "unlock",
            text: "Sends old radio messages again. No published measurement exists, so it is shown as a demonstration only." }
};

function evalRow(scenario, method) {
  return RS.evaluation_by_scenario.find(r => r.scenario === scenario && r.view === "all assets" && r.method.indexOf(method) === 0);
}

pages.evaluation = function () {
  setTitle("Scenarios & Evaluation", "Does RailShield predict the right affected assets?");
  const tot = m => RS.evaluation_totals.find(r => r.method.indexOf(m) === 0 && r.view === "all assets");
  const ours = tot("RailShield"), base = tot("Direct");

  const boxes = Object.entries(SCENARIOS).map(([k, s]) => {
    const r = evalRow(k, "RailShield"), b = evalRow(k, "Direct");
    const imp = impactFor(s.request);
    return `<button class="card scenario-tile" data-open-scenario="${k}">
      <div class="asset-top"><span class="asset-ic">${ic(s.icon)}</span><div><h3>${s.title}</h3><p class="tiny muted">${fmt(imp.event_count)} events detected</p></div></div>
      <p class="small">${s.text}</p>
      ${r ? `<div class="score-row"><span>RailShield <strong>${r.TP} correct · ${r.FP} extra · ${r.FN} missed</strong></span>
             <span class="muted">Simple method ${b.TP} · ${b.FP} · ${b.FN}</span></div>`
          : `<div class="score-row"><span class="tag grey">Demonstration only</span></div>`}
      <span class="link-btn">See details →</span>
    </button>`;
  }).join("");

  return `
    <div class="card purpose">
      <h3>${ic("target")} What this page checks</h3>
      <p class="small">For each attack, RailShield predicts which assets will be affected. We compare that prediction with what an independent published simulation of the same attack actually observed, and with a simple method that marks every directly connected asset.</p>
    </div>
    <div class="grid cols-3 mt">
      <div class="card stat-big"><span class="tiny muted">RailShield score (F1, all assets)</span><strong>${Number(ours.f1).toFixed(3)}</strong><span class="tiny muted">${ours.TP} correct · ${ours.FP} extra · ${ours.FN} missed</span></div>
      <div class="card stat-big"><span class="tiny muted">Simple method score (F1)</span><strong>${Number(base.f1).toFixed(3)}</strong><span class="tiny muted">${base.TP} correct · ${base.FP} extra · ${base.FN} missed</span></div>
      <div class="card stat-big"><span class="tiny muted">Only the assets in the simulation</span><strong>1.000</strong><span class="tiny muted">Both methods are fully correct</span></div>
    </div>
    <h3 class="section-title">${ic("flag")} Attack scenarios <span class="tiny muted">— choose one to see the details</span></h3>
    <div class="grid cols-3">${boxes}</div>
    <p class="tiny muted mt">F1 is 1.0 when every predicted asset was observed and no observed asset was missed. Two scenarios from one study show that the method works as designed; they are not a general accuracy claim.</p>`;
};

function openScenario(k) {
  const s = SCENARIOS[k];
  const imp = impactFor(s.request);
  const ref = RS.evaluation_reference.find(r => r.scenario === k);
  const observed = ref ? ref.observed_affected_assets.split(";") : [];
  const ours = [imp.target_asset_id, ...imp.potentially_affected_assets];
  const base = [imp.target_asset_id, ...imp.direct_baseline_assets];
  const map = RS.registry.mapping_table.find(m => m.identifier_value === k) || {};
  const measures = RS.evidence.filter(e => e.scenario.split(";").includes(k) && e.evidence_type === "observed_effect")
    .map(e => `<li>${esc(e.statement)}: <strong>${esc(e.value)} ${esc(e.unit)}</strong></li>`).join("");

  const mark = (p, a) => !ref ? (p ? `${ic("check")} Predicted` : "—")
    : p && observed.includes(a) ? `<span class="ok-word">${ic("check")} Correct</span>`
    : p ? `<span class="bad-word">${ic("x")} Extra</span>` : observed.includes(a) ? `<span class="bad-word">Missed</span>` : "—";
  const rows = ASSETS.filter(a => ours.includes(a.id) || base.includes(a.id) || observed.includes(a.id)).map(a =>
    `<tr><td>${assetChip(a.id)}</td><td>${mark(ours.includes(a.id), a.id)}</td><td>${mark(base.includes(a.id), a.id)}</td>
     <td>${ref ? (observed.includes(a.id) ? `${ic("eye")} Affected` : "Not affected / not simulated") : "No measurement"}</td></tr>`).join("");
  const r = evalRow(k, "RailShield"), b = evalRow(k, "Direct");

  const body = `
    <p>${s.text}</p>
    ${flow([
      { icon: "scan", label: "Detected", value: fmt(imp.event_count) + " events" },
      { icon: "entry", label: "Entry point", value: esc(ENTRY_NAMES[map.entry_point_id] || "—") },
      { icon: ASSET_ICONS[imp.target_asset_id], label: "Asset", value: esc(assetName(imp.target_asset_id)) },
      { icon: (EFFECTS[imp.initial_effect] || [0, "impact"])[1], label: "First effect", value: esc(effectName(imp.initial_effect)) }
    ])}
    <div class="grid cols-2 mt align-start">
      <div>
        <h3>${ic("network")} What RailShield predicts</h3>
        <p class="small">${esc(impactSentence(imp))}</p>
        ${spreadRows(imp)}
      </div>
      <div class="graph-mini">${drawGraph({ target: imp.target_asset_id, affected: imp.potentially_affected_assets, baseline: imp.direct_baseline_assets, redEdges: pathEdges(imp), clickable: false })}${LEGEND}</div>
    </div>
    <h3 class="mt">${ic("target")} Predicted vs observed</h3>
    <div class="table-wrap"><table><tr><th>Asset</th><th>RailShield</th><th>Simple method</th><th>Published simulation</th></tr>${rows}</table></div>
    ${r ? `<p class="small mt">Score (F1): RailShield <strong>${Number(r.f1).toFixed(3)}</strong> · simple method <strong>${Number(b.f1).toFixed(3)}</strong></p>` : ""}
    ${measures ? `<h3 class="mt">${ic("eye")} What the simulation measured</h3><ul class="small">${measures}</ul>`
               : `<div class="note">${ic("info")} No published measurement exists for this attack, so it is not scored.</div>`}`;
  openDialog("Scenario", `${ic(s.icon)} ${s.title}`, body, `<button class="btn" data-map-request="${esc(s.request)}">${ic("network")} Show on map</button>`);
}

// ---------- Model Results ----------

pages.models = function () {
  setTitle("Model Results", "How well the detection models work on test data they never saw");
  const sc = RS.detection.SCADANet, st = RS.detection.STSRS;
  const scRows = RS.model_comparison.SCADANet.map(r => `<tr class="${r.model.includes("selected") ? "row-selected" : ""}"><td>${esc(r.model)}</td><td>${r.task === "binary" ? "Attack or normal" : "Attack type"}</td><td>${pct(r.accuracy)}</td><td>${Number(r.macro_f1).toFixed(4)}</td><td>${r.fpr == null ? "—" : pct(r.fpr)}</td></tr>`).join("");
  const stRows = RS.model_comparison.STSRS.map(r => `<tr class="${r.model.includes("selected") ? "row-selected" : ""}"><td>${esc(r.model)}</td><td>${esc(r.input)}</td><td>${pct(r.accuracy)}</td><td>${Number(r.macro_f1).toFixed(4)}</td></tr>`).join("");
  return `
    <div class="grid cols-4">
      ${liveStat(ic("target"), "SCADANet accuracy", pct(sc.cascade.accuracy), "Attack type · " + fmt(sc.test_rows) + " test records")}
      ${liveStat(ic("alert"), "SCADANet false alarms", pct(sc.binary.false_positive_rate), "Normal traffic flagged as attack")}
      ${liveStat(ic("target"), "STSRS accuracy", pct(st.accuracy), fmt(st.test_rows) + " test records")}
      ${liveStat(ic("alert"), "STSRS false alarms", pct(st.binary_false_positive_rate), "Missed attacks " + pct(st.binary_false_negative_rate))}
    </div>
    <div class="grid cols-2 mt align-start">
      <div class="card">
        <h3>${ic("chart")} SCADANet models</h3>
        <div class="table-wrap"><table><tr><th>Model</th><th>Task</th><th>Accuracy</th><th>Macro F1</th><th>False alarms</th></tr>${scRows}</table></div>
        <p class="small mt"><strong>Why Random Forest:</strong> it has the best score on both tasks and about half the false alarms of the neural network.</p>
        <div class="btn-row"><button class="btn small" data-model-more="scada">${ic("info")} Details</button><button class="btn small" data-model-more="threshold">${ic("help")} How the alarm threshold was set</button></div>
      </div>
      <div class="card">
        <h3>${ic("chart")} STSRS models</h3>
        <div class="table-wrap"><table><tr><th>Model</th><th>Input</th><th>Accuracy</th><th>Macro F1</th></tr>${stRows}</table></div>
        <p class="small mt"><strong>Why Random Forest:</strong> the 99.99% models need the last 10 readings, so they react late when an attack starts. Random Forest raises the alarm from the first reading.</p>
        <div class="btn-row"><button class="btn small" data-model-more="stsrs">${ic("info")} Details</button><button class="btn small" data-model-more="gru">${ic("help")} Why not the 99.99% model?</button></div>
      </div>
    </div>
    <p class="tiny muted mt">Each model is compared with a baseline that always guesses the most common class. Models were tuned on validation data; the test data was used once. SCADANet is an industrial lab and STSRS is a simulation, so these numbers describe these datasets, not live railway traffic.</p>`;
};

function matrixTable(m, labels) {
  return `<div class="table-wrap"><table><tr><th>Actual \\ Predicted</th>${labels.map(l => `<th>${l}</th>`).join("")}</tr>${m.map((row, i) =>
    `<tr><th>${labels[i]}</th>${row.map((v, j) => `<td class="${i === j ? "diag" : ""}">${fmt(v)}</td>`).join("")}</tr>`).join("")}</table></div>`;
}

function openModelMore(kind) {
  const sc = RS.detection.SCADANet, st = RS.detection.STSRS, n = RS.model_notes;
  if (kind === "scada") openDialog("Model details", "SCADANet · Random Forest", `
    <h3>Attack or normal</h3>${matrixTable(sc.binary.confusion_matrix, ["Normal", "Attack"])}
    <p class="small mt">Precision ${pct(sc.binary.precision)} · recall ${pct(sc.binary.recall)} · false alarms ${pct(sc.binary.false_positive_rate)}</p>
    <p class="small muted">The test data comes from lab networks the model never saw during training, which is a harder and more honest test.</p>`);
  if (kind === "stsrs") openDialog("Model details", "STSRS · Random Forest", `
    ${matrixTable(st.confusion_matrix, ["Normal", "DoS", "Jamming", "Replay"])}
    <div class="table-wrap mt"><table><tr><th>Class</th><th>Precision</th><th>Recall</th><th>F1</th></tr>${Object.entries(st.per_class).map(([k, v]) =>
      `<tr><td>${k}</td><td>${pct(v.precision)}</td><td>${pct(v.recall)}</td><td>${Number(v["f1-score"]).toFixed(3)}</td></tr>`).join("")}</table></div>
    <p class="small muted mt">The test period is the last part of the simulation, so the model is tested on later data than it learned from.</p>`);
  if (kind === "threshold") openDialog("Model details", "How the alarm threshold was set", `
    <p>The SCADANet model raises an alarm when its attack score is at least <strong>${n.scada_threshold.value}</strong>.</p>
    <ul class="small"><li>The value was chosen on validation data only, never on test data.</li>
    <li>In ${n.scada_threshold.bootstraps} random resamples it was the best choice ${pct(n.scada_threshold.bootstrap_wins)} of the time, so the choice is stable.</li>
    <li>False alarms were ${pct(n.scada_threshold.val_fpr)} on validation and ${pct(n.scada_threshold.test_fpr)} on test, because the test networks are new to the model.</li></ul>`);
  if (kind === "gru") openDialog("Model details", "Why not the 99.99% model?", `
    <p>The GRU network looks at the last 10 readings of the same train. A Random Forest given the average of the same 10 readings also scores 99.99%, so the gain comes from the history, not from the type of model.</p>
    <p>The history makes it slow at the start of an attack:</p>
    <div class="table-wrap"><table><tr><th>Part of the attack</th><th>Random Forest (1 reading)</th><th>GRU (10 readings)</th></tr>${n.stsrs_onset.map(r =>
      `<tr><td>${r.position}</td><td>${pct(r.RF)}</td><td>${pct(r.GRU)}</td></tr>`).join("")}</table></div>
    <p class="small muted mt">Only ${n.stsrs_onset_rows} test records are attack starts, so the overall score hides this delay. The test period also has only two trains.</p>`);
}

// ---------- page guide ----------

const PAGE_HELP = {
  overview: ["The summary of everything RailShield found.", "Open an attack group's analysis, or show it on the map."],
  events: ["Example events from the test data, with where each attack entered and which asset it reached.", "Search or filter, then open an analysis."],
  analysis: ["One event followed step by step: detection, entry point, asset, first effect and possible impact.", "Use Show on map to see the path, or Print to keep a copy."],
  assets: ["The seven assets, most affected first.", "Click an asset to see what it does, how attacks reach it and what it can affect."],
  graph: ["Arrows go from the asset that gives a service to the asset that needs it. An effect moves on an arrow only when a confirmed rule allows it.", "Choose an attack at the top, or click an arrow to read the link."],
  evaluation: ["RailShield's predictions compared with an independent published simulation and with a simple method.", "Click a scenario to see predicted vs observed assets."],
  models: ["How well the detection models work on test data.", "Open the details for tables and explanations."],
  reports: ["Printable reports and the saved runs behind every number on this site.", "Click View to open a report, then print it or download its tables (CSV)."]
};

function showHelp() {
  let page = location.hash.replace("#/", "").split("/")[0] || "overview";
  if (page === "events" && location.hash.split("/").length > 2) page = "analysis";
  const h = PAGE_HELP[page];
  if (!h) return;
  openDialog("Guide", "How to use this page", `<h3>${ic("eye")} What you see</h3><p>${h[0]}</p><h3 class="mt">${ic("help")} What you can do</h3><p>${h[1]}</p>
    <h3 class="mt">${ic("info")} Words used on this site</h3><ul class="small">
    <li><strong>Measured effect</strong>: the same attack was measured to cause it in a published simulation.</li>
    <li><strong>Expected effect</strong>: expected from how the attack works; not measured.</li>
    <li><strong>Can affect other assets</strong>: the effect can spread, but only if the listed conditions hold.</li>
    <li><strong>Contained</strong> / <strong>Stays at this asset</strong>: no confirmed way for it to spread.</li></ul>`);
}

const topRight = document.querySelector(".topbar .top-right");
topRight.insertAdjacentHTML("afterbegin", `<button class="btn small" data-help>${ic("help")} Guide</button>`);

// ---------- clicks and inputs ----------

document.addEventListener("click", function (e) {
  const el = e.target.closest("[data-dlg-close], [data-open-asset], [data-open-scenario], [data-model-more], [data-map-request], [data-map-clear], [data-help], [data-print-page], [data-print-dialog], [data-ev-clear], [data-ev-page], [data-edge-go], #rs-dialog [data-go], [data-asset]");
  if (!el) {
    if (e.target === dlg) closeDialog();
    return;
  }
  if (el.matches("[data-asset]")) { e.stopPropagation(); openAsset(el.dataset.asset); return; }
  if (el.dataset.dlgClose !== undefined) { closeDialog(); return; }
  if (el.dataset.openAsset) { openAsset(el.dataset.openAsset); return; }
  if (el.dataset.openScenario) { openScenario(el.dataset.openScenario); return; }
  if (el.dataset.modelMore) { openModelMore(el.dataset.modelMore); return; }
  if (el.dataset.help !== undefined) { showHelp(); return; }
  if (el.dataset.printPage !== undefined) { window.print(); return; }
  if (el.dataset.printDialog !== undefined) { printDialog(); return; }
  if (el.dataset.evClear !== undefined) { evFilter.search = ""; evFilter.dataset = "All"; evFilter.result = "All"; evFilter.page = 0; showPage(); return; }
  if (el.dataset.evPage) { evFilter.page += Number(el.dataset.evPage); showPage(); return; }
  if (el.dataset.mapClear !== undefined) { mapView.request = null; showPage(); return; }
  if (el.dataset.mapRequest) {
    closeDialog();
    mapView.request = el.dataset.mapRequest;
    const imp = impactFor(mapView.request);
    const e1 = pathEdges(imp)[0] || (getAsset(imp.target_asset_id).edges[0]);
    if (e1) state.edge = e1;
    if (location.hash === "#/graph") showPage(); else location.hash = "#/graph";
    window.scrollTo(0, 0);
    return;
  }
  if (el.dataset.edgeGo) { closeDialog(); state.edge = el.dataset.edgeGo; if (location.hash === "#/graph") showPage(); else location.hash = "#/graph"; return; }
  if (el.dataset.go) { closeDialog(); location.hash = el.dataset.go; }
}, true);

document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeDialog(); });

new MutationObserver(function () {
  const s = document.getElementById("ev-search");
  if (s && !s.dataset.bound) {
    s.dataset.bound = "1";
    s.value = evFilter.search;
    s.addEventListener("input", function () {
      evFilter.search = s.value; evFilter.page = 0; showPage();
      const box = document.getElementById("ev-search"); box.focus(); box.setSelectionRange(box.value.length, box.value.length);
    });
    document.getElementById("ev-dataset").addEventListener("change", e => { evFilter.dataset = e.target.value; evFilter.page = 0; showPage(); });
    document.getElementById("ev-result").addEventListener("change", e => { evFilter.result = e.target.value; evFilter.page = 0; showPage(); });
  }
  const m = document.getElementById("map-request");
  if (m && !m.dataset.bound) {
    m.dataset.bound = "1";
    m.addEventListener("change", e => {
      mapView.request = e.target.value || null;
      if (mapView.request) { const p = pathEdges(impactFor(mapView.request))[0]; if (p) state.edge = p; }
      showPage();
    });
  }
}).observe(content, { childList: true });

// A07 has no link, so a click on it opens its details instead
content.addEventListener("click", function (e) {
  const el = e.target.closest('[data-node="A07"]');
  if (!el) return;
  e.stopPropagation();
  openAsset("A07");
}, true);

delete pages.communications;

window.addEventListener("hashchange", () => window.scrollTo(0, 0));
