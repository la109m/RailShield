# RailShield

Railway cybersecurity impact analysis — Graduation Project I (Group 10).

RailShield links detected security events to modeled railway assets and explains their possible impact through documented dependencies. This repository holds the full Senior Project I work: the seven Kaggle notebooks, the impact engine code with its tests, the clickable website prototype, the asset research files and the final report.

**Live website:** https://la109m.github.io/RailShield/prototype/

> **Analysis prototype (Senior Project 1).** Not connected to live railway operations. All results come from the team's notebook runs on the SCADANet and STSRS test data. Impacts are possible impacts with conditions to check, not confirmed damage. Uploading new files needs the server planned for Senior Project 2.

## Repository structure

```
RailShield/
├── README.md
├── index.html              redirects to the prototype (for GitHub Pages)
├── notebooks/              the seven Kaggle notebooks, in running order
├── impact_engine/          dependency graph and conditional impact engine (Ahad)
│   ├── backend/src/impact/ schemas, graph and rule loaders, conditional DFS, adapters, unit tests
│   ├── backend/config/     dependency edges, propagation rules, conditions, evidence registers
│   ├── integration/        registry and sample SCADANet / STSRS records used by the tests
│   └── docs/               rule validation, condition and adapter notes
├── prototype/              clickable website prototype (HTML, CSS, JavaScript)
│   ├── index.html
│   ├── style.css           theme, colours and layout (Lama)
│   ├── ui.css              layout layer: spacing, chips, attack path, dialogs, print view
│   ├── icons.css           line-icon set
│   └── js/
│       ├── data.js         assets and dependency edges (Lama)
│       ├── app.js          page switching, login, popups (Lama)
│       ├── results.js      results snapshot from the team notebooks (do not edit by hand)
│       ├── live.js         icons, asset A07, link E07, effect rules, graph drawing, helpers
│       ├── pages.js        pages, dialogs and page guide
│       └── reports.js      reports and saved runs (view, print, CSV download)
├── research/               asset knowledge base (CSV / JSON / Markdown)
├── report/                 final report (PDF and LaTeX source) and the problems-and-solutions document
├── screenshots/            screenshots of each page and dialog
└── WEB_CHANGES.md          what changed in the website for this version
```

## Notebooks

Each notebook runs on Kaggle and saves its results as a Kaggle dataset that the next notebook reads. Every notebook ends with a validation cell that must print `PASS` for every check.

| # | Notebook | Owner | Reads | Saves |
|---|---|---|---|---|
| 1 | `1_evidence-review-asset-registry` | Ruba (with Lama's register) | asset register, published sources | `railshield-registry-v3` |
| 2 | `2_railshield-scadanet-detection-model` | Aryam | SCADANet dataset | `scada-output` |
| 3 | `3_railshield-stsrs-detection-model` | Raghad | STSRS dataset | `railshield-stsrs-detection-outputs` |
| 4 | `4_event-to-asset-mapping-scada` | Ruba | 1 + 2 + raw SCADANet | `railshield-scada-events` |
| 5 | `5_stsrs-event-to-asset-mapping` | Ruba | 1 + 3 + raw STSRS | STSRS events and impact requests |
| 6 | `6_dependency-graph` | Ahad | 1 + 4 + 5 + impact engine | `railshield-impact-results` |
| 7 | `7_railshield-end-to-end-system-test` | Ruba | outputs of 1–6 | hand-off checks, proposal checklist |

**Run order:** 1 → 2 and 3 → 4 and 5 → 6 → 7. The datasets and model files are too large for GitHub and stay on Kaggle.

## Impact engine tests

```
cd impact_engine
pip install -r requirements.txt
python -m pytest -q backend/src/impact/tests    # 19 tests
```

## Report

`report/RailShield_Final_Report.pdf` is the Senior Project I report. Its LaTeX source is in `report/latex/` (upload the folder to Overleaf; main file `main.tex`). `report/RailShield_Problems_and_Solutions.pdf` lists the problems we met during the project and how each was solved.

## Run the prototype locally

Option 1: open `prototype/index.html` in a browser.

Option 2: run a small local server (needs Python 3):

```
cd prototype
python -m http.server 8000
```

Then open http://localhost:8000.

On the login screen, enter any workspace name and any passphrase. This is a demo screen only; nothing is sent to a server.

## Pages

| Page | What it shows |
|---|---|
| Login | Demo entry screen (no real authentication) |
| Overview | Records analysed, attacks detected, events linked to an asset, and the 8 attack groups with their result (can affect other assets, stays at this asset, or contained) |
| Security Events | Example events from both datasets with search, dataset and result filters, 15 per page; each opens its Event Analysis |
| Event Analysis | One event from detection to possible impact: summary sentence, attack path (attack → channel → entry point → asset → first effect → possible impact), detection details, entry point and asset, how the effect can spread and under which condition, a small dependency map, and what to do |
| Railway Assets | The 7 assets, ordered by how much each is affected; details open in a dialog |
| Dependency Map | Graph v3: 7 assets (A01–A07) and 7 links (E01–E07). Choose an attack to see where it starts and which assets it can reach; list of all links with their meaning; "How attacks enter" table |
| Scenarios & Evaluation | Denial of service and radio jamming compared with a published simulation; message replay shown as a demonstration only. RailShield vs the direct-connection baseline: F1 0.889 vs 0.800 on all assets, 1.000 for both on the assets in the simulation |
| Model Results | Detection reported separately for each dataset: majority baseline, Random Forest (selected), DNN and other models, with accuracy, macro F1 and false alarms; details in dialogs |
| Reports & Archive | 10 reports (one per attack group, plus the evaluation and detection reports) and 4 saved runs; View opens each with Print / Save as PDF and CSV download |

A **Guide** button on every page explains how to read it. Dialogs close with Esc, Close or a click outside.

## Where the data comes from

All numbers on the site come from `prototype/js/results.js`, generated from the outputs of the team notebooks on Kaggle. Nothing is typed by hand.

| Saved run | Notebook | Owner |
|---|---|---|
| RUN-01 Asset register and network layer | evidence-review-asset-registry | Ruba |
| RUN-02 SCADANet detection and asset mapping | railshield-scadanet-detection-model → event-to-asset-mapping-scada | Aryam (model), Ruba (mapping) |
| RUN-03 STSRS detection and asset mapping | railshield-stsrs-detection-model → stsrs-event-to-asset-mapping | Raghad (model), Ruba (mapping) |
| RUN-04 Dependency graph, impact analysis and evaluation | dependency-graph | Ahad |

**Datasets**
- **SCADANet** — industrial control lab traffic, 89,356 test records. Assets are linked through the role of the attacked device (lab role analogy), not a real railway device ID. Attacks on internet addresses outside the lab (70) cannot be linked to a railway asset.
- **STSRS** — simulated train-to-control-centre traffic, 2,000,000 test records.

**Model**
- Assets A01–A07, dependency links E01–E07, propagation rules R01–R06 and R08–R10.
- A link A → B means B depends on a function, data stream or service provided by A. An effect moves along a link only when a rule for that effect allows it.
- Evaluation reference for denial of service and radio jamming: Abukeshek et al. (2026), simulation of DoS and jamming attacks on railway control systems. No RailShield rule was written from this study.

## Research files

| File | Contents |
|---|---|
| `asset_register.csv` / `.json` | Assets A01–A06 with function, zone, inputs, outputs, identifiers and evidence |
| `asset_identifier_dictionary.csv` | Project IDs, ETCS standard variables, ENISA zone labels and STSRS fields |
| `attack_asset_matrix.csv` | Threats per asset with source, evidence basis and validation status |
| `source_evidence_register.csv` | Claim-level evidence with page/section for each source |
| `edge_evidence_crosswalk.csv` | Evidence for each dependency edge |
| `asset_research_summary.md` | Summary of method, findings and limitations |

Asset A07 (Railway IT Services) and link E07 (Traffic Control Centre → On-board Train Protection, from the STSRS scenario) were added in graph v3 and are defined in `prototype/js/live.js`; they are not yet in the research CSV files.

## Limitations

- Results describe the SCADANet and STSRS test data, not live railway traffic.
- SCADANet is a lab testbed: the asset link is an analogy based on the attacked device's role.
- Some first effects are inferred from the attack technique rather than measured.
- Impact evaluation uses two scenarios from one study. It shows that the method works as designed; it is not a general accuracy claim.
- The login screen does not authenticate users.

## Next steps (Senior Project 2)

1. Build the backend (FastAPI) and agree on API response formats.
2. Replace `results.js` with API calls, and handle loading, empty and error states.
3. Add file upload so the analyst can analyse a new SCADANet or STSRS file.
4. Let the analyst mark each event as a real threat or a false alarm.
5. Expand the model (about 25 assets) and the evaluation (8 scenarios).
6. Build the final frontend in React + TypeScript, keeping the same pages and colours.

## Team

Ruba (project lead, integration) · Lama (frontend, asset research) · Ahad (dependency graph) · Raghad (STSRS) · Aryam (SCADANet)
