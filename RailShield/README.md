# RailShield

Railway cybersecurity impact analysis — Graduation Project I (Group 10).

RailShield links detected security events to modeled railway assets and explains their possible impact through documented dependencies. This repository holds the clickable website prototype and the asset research files.

> **Analysis prototype (Senior Project 1).** Not connected to live railway operations. All results come from the team's notebook runs on the SCADANet and STSRS test data. Uploading new files needs the server planned for Senior Project 2.

## Repository structure

```
RailShield/
├── index.html              redirects to the prototype (for GitHub Pages)
├── prototype/              clickable website prototype (HTML, CSS, JavaScript)
│   ├── index.html
│   ├── style.css
│   └── js/
│       ├── data.js         assets and dependency edges (Lama)
│       ├── app.js          page switching, login, popups (Lama)
│       ├── results.js      results snapshot from the team notebooks
│       ├── live.js         icons, graph v3, rules, helpers
│       ├── pages.js        pages, dialogs and page guide
│       └── reports.js      reports & saved runs (print, CSV)
├── research/               asset knowledge base (CSV / JSON / Markdown)
└── screenshots/            screenshots of each prototype page
```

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
| Overview | Summary counts, recent events, how RailShield works, the six assets |
| Security Events | Event list with search and attack-type filter |
| Incident Analysis | Detection → mapping → impact for one event; blocked when mapping is unresolved |
| Railway Assets | The six assets with function, inputs, outputs, identifiers, threats and sources |
| Dependency Map | Graph of edges E01–E06 with an inspector and an accessible table |
| Archive | Saved analysis snapshots |
| Reports | Report preview and demo JSON download |
| Evaluation | DoS and RF Jamming reference scenarios; metrics pending |

## Where the data comes from

- **Assets (A01–A06):** `research/asset_register.csv`
- **Dependency edges (E01–E06):** Ahad's `dependency_edges.csv`
- **Impact paths for DEMO-101 and DEMO-102:** Ahad's test run (`integration_impact_results.csv`, experimental mode)
- **Events DEMO-101 to DEMO-105, archive and reports:** demo fixtures only

## Research files

| File | Contents |
|---|---|
| `asset_register.csv` / `.json` | The six assets with function, zone, inputs, outputs, identifiers and evidence |
| `asset_identifier_dictionary.csv` | Project IDs, ETCS standard variables, ENISA zone labels and STSRS fields |
| `attack_asset_matrix.csv` | Threats per asset with source, evidence basis and validation status |
| `source_evidence_register.csv` | Claim-level evidence with page/section for each source |
| `edge_evidence_crosswalk.csv` | Evidence for each dependency edge |
| `asset_research_summary.md` | Summary of method, findings and limitations |

## Next steps (Phase 2)

1. Agree API response formats with the backend (FastAPI).
2. Replace the demo arrays in `js/data.js` with API calls.
3. Handle loading, empty and error states from the API (404, 409, 422, 503).
4. Build the final frontend in React + TypeScript, keeping the same pages and colours.

## Team

Ruba (project lead, integration) · Lama (frontend, asset research) · Ahad (dependency graph) · Raghad (STSRS) · Aryam (SCADANet)
