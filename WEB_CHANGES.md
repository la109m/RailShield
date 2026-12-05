# Website — final version for Senior Project 1

Lama's theme (style.css, colours, layout, login, sidebar) is unchanged. No backend: every number comes from
`prototype/js/results.js`, generated from the outputs of the team notebooks on Kaggle.

## Files
| File | Role |
|---|---|
| js/data.js, js/app.js | Lama's original data and page logic (unchanged) |
| js/results.js | Results snapshot from the notebooks (do not edit by hand) |
| js/live.js | Icons, asset A07, link E07, effect rules R01–R10, graph drawing, helpers |
| js/pages.js | Pages for the end user, dialogs, page guide |
| js/reports.js | Reports & Archive: View opens a report or saved run with Print / Save as PDF and CSV downloads |
| ui.css | Layout layer: one size rhythm, chips, attack path, dialog, print view |

## What changed
- One title per page (no repeated headings). Same layout and wording on every page.
- Inspect panel removed; each event has one clear Analysis page: summary sentence → attack path with icons
  (attack → channel → entry point → asset → first effect → possible impact) → details → what to do.
- How an effect spreads is shown with icons: asset → (effect) → asset, what is affected, and the condition to check.
- No references or evidence codes on the site; plain words for every status.
- Railway Assets: compact cards ordered by how much each asset is affected; details open in a dialog.
- Dependency Map: matches graph v3 in the dependency-graph notebook (7 assets, 7 links, rules R01–R06, R08–R10);
  attacks chosen by plain names; link list; "How attacks enter" table.
- Scenarios & Evaluation: purpose line, three scores, one box per scenario; details open in a dialog and Close returns to the page.
- Model Results: one table per dataset with the reason Random Forest was chosen; details in dialogs.
- Reports & Archive: View works for every report and saved run; downloads are CSV (no JSON); Print / Save as PDF.
- Security Events: filters and 15 events per page.
- Usability: Guide button on every page, Esc / Close / click outside closes dialogs and returns focus,
  keyboard focus outlines, status always shown with words (not colour only), print view.
