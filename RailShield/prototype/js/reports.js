// RailShield — Reports & Archive (one page)
// Reports: one per attack group, plus the evaluation report and the detection report.
// Saved runs: the notebook runs that produced every number on this site.
// "View" opens the report in a dialog with Print / Save as PDF and CSV downloads. No backend.

const rsView = { tab: "reports" };

const REPORT_LIST = RS.impact.map((imp, i) => ({
  id: "RPT-0" + (i + 1), kind: "impact", request: imp.request_id, dataset: imp.dataset,
  title: groupName(imp.request_id), status: imp.impact_status, events: imp.event_count
})).concat([
  { id: "RPT-EVAL", kind: "evaluation", dataset: "STSRS", title: "Scenario evaluation: RailShield vs the simple method", events: null },
  { id: "RPT-DET", kind: "detection", dataset: "Both", title: "Detection models and baseline", events: null }
]);

function reportById(id) { return REPORT_LIST.find(r => r.id === id); }
function reportForRequest(requestId) { return REPORT_LIST.find(r => r.request === requestId); }

// ---------- CSV ----------

function csvText(rows) {
  if (!rows.length) return "";
  const cols = Object.keys(rows[0]);
  const cell = v => { const s = Array.isArray(v) ? v.join("; ") : String(v === null || v === undefined ? "" : v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  return [cols.join(",")].concat(rows.map(r => cols.map(c => cell(r[c])).join(","))).join("\n");
}
function saveCsv(name, rows) {
  const blob = new Blob([csvText(rows)], { type: "text/csv" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function impactRows(imp) {
  return {
    attack_group: groupName(imp.request_id), dataset: imp.dataset, attacked_asset: assetName(imp.target_asset_id),
    first_effect: effectName(imp.initial_effect), events: imp.event_count, result: (STATUS_TAGS[imp.impact_status] || [0, ""])[1],
    can_also_affect: imp.potentially_affected_assets.map(assetName), conditions_to_check: imp.conditions_to_verify,
    simple_method_marks: imp.direct_baseline_assets.map(assetName)
  };
}
const eventRows = list => list.map(e => ({ event: e.id, dataset: e.dataset, detected: attackName(e.predicted), actual: attackName(e.actual),
  entry_point: ENTRY_NAMES[e.entry] || "", asset: e.asset ? assetName(e.asset) : "", first_effect: e.effect ? effectName(e.effect) : "", result: (STATUS_TAGS[e.effect_status] || [0, ""])[1] }));

// files that each report or run can download
const FILES = {
  impact: r => [[r.id + "-summary.csv", () => [impactRows(impactFor(r.request))]],
                [r.id + "-example-events.csv", () => eventRows(RS.events.filter(e => e.request === r.request))]],
  evaluation: () => [["evaluation-by-scenario.csv", () => RS.evaluation_by_scenario], ["evaluation-totals.csv", () => RS.evaluation_totals]],
  detection: () => [["scadanet-models.csv", () => RS.model_comparison.SCADANet], ["stsrs-models.csv", () => RS.model_comparison.STSRS]]
};

function fileButtons(list) {
  return list.map((f, i) => `<button class="btn" data-dl="${i}">${ic("download")} ${esc(f[0])}</button>`).join("");
}
let openFiles = [];

// ---------- report bodies ----------

function impactReportBody(r) {
  const imp = impactFor(r.request), req = requestFor(r.request);
  const map = RS.registry.mapping_table.find(m => m.dataset === req.dataset && m.asset_id === req.target_asset_id
    && (req.dataset === "SCADANet" || req.attack_classes.includes(m.identifier_value))) || {};
  return `
    <div class="note purple">${ic("info")} Possible impact worked out from recorded test data. It is not confirmed damage.</div>
    <div class="mt">${flow([
      { icon: "scan", label: "Detected", value: fmt(req.event_count) + " events · " + esc(req.attack_classes.map(attackName).join(", ")) },
      { icon: "entry", label: "Entry point", value: esc(ENTRY_NAMES[map.entry_point_id] || "—") },
      { icon: ASSET_ICONS[req.target_asset_id], label: "Asset", value: esc(assetName(req.target_asset_id)) },
      { icon: (EFFECTS[req.initial_effect] || [0, "impact"])[1], label: "First effect", value: esc(effectName(req.initial_effect)) },
      { icon: "network", label: "Result", value: (STATUS_TAGS[imp.impact_status] || [0, ""])[1], state: imp.impact_status === "potential_impact" ? "alert" : "" }
    ])}</div>
    <div class="grid cols-2 mt align-start">
      <div>
        ${field("Effect type", statusTag(req.effect_evidence_type === "observed_effect" ? "qualified_observed" : "qualified_inferred"))}
        <p class="small">${esc(impactSentence(imp))}</p>
        ${spreadRows(imp)}
        ${field("A simple method would mark", assetChips(imp.direct_baseline_assets))}
        <h3 class="mt">${ic("flag")} What to do</h3>${stepsList(NEXT_STEPS[imp.impact_status] || [])}
      </div>
      <div class="graph-mini">${drawGraph({ target: imp.target_asset_id, affected: imp.potentially_affected_assets, baseline: imp.direct_baseline_assets, redEdges: pathEdges(imp), clickable: false })}${LEGEND}</div>
    </div>
    <h3 class="mt">${ic("info")} Limits of this report</h3>
    <ul class="small">
      ${req.dataset === "SCADANet" ? "<li>SCADANet is an industrial lab: the asset is the railway asset with the same role as the attacked lab device.</li>" : "<li>STSRS is a simulation: the asset comes from where this attack happens in the simulation.</li>"}
      ${req.effect_evidence_type === "observed_effect" ? "" : "<li>The first effect is expected from how the attack works; it was not measured.</li>"}
      <li>Each possible impact holds only if its conditions are true at the time of the attack.</li></ul>`;
}

function evaluationReportBody() {
  const tot = RS.evaluation_totals.filter(x => x.view === "all assets").map(x => `<tr><td>${x.method.indexOf("RailShield") === 0 ? "RailShield" : "Simple method"}</td><td>${x.TP}</td><td>${x.FP}</td><td>${x.FN}</td><td><strong>${Number(x.f1).toFixed(3)}</strong></td></tr>`).join("");
  const rows = RS.evaluation_by_scenario.filter(x => x.view === "all assets").map(x => `<tr><td>${esc(x.scenario)}</td><td>${x.method.indexOf("RailShield") === 0 ? "RailShield" : "Simple method"}</td>
    <td>${esc(String(x.predicted).split(";").map(assetName).join(", "))}</td><td>${esc(String(x.observed).split(";").map(assetName).join(", "))}</td><td>${Number(x.f1).toFixed(3)}</td></tr>`).join("");
  return `
    <p>RailShield's predicted affected assets are compared with the assets an independent published simulation observed as affected, and with a simple method that marks every directly connected asset.</p>
    <h3 class="mt">Overall (all assets)</h3>
    <div class="table-wrap"><table><tr><th>Method</th><th>Correct</th><th>Extra</th><th>Missed</th><th>F1</th></tr>${tot}</table></div>
    <h3 class="mt">By scenario</h3>
    <div class="table-wrap"><table><tr><th>Scenario</th><th>Method</th><th>Predicted</th><th>Observed</th><th>F1</th></tr>${rows}</table></div>
    <p class="small mt">On the assets that exist in the simulation only, both methods score 1.000. Message replay has no published measurement, so it is not scored.</p>`;
}

function detectionReportBody() {
  const t = (ds, rows) => rows.map(m => `<tr><td>${ds}</td><td>${esc(m.model)}</td><td>${m.task ? (m.task === "binary" ? "Attack or normal" : "Attack type") : esc(m.input)}</td><td>${pct(m.accuracy)}</td><td>${Number(m.macro_f1).toFixed(4)}</td></tr>`).join("");
  return `
    <p>Each model was tested once on test data it never saw, next to a baseline that always guesses the most common class.</p>
    <div class="table-wrap"><table><tr><th>Dataset</th><th>Model</th><th>Task / input</th><th>Accuracy</th><th>Macro F1</th></tr>
      ${t("SCADANet", RS.model_comparison.SCADANet)}${t("STSRS", RS.model_comparison.STSRS)}</table></div>
    <p class="small mt">Random Forest is used in RailShield for both datasets: best score with fewer false alarms on SCADANet, and alarms from the first reading on STSRS.</p>`;
}

function openReport(id) {
  const r = reportById(id);
  const body = r.kind === "impact" ? impactReportBody(r) : r.kind === "evaluation" ? evaluationReportBody() : detectionReportBody();
  openFiles = FILES[r.kind](r);
  const foot = `<button class="btn primary" data-print-dialog>${ic("printer")} Print / Save as PDF</button>${fileButtons(openFiles)}
    ${r.request ? `<button class="btn" data-map-request="${esc(r.request)}">${ic("network")} Show on map</button>` : ""}`;
  openDialog("Report · " + r.id, esc(r.title), body, foot);
}

// ---------- saved runs ----------

function fingerprint(obj) {
  const text = JSON.stringify(obj);
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return ("0000000" + (h >>> 0).toString(16)).slice(-8);
}

const countRows = (name) => {
  const s = RS.summary[name];
  return [{ item: "records", value: s.events }, { item: "attacks", value: s.attacks }]
    .concat(Object.entries(s.mapping).map(([k, v]) => ({ item: "link: " + (STATUS_TAGS[k] || [0, k])[1], value: v })))
    .concat(Object.entries(s.effect).map(([k, v]) => ({ item: "first effect: " + (STATUS_TAGS[k] || [0, k])[1], value: v })));
};

const SNAPSHOTS = [
  { id: "RUN-01", owner: "Ruba", title: "Asset register and network layer", notebook: "evidence-review-asset-registry",
    counts: [["Assets", ASSETS.length], ["Channels", RS.registry.channels.length], ["Entry points", RS.registry.entry_points.length], ["Mapping rows", RS.registry.mapping_table.length]],
    files: [["assets.csv", () => ASSETS.map(a => ({ id: a.id, name: a.name, role: a.tag, what_it_does: a.summary }))],
            ["channels.csv", () => RS.registry.channels.map(c => ({ channel: c.channel_id, name: c.channel_name, transport: c.transport }))],
            ["entry-points.csv", () => RS.registry.entry_points.map(p => ({ entry_point: p.entry_point_id, name: p.entry_type }))],
            ["mapping-table.csv", () => RS.registry.mapping_table.map(m => ({ dataset: m.dataset, identifier: m.identifier_value, channel: m.channel_id, entry_point: m.entry_point_id, asset: m.asset_id, status: m.mapping_status }))]],
    data: () => RS.registry },
  { id: "RUN-02", owner: "Aryam (model) · Ruba (mapping)", title: "SCADANet detection and asset mapping", notebook: "railshield-scadanet-detection-model → event-to-asset-mapping-scada",
    counts: [["Records", fmt(RS.summary.SCADANet.events)], ["Attacks", fmt(RS.summary.SCADANet.attacks)], ["Linked", fmt(RS.summary.SCADANet.mapping.mapped)], ["Outside the network", fmt(RS.summary.SCADANet.mapping.out_of_scope || 0)]],
    files: [["scadanet-counts.csv", () => countRows("SCADANet")], ["scadanet-example-events.csv", () => eventRows(RS.events.filter(e => e.dataset === "SCADANet"))]],
    data: () => ({ s: RS.summary.SCADANet, d: RS.detection.SCADANet }) },
  { id: "RUN-03", owner: "Raghad (model) · Ruba (mapping)", title: "STSRS detection and asset mapping", notebook: "railshield-stsrs-detection-model → stsrs-event-to-asset-mapping",
    counts: [["Records", fmt(RS.summary.STSRS.events)], ["Attacks", fmt(RS.summary.STSRS.attacks)], ["Linked", fmt(RS.summary.STSRS.mapping.mapped)], ["Attack periods", fmt(RS.summary.STSRS.episodes)]],
    files: [["stsrs-counts.csv", () => countRows("STSRS")], ["stsrs-example-events.csv", () => eventRows(RS.events.filter(e => e.dataset === "STSRS"))],
            ["stsrs-longest-attack-periods.csv", () => RS.top_episodes.map(p => ({ period: p.episode_id, train: p.train_id, start: p.start, end: p.end, records: p.records, attack: p.main_attack }))]],
    data: () => ({ s: RS.summary.STSRS, d: RS.detection.STSRS }) },
  { id: "RUN-04", owner: "Ahd", title: "Dependency graph, impact analysis and evaluation", notebook: "dependency-graph",
    counts: [["Attack groups", RS.impact.length], ["Can affect other assets", RS.impact.filter(x => x.impact_status === "potential_impact").length],
             ["Links", EDGES.length], ["F1 (all assets)", Number(RS.evaluation_totals.find(x => x.method.indexOf("RailShield") === 0 && x.view === "all assets").f1).toFixed(3)]],
    files: [["impact-results.csv", () => RS.impact.map(impactRows)], ["evaluation-by-scenario.csv", () => RS.evaluation_by_scenario], ["evaluation-totals.csv", () => RS.evaluation_totals]],
    data: () => ({ i: RS.impact, e: RS.evaluation_totals }) }
];

function openRun(id) {
  const s = SNAPSHOTS.find(x => x.id === id);
  openFiles = s.files;
  const body = `
    <div class="grid cols-4">${s.counts.map(c => `<div class="box">${field(c[0], `<strong>${c[1]}</strong>`)}</div>`).join("")}</div>
    ${field("Made by", esc(s.owner))}
    ${field("Notebook", esc(s.notebook))}
    ${field("Fingerprint", `<code>${fingerprint(s.data())}</code> <span class="tiny muted">changes if any saved number changes</span>`)}
    <div class="note">${ic("lock")} Saved runs are read-only. A new run is saved next to the old one, so results can be compared.</div>
    <h3 class="mt">${ic("download")} Files of this run</h3>
    <div class="btn-row">${fileButtons(openFiles)}</div>`;
  openDialog("Saved run · " + s.id, esc(s.title), body, `<button class="btn primary" data-print-dialog>${ic("printer")} Print / Save as PDF</button>`);
}

// ---------- the page ----------

pages.reports = function () {
  setTitle("Reports & Archive", "Printable reports, and the saved runs behind every number");
  const tabs = `<div class="tabs" role="tablist">
    <button class="tab ${rsView.tab === "reports" ? "active" : ""}" role="tab" aria-selected="${rsView.tab === "reports"}" data-rs-tab="reports">${ic("report")} Reports (${REPORT_LIST.length})</button>
    <button class="tab ${rsView.tab === "archive" ? "active" : ""}" role="tab" aria-selected="${rsView.tab === "archive"}" data-rs-tab="archive">${ic("archive")} Saved runs (${SNAPSHOTS.length})</button></div>`;

  if (rsView.tab === "archive") {
    return tabs + `<div class="grid cols-2">${SNAPSHOTS.map(x => `<div class="card run-card">
      <div class="card-head"><h3>${ic("archive")} ${x.id} · ${esc(x.title)}</h3></div>
      <p class="tiny muted">${esc(x.owner)}</p>
      <div class="mini-stats">${x.counts.map(c => `<div><span class="tiny muted">${c[0]}</span><strong>${c[1]}</strong></div>`).join("")}</div>
      <button class="btn small primary" data-open-run="${x.id}">View & download</button></div>`).join("")}</div>`;
  }

  const rows = REPORT_LIST.map(x => `<tr>
    <td>${x.id}</td><td><strong>${esc(x.title)}</strong><div class="tiny muted">${esc(x.dataset)}</div></td>
    <td>${x.kind === "impact" ? statusTag(x.status) : '<span class="tag grey">' + (x.kind === "evaluation" ? "Evaluation" : "Detection") + "</span>"}</td>
    <td class="num-cell">${x.events != null ? fmt(x.events) : "—"}</td>
    <td class="actions"><button class="btn small primary" data-open-report="${x.id}">View</button></td></tr>`).join("");
  return tabs + `<div class="card"><div class="table-wrap"><table>
      <tr><th>Report</th><th>Subject</th><th>Result</th><th>Events</th><th></th></tr>${rows}</table></div>
    <p class="tiny muted mt">One report per attack group, plus the evaluation and detection reports. View opens the report with Print and CSV download.</p></div>`;
};

pages.archive = function () { rsView.tab = "archive"; location.replace("#/reports"); return ""; };

document.addEventListener("click", function (e) {
  const el = e.target.closest("[data-rs-tab], [data-open-report], [data-open-run], [data-dl]");
  if (!el) return;
  if (el.dataset.rsTab) { rsView.tab = el.dataset.rsTab; showPage(); return; }
  if (el.dataset.openReport) {
    const r = reportById(el.dataset.openReport) || reportForRequest(el.dataset.openReport);
    if (r) openReport(r.id);
    return;
  }
  if (el.dataset.openRun) { openRun(el.dataset.openRun); return; }
  if (el.dataset.dl !== undefined) { const f = openFiles[Number(el.dataset.dl)]; if (f) saveCsv(f[0], f[1]()); }
});
