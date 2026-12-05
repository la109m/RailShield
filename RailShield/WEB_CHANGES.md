# Web interface update (real results)

The theme (style.css), data.js and Lama's helper functions are unchanged. Two files were added and index.html was edited.

## Files
- prototype/js/results.js — results snapshot from the team notebooks (Steps 1–7). Regenerate from the Kaggle outputs; do not edit by hand.
- prototype/js/live.js — draws the pages from these results.
- prototype/index.html — menu (6 pages), status box, top notice, two script tags.

## Pages (proposal §5.5 and §6)
| Page | Proposal point |
|---|---|
| Overview | Detected events, mapped assets, impact requests |
| Security Events + Incident Analysis | Detected events, attack type, entry point, mapped asset, initial effect, selected dependency subgraph, potentially affected assets, explanation of each path, incident filtering |
| Railway Assets | Each asset with the attacks that reach it, their channel and entry point, the initial effects and the potential impact |
| Dependency Map | Graph v3 (A01–A07, E01–E07), meaning and source of every link, propagation rules R01–R10, attack overlay, attack → channel → entry point → asset table |
| Scenarios & Evaluation | Scenario panel: choose DoS, Jamming or Replay; predicted (RailShield, baseline) vs observed [6]; TP/FP/FN, precision, recall, F1 |
| Model Results | Detection reported separately: RF, DL and majority baseline, confusion matrices, FPR |

Removed from the menu (not in the proposal): Archive, Reports, Communications.
Not yet connected: file upload (needs the backend).


## Update v3 — Reports & Archive, clear icons

- **Reports & Archive (one page, `#/reports`)** — Archive and Reports from the original site are back, merged into one page with two tabs:
  - **Reports (10):** one report per impact request (RPT-01 … RPT-08), plus the scenario evaluation report (RPT-EVAL, proposal §6) and the detection model report (RPT-DET). Each impact report follows the pipeline: detection → entry point → asset → initial effect → potential impact, with evidence IDs, conditions to verify, the baseline, the subgraph, versions and limitations. Buttons: download JSON, print / save as PDF (prints the report only), show on Dependency Map, open an example event.
  - **Archive of runs (4):** RUN-01 (Steps 1–4), RUN-02 (SCADANet Step 5), RUN-03 (STSRS Step 5), RUN-04 (Step 7). Each run shows its notebook, output dataset, versions, counts, a fingerprint, and the raw-data SHA-256 where available. Snapshots are read-only and can be downloaded.
  - The incident page has an **Open report** button. Old `#/archive` links open the archive tab.
  - All values come from `results.js`; nothing is typed by hand.
- **Icons:** the old symbols (⛬ ⬡ ▥ …) are missing from some fonts and showed as dots or boxes. They are replaced by one line-icon set (inline SVG in the theme teal): sidebar, top pills, stat cards, card titles, buttons, and one icon per asset (A01 monitor, A02 lock, A03 server, A04 radio mast, A05 train, A06 track, A07 globe).
- New files: `prototype/js/reports.js`, `prototype/icons.css`. `style.css`, `data.js` and the colours are unchanged.
