// RailShield — Inspect panel, page guides and suggested next steps
// Everything runs in the browser from the results snapshot (results.js). No backend.

// ---------- the side panel ----------

const drawer = document.createElement("aside");
drawer.id = "rs-drawer";
drawer.className = "drawer";
drawer.setAttribute("role", "dialog");
drawer.setAttribute("aria-modal", "true");
drawer.setAttribute("aria-labelledby", "rs-drawer-title");
drawer.innerHTML = `
  <div class="drawer-head">
    <div><p class="kicker small" id="rs-drawer-kicker"></p><h2 id="rs-drawer-title"></h2></div>
    <button class="btn small" data-drawer-close aria-label="Close panel">Close ×</button>
  </div>
  <div class="drawer-body" id="rs-drawer-body"></div>
  <div class="drawer-foot" id="rs-drawer-foot"></div>`;
const shade = document.createElement("div");
shade.className = "drawer-shade";
shade.setAttribute("data-drawer-close", "");
document.body.appendChild(shade);
document.body.appendChild(drawer);

let lastFocus = null;

function openDrawer(kicker, title, body, foot) {
  lastFocus = document.activeElement;
  document.getElementById("rs-drawer-kicker").innerHTML = kicker;
  document.getElementById("rs-drawer-title").innerHTML = title;
  document.getElementById("rs-drawer-body").innerHTML = body;
  document.getElementById("rs-drawer-foot").innerHTML = foot || "";
  document.getElementById("rs-drawer-body").scrollTop = 0;
  document.body.classList.add("drawer-open");
  drawer.querySelector("[data-drawer-close]").focus();
}

function closeDrawer() {
  if (!document.body.classList.contains("drawer-open")) return;
  document.body.classList.remove("drawer-open");
  if (lastFocus && document.body.contains(lastFocus)) lastFocus.focus();
}

function toast(text) {
  const t = document.createElement("div");
  t.className = "toast";
  t.setAttribute("role", "status");
  t.textContent = text;
  document.body.appendChild(t);
  setTimeout(() => t.classList.add("show"), 10);
  setTimeout(() => { t.classList.remove("show"); setTimeout(() => t.remove(), 300); }, 2600);
}

// ---------- plain-language text ----------

// what the user can do next (guidance for the operator, not an automatic action)
const NEXT_STEPS = {
  normal: ["No action needed: the model classified this record as normal traffic."],
  out_of_scope: ["The target is outside the modelled railway network. Pass it to the IT security team.",
                 "No railway impact is calculated for it."],
  no_functional_effect: ["This is reconnaissance (scanning): it collects information but does not change any function.",
                         "Watch the same source for a follow-up attack on the same asset."],
  potential_only: ["The effect is possible but not established. Check the asset logs before acting."],
  potential_impact: ["Check the conditions listed under “Conditions to verify” on each asset that may be affected.",
                     "Prepare for degraded operation of those assets until the conditions are ruled out.",
                     "Open the dependency map to see which link the effect can travel along."],
  contained: ["Handle the attack inside its own zone: the attacked asset has no documented link to other railway assets.",
              "Confirm that the separation between the IT zone and the control zones is in place."],
  no_supported_propagation: ["Investigate the attacked asset directly.",
                             "Links to other assets exist, but no published rule yet says how this effect spreads, so do not treat it as harmless."]
};

function nextStepsFor(ev, imp) {
  if (ev.mapping === "not_applicable") return NEXT_STEPS.normal;
  if (ev.mapping !== "mapped") return NEXT_STEPS.out_of_scope;
  if (imp) return NEXT_STEPS[imp.impact_status] || [];
  return NEXT_STEPS[ev.effect_status] || [];
}

function stepsList(items) {
  return `<ul class="next-steps">${items.map(t => `<li>${esc(t)}</li>`).join("")}</ul>`;
}

// one sentence that explains the whole event
function storyOf(ev, imp) {
  const right = ev.predicted === ev.actual ? "" : ` (the true label was ${esc(ev.actual)})`;
  let text = `The ${esc(ev.dataset)} model classified test row ${fmt(ev.row)} as <strong>${esc(ev.predicted)}</strong>${right}. `;
  if (ev.mapping === "not_applicable") return text + "Normal traffic is not analysed further.";
  if (ev.mapping !== "mapped") return text + `It was not linked to a railway asset: ${esc(ev.mapping_reason)}.`;
  text += `It entered through ${esc(ev.entry)} and reached <strong>${esc(assetName(ev.asset))}</strong>. `;
  text += ev.effect ? `Its first effect on that asset is <strong>${nice(ev.effect)}</strong>. ` : "It has no functional effect on the asset. ";
  if (!imp) return text;
  if (imp.impact_status === "potential_impact")
    return text + `Through documented dependencies it can also affect <strong>${imp.potentially_affected_assets.map(assetName).join(" and ")}</strong>, if the listed conditions hold.`;
  if (imp.impact_status === "contained") return text + "The effect stays inside this asset's zone.";
  return text + "No documented rule lets this effect move to another asset.";
}

// one stage of the timeline (click to open)
function stage(num, title, summary, detail, state) {
  return `<details class="stage-item ${state}" ${num === 1 ? "open" : ""}>
    <summary><span class="circle ${state === "off" ? "grey" : ""}">${num}</span>
      <span><strong>${title}</strong><br><span class="tiny muted">${summary}</span></span></summary>
    <div class="stage-detail">${detail}</div>
  </details>`;
}

// ---------- Inspect: one event ----------

function inspectEvent(id) {
  const ev = rsEvent(id);
  if (!ev) return;
  const imp = ev.request ? impactFor(ev.request) : null;
  const mapped = ev.mapping === "mapped";
  const normal = ev.mapping === "not_applicable";
  const channel = RS.registry.channels.find(c => c.channel_id === ev.channel) || {};
  const entry = RS.registry.entry_points.find(p => p.entry_point_id === ev.entry) || {};
  const correct = ev.predicted === ev.actual;

  const timeline =
    stage(1, "Detection", `${esc(ev.predicted)} · ${correct ? "correct" : "true label " + esc(ev.actual)}`,
      `${field("Model", esc(ev.model))}
       ${field(ev.dataset === "STSRS" ? "Model confidence" : "Attack probability", ev.score + ` <span class="tiny muted">(${ev.score >= 0.9 ? "high" : ev.score >= 0.6 ? "medium" : "low"})</span>`)}
       ${ev.dataset === "STSRS" ? field("Train · signal · time", esc(ev.train) + " · " + esc(ev.signal) + " · " + esc(ev.time))
                                 : field("Traffic", esc(ev.src) + " → " + esc(ev.dst) + " · " + esc(ev.protocol))}`, "on") +
    stage(2, "Entry point", mapped ? `${esc(ev.entry)} on ${esc(ev.channel)}` : (normal ? "Not needed" : "Outside the network"),
      mapped ? `${field("Channel", esc(channel.channel_name) + " (" + esc(channel.transport) + ")")}
                ${field("Entry point", esc(entry.entry_type))}
                ${ev.technique ? field("Attack technique", "MITRE ATT&CK for ICS " + esc(ev.technique)) : ""}`
             : `<p class="small muted">${esc(ev.mapping_reason || "Normal traffic.")}</p>`, mapped ? "on" : "off") +
    stage(3, "Asset", mapped ? esc(assetName(ev.asset)) : "—",
      mapped ? `${field("Function", esc((getAsset(ev.asset) || {}).summary || ""))}
                ${field("Why this asset", esc(ev.mapping_reason))}
                ${field("Evidence", evidenceList(ev.mapping_evidence))}
                <button class="link-btn" data-inspect-asset="${ev.asset}">Inspect this asset →</button>`
             : `<p class="small muted">No asset.</p>`, mapped ? "on" : "off") +
    stage(4, "Initial effect", ev.effect ? nice(ev.effect) : (STATUS_TAGS[ev.effect_status] || [0, "None"])[1],
      `${field("Effect", (ev.effect ? nice(ev.effect) + " " : "") + statusTag(ev.effect_status))}
       <p class="small muted">${esc(STATUS_HELP[ev.effect_status] || "")}</p>
       ${ev.effect_evidence ? field("Evidence", evidenceList(ev.effect_evidence)) : ""}`, ev.effect ? "on" : "off") +
    stage(5, "Potential impact", imp ? (STATUS_TAGS[imp.impact_status] || [0, ""])[1] : "Not started",
      imp ? `${field("Status", statusTag(imp.impact_status))}
             ${field("May also affect", imp.potentially_affected_assets.map(assetName).join(", ") || "No other asset")}
             <div class="field"><div class="label">Path, rule and source</div><ul class="small">${explainPaths(imp)}</ul></div>
             <div class="field"><div class="label">Conditions to verify</div><ul class="small">${imp.conditions_to_verify.map(c => `<li>${esc(c)}</li>`).join("") || "<li>None</li>"}</ul></div>
             ${field("Simple baseline would mark", imp.direct_baseline_assets.map(assetName).join(", ") || "Nothing")}`
          : `<p class="small muted">This event does not start an impact analysis.</p>`, imp && imp.impact_status === "potential_impact" ? "alert" : (imp ? "on" : "off"));

  const graph = mapped ? `<div class="mini-graph">${drawGraph({ target: ev.asset, affected: imp ? imp.potentially_affected_assets : [], baseline: imp ? imp.direct_baseline_assets : [], redEdges: pathEdges(imp), clickable: false })}${LEGEND}</div>` : "";

  const body = `
    <div class="story">${storyOf(ev, imp)}</div>
    <h3 class="mt">${ic("list")} Step by step <span class="tiny muted">(click a step to open it)</span></h3>
    <div class="timeline">${timeline}</div>
    ${graph}
    <h3 class="mt">${ic("flag")} Suggested next steps</h3>
    ${stepsList(nextStepsFor(ev, imp))}
    <p class="tiny muted">Guidance for the operator. RailShield does not change any system by itself.</p>`;

  const foot = `
    <button class="btn primary" data-go-close="#/events/${esc(ev.id)}">Open full analysis</button>
    ${imp ? `<button class="btn outline" data-rs-overlay="${esc(ev.request)}" data-drawer-close>${ic("network")} Show on map</button>
             <button class="btn outline" data-rs-report="${esc(ev.request)}" data-drawer-close>${ic("report")} Report</button>` : ""}
    <button class="btn outline" data-rs-download="${esc(ev.id)}" data-toast="Analysis downloaded">${ic("download")} JSON</button>`;

  openDrawer(`Inspect event · ${esc(ev.dataset)}`, `${esc(ev.id)} ${attackTag(ev.predicted)}`, body, foot);
}

// ---------- Inspect: one asset ----------

function inspectAsset(id) {
  const a = getAsset(id);
  if (!a) return;
  const counts = RS.summary.SCADANet.assets[id] || 0;
  const countsSt = RS.summary.STSRS.assets[id] || 0;
  const attacks = RS.registry.attack_paths.filter(p => p.asset_id.split("/").map(x => x.trim()).includes(id));
  const starts = RS.impact.filter(r => r.target_asset_id === id);
  const reached = RS.impact.filter(r => r.potentially_affected_assets.includes(id));
  const providers = EDGES.filter(e => e.to === id);
  const dependents = EDGES.filter(e => e.from === id);

  let summary = `<strong>${esc(a.name)}</strong> ${esc(a.summary)} `;
  summary += counts + countsSt
    ? `In the test data, <strong>${fmt(counts + countsSt)}</strong> attack events reach it directly.`
    : "No attack in the test data reaches it directly.";
  if (reached.length) summary += ` It can be affected indirectly by ${reached.length} attack group${reached.length > 1 ? "s" : ""} on other assets.`;

  const attackList = attacks.length
    ? `<ul class="small">${attacks.map(p => `<li>${attackTag(p.attack_class)} via ${esc(p.entry_point_id)} (${esc(p.dataset)})</li>`).join("")}</ul>`
    : `<p class="small muted">None in the current datasets.</p>`;
  const startList = starts.length
    ? `<ul class="small">${starts.map(r => `<li>${nice(r.initial_effect)} · ${fmt(r.event_count)} events · ${statusTag(r.impact_status)}</li>`).join("")}</ul>`
    : `<p class="small muted">None.</p>`;
  const reachList = reached.length
    ? `<ul class="small">${reached.map(r => `<li>from ${assetName(r.target_asset_id)} (${nice(r.initial_effect)}) <button class="link-btn" data-rs-overlay="${esc(r.request_id)}" data-drawer-close>show on map</button></li>`).join("")}</ul>`
    : `<p class="small muted">Not in the current results.</p>`;

  const body = `
    <div class="story">${summary}</div>
    <div class="grid cols-2 mt">
      <div class="box">${field("Zone", a.zone)}</div>
      <div class="box">${field("Attack events", fmt(counts + countsSt))}</div>
      <div class="box">${field("Depends on", providers.map(e => assetName(e.from)).join(", ") || "None")}</div>
      <div class="box">${field("Used by", dependents.map(e => assetName(e.to)).join(", ") || "None")}</div>
    </div>
    <h3 class="mt">${ic("shield")} Attacks that reach it</h3>${attackList}
    <h3 class="mt">${ic("impact")} Effects that start here</h3>${startList}
    <h3 class="mt">${ic("network")} Can be affected through another asset</h3>${reachList}
    <div class="mini-graph">${drawGraph({ target: id, affected: [], baseline: [], redEdges: [], clickable: false })}</div>`;

  const foot = `<button class="btn primary" data-asset-close="${id}">Open asset details</button>
    ${a.edges.length ? `<button class="btn outline" data-edge="${a.edges[0]}" data-drawer-close>${ic("network")} View on map</button>` : ""}`;

  openDrawer(`Inspect asset · ${id}`, `${a.icon} ${esc(a.name)}`, body, foot);
}

// ---------- Inspect: one impact request (an attack group) ----------

function inspectRequest(requestId) {
  const imp = impactFor(requestId);
  const req = requestFor(requestId);
  if (!imp || !req) return;
  const example = RS.events.find(e => e.request === requestId && e.predicted === e.actual) || RS.events.find(e => e.request === requestId);
  const body = `
    <div class="story">${fmt(imp.event_count)} ${esc(imp.dataset)} attack events (${esc((req.attack_classes || []).join(", "))}) reach
      <strong>${esc(assetName(imp.target_asset_id))}</strong> with the effect <strong>${nice(imp.initial_effect)}</strong>.
      ${imp.impact_status === "potential_impact" ? `They can also affect <strong>${imp.potentially_affected_assets.map(assetName).join(" and ")}</strong>.` : esc(STATUS_HELP[imp.impact_status] || "") + "."}</div>
    <div class="grid cols-2 mt">
      <div class="box">${field("Impact status", statusTag(imp.impact_status))}</div>
      <div class="box">${field("Events", fmt(imp.event_count))}</div>
      <div class="box">${field(req.mean_confidence !== undefined ? "Mean confidence" : "Mean attack probability", req.mean_confidence !== undefined ? req.mean_confidence : req.mean_attack_probability)}</div>
      <div class="box">${field("Effect evidence", nice(imp.effect_evidence_type))}</div>
    </div>
    <div class="field mt"><div class="label">Path, rule and source</div><ul class="small">${explainPaths(imp)}</ul></div>
    <div class="field"><div class="label">Conditions to verify</div><ul class="small">${imp.conditions_to_verify.map(c => `<li>${esc(c)}</li>`).join("") || "<li>None</li>"}</ul></div>
    <div class="mini-graph">${drawGraph({ target: imp.target_asset_id, affected: imp.potentially_affected_assets, baseline: imp.direct_baseline_assets, redEdges: pathEdges(imp), clickable: false })}${LEGEND}</div>
    <h3 class="mt">${ic("flag")} Suggested next steps</h3>
    ${stepsList(NEXT_STEPS[imp.impact_status] || [])}`;
  const foot = `<button class="btn primary" data-rs-overlay="${esc(requestId)}" data-drawer-close>${ic("network")} Show on map</button>
    <button class="btn outline" data-rs-report="${esc(requestId)}" data-drawer-close>${ic("report")} Report</button>
    ${example ? `<button class="btn outline" data-inspect-event="${esc(example.id)}">Example event</button>` : ""}`;
  openDrawer(`Inspect attack group · ${esc(imp.dataset)}`, `${esc(assetName(imp.target_asset_id))} · ${nice(imp.initial_effect)}`, body, foot);
}

// ---------- page guides ("How to read this page") ----------

const PAGE_HELP = {
  overview: ["What you see", "A summary of everything RailShield found in the two test datasets, from detected attacks to potential impact.",
             "Try this", "Click <strong>Inspect</strong> on an attack group to see which assets it can affect and what to check. Click an asset to see the attacks that reach it."],
  events: ["What you see", "Each row is one real test record that the model analysed. The counts at the top cover all records; the table shows examples from every group.",
           "Try this", "Use the search box or the filters, then click <strong>Inspect</strong> for a quick side panel or <strong>Open Analysis</strong> for the full page.",
           "Colours", "Teal = observed or confirmed, purple = inferred from the attack technique, amber = possible only, red = potential impact on other assets."],
  assets: ["What you see", "The seven railway assets in the model: six from the ETCS Level 2 reference architecture and A07 for the railway IT services.",
           "Try this", "Click <strong>Inspect</strong> on an asset for a quick summary, or <strong>Explore details</strong> for its full function, dependencies and attacks."],
  graph: ["What you see", "Arrows go from the asset that provides a service to the asset that depends on it. An effect can only move along an arrow when a published rule allows it.",
          "Try this", "Choose an attack in “Show an attack on the map”: amber = attacked asset, red = assets it can reach, dotted = what a simple direct-connection rule would mark. Click <strong>Inspect</strong> on a link to see its rules and sources."],
  evaluation: ["What you see", "The three STSRS attacks compared with the outcomes published in an independent simulation study [6].",
               "Try this", "Pick a scenario card. TP = correctly predicted, FP = predicted but not observed, FN = observed but missed. Replay has no published observation, so it is a demonstration only."],
  models: ["What you see", "How well each detection model works on test data it never saw during training, next to a simple baseline that always guesses the most common class.",
           "Try this", "Open the “Why…” boxes to see why the Random Forest was kept and how the attack threshold was chosen."],
  reports: ["What you see", "Printable reports for each attack group, the evaluation and the detection models, plus earlier saved runs.",
            "Try this", "Open a report, then use Print or Download. Each saved run has a fingerprint so you can check that its numbers were not changed."]
};

function currentPage() {
  return (location.hash.replace("#/", "").split("/")[0] || "overview");
}

function showHelp() {
  const page = currentPage();
  const parts = location.hash.split("/").length > 2 && page === "events"
    ? ["What you see", "One event followed through every stage: detection, entry point, asset, initial effect and potential impact, each with its source.",
       "Try this", "Click an evidence ID to open the source. Use <strong>Show on map</strong> to see the path on the dependency map."]
    : PAGE_HELP[page];
  if (!parts) return;
  let html = "";
  for (let i = 0; i < parts.length; i += 2) html += `<h3 class="${i ? "mt" : ""}">${parts[i]}</h3><p class="small">${parts[i + 1]}</p>`;
  openDrawer("Guide", "How to read this page", html, `<button class="btn" data-drawer-close>Got it</button>`);
}

// ---------- add the buttons to the existing pages ----------

function addInspectButtons() {
  // events table and overview example table: an Inspect button next to "Open Analysis"
  content.querySelectorAll('button[data-go^="#/events/"]').forEach(btn => {
    if (btn.dataset.inspectAdded) return;
    btn.dataset.inspectAdded = "1";
    const id = decodeURIComponent(btn.dataset.go.split("/")[2]);
    btn.insertAdjacentHTML("beforebegin", `<button class="btn small" data-inspect-event="${esc(id)}">${ic("scan")} Inspect</button> `);
  });
  // asset cards
  content.querySelectorAll(".asset-card .bottom").forEach(box => {
    if (box.dataset.inspectAdded) return;
    box.dataset.inspectAdded = "1";
    const id = box.querySelector("[data-asset]").dataset.asset;
    box.insertAdjacentHTML("beforeend", `<button class="btn small" data-inspect-asset="${id}">${ic("scan")} Inspect</button>`);
  });
  // overview: the attack groups and their potential impact
  if (currentPage() === "overview" && !document.getElementById("rs-groups")) {
    const rows = RS.impact.map(r => `<tr>
      <td>${esc(r.dataset)}</td><td>${assetName(r.target_asset_id)}</td><td>${nice(r.initial_effect)}</td>
      <td>${fmt(r.event_count)}</td><td>${statusTag(r.impact_status)}</td>
      <td>${r.potentially_affected_assets.map(assetName).join(", ") || "—"}</td>
      <td><button class="btn small" data-inspect-request="${esc(r.request_id)}">${ic("scan")} Inspect</button></td></tr>`).join("");
    const pot = RS.impact.filter(r => r.impact_status === "potential_impact");
    content.insertAdjacentHTML("beforeend", `<div class="card mt" id="rs-groups">
      <div class="page-head"><h3>${ic("impact")} Attack groups and their potential impact</h3>
        <span class="pill">${pot.length} of ${RS.impact.length} can reach other assets</span></div>
      <p class="muted small">Events with the same dataset, asset and initial effect form one group, and the impact analysis runs once per group.</p>
      <table><tr><th>Dataset</th><th>Attacked asset</th><th>Initial effect</th><th>Events</th><th>Impact</th><th>May also affect</th><th></th></tr>${rows}</table></div>`);
  }
  // guide button in the page header
  const head = document.querySelector(".topbar .top-right");
  if (head && !document.getElementById("rs-help")) {
    head.insertAdjacentHTML("afterbegin", `<button id="rs-help" class="btn small" data-rs-help aria-label="How to read this page">${ic("info")} Guide</button>`);
  }
}

new MutationObserver(addInspectButtons).observe(content, { childList: true });
addInspectButtons();

// ---------- clicks ----------

document.addEventListener("click", function (e) {
  const el = e.target.closest("[data-inspect-event], [data-inspect-asset], [data-inspect-request], [data-rs-help], [data-drawer-close], [data-go-close], [data-asset-close], [data-toast]");
  if (!el) return;
  if (el.dataset.toast !== undefined) toast(el.dataset.toast);
  if (el.dataset.inspectEvent) { inspectEvent(el.dataset.inspectEvent); return; }
  if (el.dataset.inspectAsset) { inspectAsset(el.dataset.inspectAsset); return; }
  if (el.dataset.inspectRequest) { inspectRequest(el.dataset.inspectRequest); return; }
  if (el.dataset.rsHelp !== undefined) { showHelp(); return; }
  if (el.dataset.goClose) { closeDrawer(); location.hash = el.dataset.goClose; return; }
  if (el.dataset.assetClose) {
    closeDrawer(); state.asset = el.dataset.assetClose;
    if (location.hash === "#/assets") showPage(); else location.hash = "#/assets";
    setTimeout(() => { const d = document.getElementById("asset-detail"); if (d) d.scrollIntoView({ behavior: "smooth" }); }, 50);
    return;
  }
  if (el.dataset.drawerClose !== undefined) closeDrawer();
});

// buttons inside the drawer that belong to the existing pages (map, report, download)
drawer.addEventListener("click", function (e) {
  const el = e.target.closest("[data-rs-overlay], [data-rs-report], [data-rs-download], [data-rs-evidence], [data-edge]");
  if (!el) return;
  // re-send the click to the page handlers, which listen on #content
  const copy = el.cloneNode(true);
  copy.removeAttribute("data-toast");
  copy.removeAttribute("data-drawer-close");
  copy.style.display = "none";
  content.appendChild(copy);
  copy.click();
  copy.remove();
});

document.addEventListener("keydown", function (e) {
  if (e.key === "Escape") closeDrawer();
});

// the selected link on the dependency map: scroll the inspector into view on small screens
content.addEventListener("click", function (e) {
  if (!e.target.closest("[data-edge-select]")) return;
  setTimeout(() => {
    const box = Array.from(content.querySelectorAll(".kicker")).find(k => k.textContent.includes("Relationship inspector"));
    if (box && window.innerWidth < 1100) box.closest(".card").scrollIntoView({ behavior: "smooth" });
    if (box) { const card = box.closest(".card"); card.classList.add("flash"); setTimeout(() => card.classList.remove("flash"), 900); }
  }, 30);
});
