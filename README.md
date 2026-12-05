# RailShield

**Smart cybersecurity monitoring for railway IT/OT systems** 

Senior Project I, Group 10, University of Jeddah.
Supervisor: Dr. Safa Alsafari.

![RailShield overview page](screenshots/02-overview.png)

RailShield links detected security events to modelled railway assets and explains their possible impact through documented dependencies. Each detected attack is traced through a communication channel and an entry point to a railway asset, its initial effect is qualified with published evidence, and a conditional search on a dependency graph shows which other assets may be affected and under which conditions.

**Live website:** https://la109m.github.io/RailShield/prototype/

> **Analysis prototype (Senior Project I).** Not connected to live railway operations. All results come from the team's notebook runs on the SCADANet and STSRS test data. Impacts are possible impacts with conditions to check, not confirmed damage. Uploading new files needs the server planned for Senior Project II.

## Repository structure

```
RailShield/
├── README.md
├── index.html                 redirects to the prototype (GitHub Pages)
├── prototype/                 website (HTML, CSS, JavaScript, no backend)
│   ├── index.html
│   ├── style.css              theme, colours and layout
│   ├── ui.css                 spacing, attack path, dialogs, print view
│   ├── icons.css              line-icon set
│   └── js/
│       ├── data.js            assets and dependency links
│       ├── app.js             page switching, login, dialogs
│       ├── results.js         results snapshot from the notebooks (not edited by hand)
│       ├── live.js            asset A07, link E07, effect rules, graph drawing
│       ├── pages.js           pages, dialogs and page guide
│       └── reports.js         reports and saved runs (view, print, CSV download)
├── Kaggle/
│   ├── notebooks/             the seven Kaggle notebooks, in running order
│   ├── impact_engine/         dependency graph and conditional impact engine with unit tests
│   └── report/                final report (PDF and LaTeX source) and problems-and-solutions document
├── research/                  asset knowledge base (CSV / JSON / Markdown)
└── screenshots/               screenshots of each page and dialog
```

## Notebooks

Each notebook runs on Kaggle and saves its output as a Kaggle dataset that the next notebook reads. The last cell of every notebook is a validation cell that must print `PASS` for every check.

| # | Notebook (Kaggle) | Main component | Saves |
|---|---|---|---|
| 01 | [01_evidence-review-asset-registry](https://www.kaggle.com/code/rubaaljuhani/01-evidence-review-asset-registry) | Evidence register, asset registry, network layer, mapping table | `railshield-registry-v3` |
| 02 | [02_railshield-scadanet-detection-model](https://www.kaggle.com/code/rubaaljuhani/02-railshield-scadanet-detection-model) | SCADANet detection: Random Forest cascade, DNN, baseline | `scada-output` |
| 03 | [03_railshield-stsrs-detection-model](https://www.kaggle.com/code/rubaaljuhani/03-railshield-stsrs-detection-model) | STSRS detection: Random Forest, DNN, GRU, baseline | `railshield-stsrs-detection-outputs` |
| 04 | [04_event-to-asset-mapping-scada](https://www.kaggle.com/code/rubaaljuhani/04-event-to-asset-mapping-scada) | SCADANet events → channel → entry point → asset → initial effect | `railshield-scada-events` |
| 05 | [05_stsrs-event-to-asset-mapping](https://www.kaggle.com/code/rubaaljuhani/05-stsrs-event-to-asset-mapping) | The same steps for STSRS, plus attack episodes | STSRS events and impact requests |
| 06 | [06_dependency-graph](https://www.kaggle.com/code/rubaaljuhani/06-dependency-graph) | Dependency graph v3, rules, conditional DFS, evaluation | `railshield-impact-results` |
| 07 | [07_railshield-end-to-end-system-test](https://www.kaggle.com/code/rubaaljuhani/07-railshield-end-to-end-system-test) | Checks every hand-off between notebooks 01–06 | hand-off checks, proposal checklist |

**Run order:** 01 → 02 and 03 → 04 and 05 → 06 → 07. If a notebook is changed, re-run it and every notebook after it. The datasets and model files are too large for GitHub and stay on Kaggle.

## Run the website locally

Open `prototype/index.html` in a browser, or run a small local server:

```
cd prototype
python -m http.server 8000
```

Then open http://localhost:8000. On the login screen, enter any workspace name and passphrase (demo screen only; nothing is sent to a server).

## Impact engine tests

```
cd Kaggle/impact_engine
pip install -r requirements.txt
python -m pytest -q backend/src/impact/tests    # 19 tests
```

## Pages of the website

| Page | What it shows |
|---|---|
| Login | Demo entry screen (no real authentication) |
| Overview | Records analysed, attacks detected, attacks linked to an asset, and the 8 attack groups with their result |
| Security Events | Events from both datasets with search and filters; each opens its Event Analysis |
| Event Analysis | One event from detection to possible impact: summary, attack path (attack → channel → entry point → asset → first effect → possible impact), condition to check and what to do |
| Railway Assets | The 7 assets ordered by how much each is affected; details in a dialog |
| Dependency Map | Graph v3: 7 assets (A01–A07) and 7 links (E01–E07); choose an attack to see where it starts and which assets it can reach |
| Scenarios & Evaluation | Denial of service and radio jamming compared with a published simulation; RailShield F1 0.889 vs 0.800 for the direct-connection baseline |
| Model Results | Detection results of every model next to the majority baseline |
| Reports & Archive | 10 reports and 4 saved runs, with Print / Save as PDF and CSV downloads |

A **Guide** button on every page explains how to read it.

## Main results

- **SCADANet** (89,356 test records): Random Forest cascade, 97.49% accuracy on the attack type.
- **STSRS** (2,000,000 test records): Random Forest, 91.90% accuracy.
- **Mapping:** all 1,069,767 detected attacks received a documented decision; 70 SCADANet attacks targeted addresses outside the lab network.
- **Impact evaluation:** asset-level F1-score 0.889 for RailShield vs 0.800 for the direct-connection baseline, against an independent published simulation (Abukeshek et al., 2026).

## Limitations

- Results describe the SCADANet and STSRS test data, not live railway traffic.
- SCADANet is a laboratory testbed: the asset link is an analogy based on the attacked device's role.
- Some initial effects are inferred from the attack technique rather than measured.
- The impact evaluation uses two scenarios from one study.
- The login screen does not authenticate users.

## Next steps (Senior Project II)

1. Build the backend and database so that newly uploaded SCADANet or STSRS files are analysed.
2. Replace `results.js` with API calls.
3. Run a dedicated simulation of more scenarios, including replay and Modbus attacks.
4. Add and test propagation rules for integrity effects.
5. Carry out a user test with external participants and improve the interface.

## Team

| Member | Main component |
|---|---|
| Aryam Alzahrani | SCADANet detection models |
| Raghad Alzubaidi | STSRS detection models |
| Ruba Aljuhani | Evidence registry and network layer, event-to-asset mapping, integration and end-to-end testing |
| Ahad Alasmari | Dependency graph and conditional impact engine |
| Lama Alharthy | Website, asset register and system figures |

The research, proposal, use case model, testing, evaluation and report were carried out by the whole team.
