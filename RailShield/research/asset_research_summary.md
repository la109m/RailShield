# RailShield: Asset Research Summary

## Purpose

This knowledge base records the six railway assets RailShield models (A01–A06), their functions, identifiers, dependencies and threats. Every claim is traceable to a source page and labelled by evidence type, so the graph (Ahad), the mapping engine (Ruba) and the website can use it without treating assumptions as facts.

## Files

| File | Contents |
|---|---|
| `source_evidence_register.csv` | 83 claim-level evidence records (EV001–EV083) and 7 further-reading entries (FR01–FR07, not used as evidence). Each record has the source, page/section/figure, what it supports, evidence basis, ETCS Level 2 fit, and how it was checked. |
| `asset_register.csv` / `.json` | The six assets with the 14 agreed fields. `evidence_ids` point to the evidence register. |
| `asset_identifier_dictionary.csv` | Project IDs, ETCS standard variables, ENISA zone labels and STSRS dataset fields, kept separate, with mapping status. |
| `attack_asset_matrix.csv` | 25 threats (AT01–AT25) with mechanism, initial effect, indicators, downstream effect, source page, evidence basis and scenario applicability. All `not_validated`. |
| `edge_evidence_crosswalk.csv` | For Ahad: for each edge E01–E06, whether the evidence proves the relationship, its direction, and propagation. |

## Method

1. **Anchor architecture.** All six assets appear together in the ETCS reference architecture (SUBSET-091 Figs. 1–2, EV001). Five appear as zones in ENISA's example zone model (Fig. 10, EV018).
2. **Claim-level checking.** Each claim was read on the cited page of the uploaded file (`checked_page`), or in the published online version where the file was not shared (`checked_online`, used for P1, P2, N1 and RB). P3 was read in an earlier review only. SUBSET-026, cited by Ahad, was not in the shared set and is marked `cited_by_ahad_not_checked`.
3. **Evidence types.** Each claim is labelled by evidence type:
   - Official (standards, ERA, ENISA, European Commission)
   - Operator (an infrastructure manager describing its own railway)
   - Peer-reviewed
   - Simulated
   - Secondhand (a paper citing another study)
   - Analogy
   - Generic threat
   - Project hypothesis
4. **ETCS Level 2 fit.** Each claim is rated for how well it applies to an ETCS Level 2 model:
   - `direct` (ETCS sources)
   - `operator_etcs_l2` (Rail Baltica design guideline)
   - `analogy_cbtc` (TfL Elizabeth line central section, which uses CBTC)
   - `analogy_atcs` (Wang & Liu, US ATCS)
   - `generic` or `simulated`

## Key findings

- **Not all six assets are ETCS components.** The control centre and interlocking are outside ERTMS (EV058, EV059). Interlockings and train detection are external entities that ETCS interfaces with (EV002).
- **A01 scope.** A01 covers traffic supervision, monitoring, real-time traffic management (TMS) and route setting, manual or automatic. Rail Baltica, an ETCS Level 2 design, has the TMS issue commands to the interlocking for automatic execution (EV078). A01 sends commands; A02 decides whether a route is safe (EV059).
- **Edges.** All six edges have documented relationships and directions (`edge_evidence_crosswalk.csv`). None of the sources proves propagation of a cyber effect, which agrees with Ahad's `propagation_enabled = false`.
- **GSM-R disruption is not RBC failure.** After radio loss, the on-board waits for the configured T_NVCONTACT time and then reacts as configured: trip, service brake or no reaction. The driver display shows icon ST04 after 45 s without immediate reaction (EV074).
- **Track occupancy detection.** Its existence and general function are documented (EV001, EV002, EV022, EV033, EV076, EV080). False occupied and false clear remain project hypotheses: the sources describe faults, not attacks (AT22, AT23).

## Identifier rules for mapping (Ruba)

- **Project IDs** (A01–A06, E01–E06) are defined by RailShield and shared with Ahad's graph.
- **Standard variables** (NID_RBC, NID_C, NID_RADIO, NID_ENGINE, NID_MN, NID_KMC) are variable names from SUBSET-054. RailShield has no real values for them.
- **STSRS fields** (TrainID, ControlCentreID, SignalID) are simulated.
- No source documents a mapping between dataset fields and standard variables:
  - `TrainID ≠ NID_ENGINE`
  - `SignalID ≠ Interlocking ID`
  - `ControlCentreID ≠ RBC ID`
- Any mapping from industrial-traffic identifiers (IP address, Modbus Unit ID) to A01–A06 is a scenario assumption, recorded as `scenario_assumed`.

## Corrections to the earlier threat table

| Earlier claim | Correction |
|---|---|
| WannaCry hit Deutsche Bahn (A01) | Only messages on station information screens were reported; no effect on signalling (AT02). |
| 1-hour DoS caused about 9 h of delay | A simulation finding of a hypothetical US ATCS corridor, not an ETCS result (AT04). |
| Spoofing causes dispatcher misjudgment | Not stated in the text. The paper says the system may accept unauthorized messages, and some spoofing may trigger fail-safe degradation (AT03). |
| Chothia 2017 under the ERTMS row | Listed in a brute-force / unauthorized-access row; secondhand, and not read (AT13). |
| A02 "unauthorised access, DoS, message modification" (new-generation row) | These belong to the traditional railway signalling row (AT08). |
| Euroradio masquerade | The safety code is sufficient if key confidentiality is ensured; a forged message requires compromised keys (AT10). |
| Rogue certificates, physical access, sensor tampering | Labelled generic threat or analogy (AT09, AT12, AT24, AT25). |

## Limitations

- The architecture is a reference model, not the Haramain High Speed Railway or any surveyed railway.
- No source in the set gives RBC redundancy or takeover, on-board internal failure handling, or recovery times.
- STSRS is simulated: its indicators (PacketLoss, Latency) describe a simulated TCP/IP and RF channel, not GSM-R.
- No attack in the matrix has been observed in RailShield. All are `not_validated` until the scenario simulation records independent outcomes.

## Open items

1. Confirm the Rail Baltica train-detection page (p. 18 or p. 19) with Ahad.
2. Read SUBSET-026 sections cited in rules R03–R05, or keep them marked as unchecked.
3. Re-check P3 Fig. 2 before citing it.
4. Read FR01–FR03 if A03 and A05 attacks need primary sources.
5. Fill in industrial-dataset identifier names after the dataset audit.
