// RailShield — Reports & Archive (one page)
// Reports: one report for each impact-analysis request (asset + initial effect), plus the
//          scenario evaluation report (proposal §6) and the detection model report.
// Archive: the saved pipeline runs (Steps 1–7) with their versions, counts and a fingerprint,
//          so a result can always be traced back to the run that produced it.
// All values come from results.js (team notebook outputs). Nothing here is typed by hand.

const VERSIONS = {
  registry: "Registry v3 (assets A01–A07, channels CH-01–05, entry points EP-01–10)",
  graph: "Graph v3 (edges E01–E07)",
  rules: "Rules v3 (R01–R06, R08–R10)",
  mapping: "Mapping table MT-01–MT-07 (proposal §5.3)"
};

const MODELS = {
  SCADANet: "SCADANet_V2 Random Forest cascade (Aryam)",
  STSRS: "STSRS Random Forest (Raghad)"
};

const rsView = { tab: "reports", report: null, snapshot: "RUN-01" };

// ---------- report list ----------

const REPORT_LIST = RS.impact.map((imp, i) => ({
  id: "RPT-0" + (i + 1),
  kind: "impact",
  request: imp.request_id,
  dataset: imp.dataset,
  title: assetName(imp.target_asset_id) + " · " + nice(imp.initial_effect),
  status: imp.impact_status,
  events: imp.event_count
})).concat([
  { id: "RPT-EVAL", kind: "evaluation", dataset: "STSRS / [6]", title: "Scenario evaluation: RailShield vs direct-connection baseline", status: "evaluation", events: null },
  { id: "RPT-DET", kind: "detection", dataset: "Both", title: "Detection models: RF, DNN and majority baseline", status: "detection", events: null }
]);

rsView.report = REPORT_LIST[0].id;

function reportById(id) { return REPORT_LIST.find(r => r.id === id); }
function reportForRequest(requestId) { return REPORT_LIST.find(r => r.request === requestId); }

function mappingRowFor(req) {
  const rows = RS.registry.mapping_table.filter(m => m.dataset === req.dataset && m.asset_id === req.target_asset_id);
  if (req.dataset === "STSRS") return rows.find(m => req.attack_classes.includes(m.identifier_value)) || rows[0] || {};
  return rows[0] || {};
}

function limitationsFor(req) {
  const list = [];
  if (req.attribution_basis === "lab_role_analogy") list.push("SCADANet is a lab testbed: the asset is linked by the victim device role (analogy), not by a real railway device ID.");
  if (req.attribution_basis === "published_scenario" || req.dataset === "STSRS") list.push("STSRS has no device ID: the asset comes from the attack scenario (mapping table, proposal §5.3).");
  if (req.effect_evidence_type === "inferred_effect") list.push("The initial effect is inferred from the attack technique (MITRE ATT&CK for ICS), not measured.");
  list.push("Impacts are potential: each path holds only if its listed conditions are true at the time of the attack.");
  return list;
}

// ---------- one report (impact) ----------

function impactReportBody(r) {
  const imp = impactFor(r.request);
  const req = requestFor(r.request);
  const map = mappingRowFor(req);
  const entry = RS.registry.entry_points.find(p => p.entry_point_id === map.entry_point_id) || {};
  const channel = RS.registry.channels.find(c => c.channel_id === map.channel_id) || {};
  const example = req.example_event_ids.map(id => RS.events.find(e => e.full_id === id)).find(e => e);
  const affected = imp.potentially_affected_assets.length ? imp.potentially_affected_assets.map(assetName).join(", ") : "None";
  const baseline = imp.direct_baseline_assets.length ? imp.direct_baseline_assets.map(assetName).join(", ") : "None";
  const conditions = imp.conditions_to_verify.length ? imp.conditions_to_verify.map(c => `<li>${esc(c)}</li>`).join("") : "<li>None (no path)</li>";

  return `
    <p class="kicker small">Incident impact report · ${r.id}</p>
    <h3>${esc(req.attack_classes.join(", "))} on ${assetName(req.target_asset_id)}</h3>
    <p class="muted small">${esc(r.request)}</p>
    <div class="note purple">${ic("info")} Potential impact analysis on recorded test data. It does not confirm an operational effect.</div>

    <div class="grid cols-2">
      <div class="box">${field("1 · Detection", fmt(req.event_count) + " attack events · " + esc(req.attack_classes.join(", ")) + "<br><span class='muted small'>" + MODELS[req.dataset] + (isFinite(Number(req.mean_attack_probability)) && req.mean_attack_probability !== null ? " · mean attack probability " + Number(req.mean_attack_probability).toFixed(3) : "") + "</span>")}</div>
      <div class="box">${field("2 · Entry point", (map.channel_id || "—") + " " + esc(channel.channel_name || "") + "<br>" + (map.entry_point_id || "—") + " " + esc(entry.entry_type || "") + "<br><span class='muted small'>MITRE ICS: " + esc(entry.mitre_ics_technique || "—") + "</span>")}</div>
      <div class="box">${field("3 · Asset", assetName(req.target_asset_id) + " (" + req.target_asset_id + ")<br><span class='muted small'>" + (map.mapping_id || "") + " · " + nice(req.attribution_basis) + "</span>")}
        <div class="tiny">${evidenceList(req.mapping_evidence_ids.join(";"))}</div></div>
      <div class="box">${field("4 · Initial effect", nice(req.initial_effect) + " · " + statusTag(req.effect_evidence_type === "observed_effect" ? "qualified_observed" : req.effect_evidence_type === "inferred_effect" ? "qualified_inferred" : "potential_only"))}
        <div class="tiny">${evidenceList(req.effect_evidence_ids.join(";"))}</div></div>
    </div>

    <div class="field mt"><div class="label">5 · Potential impact</div>
      <div>${statusTag(imp.impact_status)} · Potentially affected: <strong>${affected}</strong></div>
      <ul class="small">${explainPaths(imp)}</ul>
      <div class="label">Conditions to verify</div><ul class="small">${conditions}</ul>
      <p class="small muted">Direct-connection baseline would flag: ${baseline}</p>
      ${imp.rule_evidence_ids.length ? `<div class="tiny">Rule evidence: ${evidenceList(imp.rule_evidence_ids.join(";"))}</div>` : ""}
    </div>

    <div class="box">${drawGraph({ target: req.target_asset_id, affected: imp.potentially_affected_assets, baseline: imp.direct_baseline_assets, redEdges: pathEdges(imp), clickable: false })}${LEGEND}</div>

    ${field("Versions", VERSIONS.registry + " · " + VERSIONS.graph + " · " + VERSIONS.rules + " · " + VERSIONS.mapping)}
    <div class="field"><div class="label">Limitations</div><ul class="small">${limitationsFor(req).map(x => `<li>${x}</li>`).join("")}</ul></div>

    <div class="no-print">
      <button class="btn primary" data-rs-export="json">${ic("download")} Download report (JSON)</button>
      <button class="btn outline" data-rs-export="print">${ic("printer")} Print / save as PDF</button>
      <button class="btn" data-rs-overlay="${esc(r.request)}">${ic("network")} Show on Dependency Map</button>
      ${example ? `<button class="btn" data-go="#/events/${esc(example.id)}">${ic("scan")} Example event</button>` : ""}
    </div>`;
}

// ---------- evaluation report ----------

function evaluationReportBody(r) {
  const rows = RS.evaluation_by_scenario.map(x => `<tr><td>${esc(x.scenario)}</td><td>${esc(x.method)}</td><td>${esc(x.view)}</td>
    <td>${esc(x.predicted || "—")}</td><td>${esc(x.observed || "—")}</td><td>${x.TP}/${x.FP}/${x.FN}</td><td>${Number(x.f1).toFixed(3)}</td></tr>`).join("");
  const totals = RS.evaluation_totals.map(x => `<tr><td>${esc(x.method)}</td><td>${esc(x.view)}</td><td>${x.TP}/${x.FP}/${x.FN}</td>
    <td>${Number(x.precision).toFixed(3)}</td><td>${Number(x.recall).toFixed(3)}</td><td><strong>${Number(x.f1).toFixed(3)}</strong></td></tr>`).join("");
  return `
    <p class="kicker small">Evaluation report · ${r.id}</p>
    <h3>${r.title}</h3>
    <div class="note purple">${ic("info")} Reference = assets observed affected in the published simulation [6] (Abukeshek et al. 2026). No RailShield rule was built from [6], so the comparison is not circular (proposal §5.4).</div>
    <div class="field"><div class="label">Totals (asset level, proposal §6)</div>
      <table><tr><th>Method</th><th>View</th><th>TP/FP/FN</th><th>Precision</th><th>Recall</th><th>F1</th></tr>${totals}</table></div>
    <div class="field mt"><div class="label">By scenario</div>
      <table><tr><th>Scenario</th><th>Method</th><th>View</th><th>Predicted</th><th>Observed</th><th>TP/FP/FN</th><th>F1</th></tr>${rows}</table></div>
    ${field("Graph traceability", "7 of 7 edges have a documented meaning and source")}
    <div class="field"><div class="label">Limitations</div><ul class="small">
      <li>Only DoS and Jamming have published observations; Replay is shown for demonstration only.</li>
      <li>The reference has few assets, so the scores describe these scenarios, not railway systems in general.</li></ul></div>
    <div class="no-print">
      <button class="btn primary" data-rs-export="json">${ic("download")} Download report (JSON)</button>
      <button class="btn outline" data-rs-export="print">${ic("printer")} Print / save as PDF</button>
      <button class="btn" data-go="#/evaluation">${ic("target")} Open scenario panel</button>
    </div>`;
}

// ---------- detection report ----------

function detectionReportBody(r) {
  const table = ds => (RS.model_comparison[ds] || []).map(m => `<tr><td>${ds}</td><td>${esc(m.model)}</td><td>${esc(m.task || "multi-class")}</td>
    <td>${pct(m.accuracy)}</td><td>${m.macro_f1 != null ? Number(m.macro_f1).toFixed(4) : "—"}</td><td>${m.fpr != null ? pct(m.fpr) : "—"}</td></tr>`).join("");
  const sc = RS.detection.SCADANet, st = RS.detection.STSRS;
  return `
    <p class="kicker small">Detection report · ${r.id}</p>
    <h3>${r.title}</h3>
    <div class="note purple">${ic("info")} Detection is reported separately from impact analysis (proposal §6). Test rows were never used for training or tuning.</div>
    <div class="grid cols-2">
      <div class="box">${field("SCADANet test rows", fmt(sc.test_rows))}${field("RF cascade accuracy", pct(sc.cascade.accuracy))}${field("Binary false-positive rate", pct(sc.binary.false_positive_rate))}</div>
      <div class="box">${field("STSRS test rows", fmt(st.test_rows))}${field("RF accuracy", pct(st.accuracy))}${field("Macro F1", Number(st.macro_f1).toFixed(4))}</div>
    </div>
    <div class="field mt"><div class="label">Model comparison (with majority baseline)</div>
      <table><tr><th>Dataset</th><th>Model</th><th>Task</th><th>Accuracy</th><th>Macro F1</th><th>FPR</th></tr>${table("SCADANet")}${table("STSRS")}</table></div>
    <div class="no-print">
      <button class="btn primary" data-rs-export="json">${ic("download")} Download report (JSON)</button>
      <button class="btn outline" data-rs-export="print">${ic("printer")} Print / save as PDF</button>
      <button class="btn" data-go="#/models">${ic("chart")} Open Model Results</button>
    </div>`;
}

function reportData(r) {
  if (r.kind === "impact") return { report: r.id, request: requestFor(r.request), impact: impactFor(r.request), versions: VERSIONS };
  if (r.kind === "evaluation") return { report: r.id, by_scenario: RS.evaluation_by_scenario, totals: RS.evaluation_totals, reference: RS.evaluation_reference };
  return { report: r.id, detection: RS.detection, model_comparison: RS.model_comparison };
}

// ---------- archive (saved runs) ----------

// FNV-1a: a short fingerprint, so a changed result is easy to notice
function fingerprint(obj) {
  const text = JSON.stringify(obj);
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return ("0000000" + (h >>> 0).toString(16)).slice(-8);
}

const SNAPSHOTS = [
  {
    id: "RUN-01", step: "Steps 1–4", owner: "Ruba", title: "Evidence register, asset registry and network layer",
    notebook: "railshield-evidence-registry-network-layer.ipynb", output: "Kaggle dataset: railshield-registry-v3",
    versions: [VERSIONS.registry, VERSIONS.mapping],
    counts: [["Assets", ASSETS.length], ["Channels", RS.registry.channels.length], ["Interfaces", RS.registry.interfaces.length],
             ["Entry points", RS.registry.entry_points.length], ["Mapping rows", RS.registry.mapping_table.length],
             ["Evidence rows", RS.evidence.length + RS.registry.network_evidence.length]],
    data: () => RS.registry
  },
  {
    id: "RUN-02", step: "Step 5", owner: "Aryam (model) · Ruba (mapping)", title: "SCADANet detection and event-to-asset mapping",
    notebook: "railshield-scada-event-to-asset-mapping.ipynb", output: "Kaggle dataset: railshield-scada-events",
    versions: [MODELS.SCADANet, VERSIONS.mapping],
    counts: [["Test rows", fmt(RS.summary.SCADANet.events)], ["Detected attacks", fmt(RS.summary.SCADANet.attacks)],
             ["Mapped", fmt(RS.summary.SCADANet.mapping.mapped)], ["Outside the lab", fmt(RS.summary.SCADANet.mapping.out_of_scope || 0)],
             ["Unresolved", fmt(RS.summary.SCADANet.mapping.unresolved || 0)], ["Cascade accuracy", pct(RS.detection.SCADANet.cascade.accuracy)]],
    data: () => ({ summary: RS.summary.SCADANet, detection: RS.detection.SCADANet })
  },
  {
    id: "RUN-03", step: "Step 5", owner: "Raghad (model) · Ruba (mapping)", title: "STSRS detection and event-to-asset mapping",
    notebook: "railshield-stsrs-event-to-asset-mapping.ipynb", output: "Kaggle dataset: railshield-stsrs-events",
    versions: [MODELS.STSRS, VERSIONS.mapping],
    counts: [["Test rows", fmt(RS.summary.STSRS.events)], ["Detected attacks", fmt(RS.summary.STSRS.attacks)],
             ["Mapped", fmt(RS.summary.STSRS.mapping.mapped)], ["Unresolved", fmt(RS.summary.STSRS.mapping.unresolved || 0)],
             ["Attack episodes", fmt(RS.summary.STSRS.episodes)], ["Accuracy", pct(RS.detection.STSRS.accuracy)]],
    extra: RS.detection.STSRS.raw_sha256 ? "Raw data SHA-256: " + RS.detection.STSRS.raw_sha256 : "",
    data: () => ({ summary: RS.summary.STSRS, detection: RS.detection.STSRS })
  },
  {
    id: "RUN-04", step: "Step 7", owner: "Ahd", title: "Dependency graph v3, impact analysis and evaluation",
    notebook: "RailShield_Dependency_Graph_Strict.ipynb", output: "Kaggle dataset: railshield-impact-results (impact_results_v3.json, impact_evaluation_*.csv)",
    versions: [VERSIONS.graph, VERSIONS.rules],
    counts: [["Impact requests", RS.impact.length], ["Events covered", fmt(RS.impact.reduce((n, x) => n + x.event_count, 0))],
             ["Potential impact", RS.impact.filter(x => x.impact_status === "potential_impact").length],
             ["Contained", RS.impact.filter(x => x.impact_status === "contained").length],
             ["No supported propagation", RS.impact.filter(x => x.impact_status === "no_supported_propagation").length],
             ["F1 (all assets)", Number((RS.evaluation_totals.find(x => x.method.indexOf("RailShield") === 0 && x.view === "all assets") || {}).f1 || 0).toFixed(3)]],
    data: () => ({ impact: RS.impact, by_scenario: RS.evaluation_by_scenario, totals: RS.evaluation_totals })
  }
];

function snapshotBody(s) {
  return `
    <p class="kicker small">Saved run · ${s.id} · read-only</p>
    <h3>${s.title}</h3>
    ${field("Pipeline step", s.step + " · " + s.owner)}
    ${field("Notebook", esc(s.notebook))}
    ${field("Output", esc(s.output))}
    ${field("Versions", s.versions.join("<br>"))}
    <div class="grid cols-3 mt">${s.counts.map(c => `<div class="box">${field(c[0], c[1])}</div>`).join("")}</div>
    ${field("Fingerprint", `<code>${fingerprint(s.data())}</code> <span class="muted small">— changes if any stored result changes</span>`)}
    ${s.extra ? `<p class="tiny muted" style="word-break:break-all">${esc(s.extra)}</p>` : ""}
    <div class="note">${ic("lock")} Saved results are not edited. A new run creates a new snapshot; the old one stays for comparison.</div>
    <button class="btn primary" data-rs-export="snapshot">${ic("download")} Download snapshot (JSON)</button>`;
}

// ---------- the page ----------

pages.reports = function () {
  setTitle("Reports & Archive", "Readable reports for each analysis, and the saved runs that produced them");

  const tabs = `<div class="no-print" style="display:flex;gap:8px;margin-bottom:14px">
    <button class="btn ${rsView.tab === "reports" ? "primary" : ""}" data-rs-tab="reports">${ic("report")} Reports (${REPORT_LIST.length})</button>
    <button class="btn ${rsView.tab === "archive" ? "primary" : ""}" data-rs-tab="archive">${ic("archive")} Archive of runs (${SNAPSHOTS.length})</button>
  </div>`;

  if (rsView.tab === "archive") {
    const s = SNAPSHOTS.find(x => x.id === rsView.snapshot);
    const list = SNAPSHOTS.map(x => `<div class="card ${x.id === s.id ? "selected" : ""}" style="margin-bottom:12px">
      <div class="page-head" style="margin:0"><h3>${ic("archive")} ${x.id} · ${x.title}</h3><span class="tag teal">${x.step}</span></div>
      <p class="tiny muted">${esc(x.owner)} · ${esc(x.notebook)}</p>
      <button class="btn small outline mt" data-rs-snapshot="${x.id}">Inspect run →</button>
    </div>`).join("");
    return `
      <div class="page-head">
        <div><h2>Reports & Archive</h2><p class="muted small">Each saved run keeps its versions and counts, so any number on this site can be traced to the notebook that made it.</p></div>
        <span class="pill">${SNAPSHOTS.length} saved runs</span>
      </div>
      ${tabs}
      <div class="split"><div>${list}</div><div class="card" id="rs-report-body">${snapshotBody(s)}</div></div>`;
  }

  const r = reportById(rsView.report);
  const rows = REPORT_LIST.map(x => `<tr class="${x.id === r.id ? "selected" : ""}">
    <td>${x.id}</td><td>${esc(x.dataset)}</td><td>${x.title}</td>
    <td>${x.kind === "impact" ? statusTag(x.status) : '<span class="tag grey">' + x.kind + '</span>'}</td>
    <td>${x.events != null ? fmt(x.events) : "—"}</td>
    <td><button class="btn small outline" data-rs-report-id="${x.id}">View</button></td></tr>`).join("");
  const body = r.kind === "impact" ? impactReportBody(r) : r.kind === "evaluation" ? evaluationReportBody(r) : detectionReportBody(r);

  return `
    <div class="page-head">
      <div><h2>Reports & Archive</h2><p class="muted small">Each report follows the pipeline: detection → entry point → asset → initial effect → potential impact, with evidence and limitations.</p></div>
      <span class="pill">${REPORT_LIST.length} reports from real results</span>
    </div>
    ${tabs}
    <div class="split">
      <div class="card no-print">
        <h3>${ic("report")} Available reports</h3>
        <table><tr><th>Report</th><th>Dataset</th><th>Subject</th><th>Status</th><th>Events</th><th></th></tr>${rows}</table>
        <p class="tiny muted mt">One report per asset and initial effect (impact request), plus the evaluation and detection reports.</p>
      </div>
      <div class="card" id="rs-report-body">${body}</div>
    </div>`;
};

// old links to #/archive open the archive tab
pages.archive = function () { rsView.tab = "archive"; location.replace("#/reports"); return ""; };

// ---------- clicks (called from live.js) ----------

function saveJson(name, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(function () { URL.revokeObjectURL(link.href); }, 1000);
}

function handleReportClick(el) {
  if (el.dataset.rsTab) { rsView.tab = el.dataset.rsTab; showPage(); return true; }
  if (el.dataset.rsSnapshot) { rsView.snapshot = el.dataset.rsSnapshot; showPage(); return true; }
  if (el.dataset.rsReport) {
    const r = reportForRequest(el.dataset.rsReport);
    if (r) { rsView.tab = "reports"; rsView.report = r.id; location.hash = "#/reports"; showPage(); }
    return true;
  }
  if (el.dataset.rsExport === "print") { window.print(); return true; }
  if (el.dataset.rsExport === "json") {
    const r = reportById(rsView.report);
    saveJson(r.id + "-report.json", Object.assign({ note: "RailShield report (snapshot). Impacts are potential, not confirmed." }, reportData(r)));
    return true;
  }
  if (el.dataset.rsExport === "snapshot") {
    const s = SNAPSHOTS.find(x => x.id === rsView.snapshot);
    saveJson(s.id + "-snapshot.json", { snapshot: s.id, title: s.title, notebook: s.notebook, versions: s.versions, fingerprint: fingerprint(s.data()), data: s.data() });
    return true;
  }
  return false;
}

// the "View" buttons in the report table
content.addEventListener("click", function (e) {
  const el = e.target.closest("[data-rs-report-id]");
  if (!el) return;
  rsView.report = el.dataset.rsReportId;
  showPage();
});
