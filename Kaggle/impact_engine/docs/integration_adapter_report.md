
# RailShield — Integration Adapter Report

**Date:** 2026-12-03  
**Component:** Dependency Graph and Impact Engine  
**Phase:** Integration Adapter Development  
**Status:** Adapter implemented and tested within the current scope  
**Operational Validation:** Not performed  

---

## 1. Purpose

The RailShield Integration Adapter provides a unified interface
between the Event-to-Asset Mapping backend and the Impact Engine.

It supports both SCADANet and STSRS outputs without modifying
the original datasets or the existing ImpactInput schema.

The adapter ensures that only structurally eligible events
with appropriately approved evidence can be converted into
ImpactInput objects.

## 2. Integration Architecture

The current integration pipeline consists of:

1. Machine Learning Detection
2. Canonical Event Generation
3. Event-to-Asset Mapping
4. Effect Qualification
5. Unified Data Reader
6. Event Alignment Validation
7. Mapping and Effect Eligibility Validation
8. Event Evidence Validation
9. ImpactInput Conversion
10. Impact Engine Execution (pending)

The adapter currently implements stages 5 through 9.
The final connection to the Impact Engine remains pending.

## 3. Dataset Sources and Scope

### 3.1 SCADANet

Input directory:

integration/scada/outputs/

Input files:

- canonical_events.jsonl
- mapping_decisions.jsonl
- effect_qualification.jsonl

Total processed events: 89,356.

### 3.2 STSRS

Input directory:

integration/stsrs/

Input files:

- canonical_events.jsonl.gz
- mapping_decisions.jsonl.gz
- effect_qualification.jsonl.gz

Total processed events: 1,000.

The STSRS input represents the local integration sample,
not the complete two-million-event dataset.

The sample contains 250 events from each predicted class:
Normal, DoS, Jamming, and Replay.

## 4. Implementation

Main implementation file:

backend/src/impact/integration_adapter.py

### 4.1 Unified Data Reader

Functions:

- read_jsonl()
- get_dataset_paths()

The reader supports plain JSONL and gzip-compressed JSONL
files using a unified interface.

It checks file availability, JSON validity, and record type.

### 4.2 Event Alignment Validation

Function:

- iter_aligned_records()

The alignment process matches canonical events, mapping
decisions, and effect qualification records using event_id.

Validation includes:

- Missing record detection.
- Duplicate event ID detection within each dataset.
- Event ID consistency.
- Expected record count verification.
- Record order consistency.

The complete dataset must be consumed before final alignment
validation is considered successful.

### 4.3 Mapping and Effect Eligibility

Function:

- check_event_eligibility()

An event is structurally eligible only when:

- Its traffic category is attack.
- Its mapping status is mapped.
- Its effect status is qualified.
- Its required mapping and effect fields are present.
- Its mapping and effect evidence references are present.
- Shared mapping fields are consistent.

Normal traffic is excluded from impact analysis.

Events with unresolved asset mappings are blocked.

### 4.4 Evidence Registry

Function:

- load_evidence_registry()

The unified registry contains 45 evidence records from
three existing evidence registers.

| Evidence Scope | Records |
|---|---:|
| Railway Architecture | 6 |
| Threat Scenario Context | 25 |
| Functional Dependency | 8 |
| Propagation Rule | 6 |
| Total | 45 |

Evidence identifiers and scopes are preserved.

General architectural, threat, dependency, and propagation
evidence cannot independently establish the identity of
the asset targeted by a specific detected event.

### 4.5 Event Evidence Validation

Function:

- validate_event_evidence()

Validation includes:

- Structural eligibility.
- Evidence identifier existence.
- Duplicate evidence detection.
- Evidence scope compatibility.
- Approved evidence availability.
- Dataset and event context consistency.
- Target asset consistency.
- Mapping decision and version consistency.
- Scenario and initial effect consistency.

Two proposed evidence scopes are introduced:

- event_asset_mapping
- event_effect_qualification

These scopes represent a proposed integration contract
and require coordination with the mapping backend owner.

The current production evidence registry does not contain
event-specific evidence under these scopes.

The approval registry must originate from a trusted backend
source and must not be supplied by untrusted event data.

The validator checks reference and context consistency.
It does not independently establish evidence authenticity
or operational correctness.

### 4.6 ImpactInput Conversion

Function:

- convert_to_impact_input()

Validated events are converted into MappedEvent and
ImpactInput objects using the existing schemas.py models.

The conversion preserves:

- Event ID.
- Scenario ID.
- Target asset ID.
- Mapping decision ID.
- Mapping version.
- Mapping evidence IDs.
- Initial effect.
- Effect qualification status.
- Effect evidence IDs.

The current railway asset scope is A01 through A06.

The default configuration is:

- analysis_mode: strict
- experimental_edges: []
- conditions: []

No operational conditions are assumed automatically.

### 4.7 Unified Dataset Processing

Function:

- process_dataset()

The function combines reading, alignment, eligibility,
evidence validation, and ImpactInput conversion.

It returns a processing summary and a collection of
eligible ImpactInput objects after dataset processing.

The function does not execute the Impact Engine or DFS.

## 5. Integration Test Results

| Metric | SCADANet | STSRS Sample | Total |
|---|---:|---:|---:|
| Processed Events | 89356 | 1000 | 90356 |
| Predicted Attack Events | 69043 | 750 | 69793 |
| Normal Traffic | 20313 | 250 | 20563 |
| Unresolved Mappings | 69043 | 750 | 69793 |
| Eligible Impact Inputs | 0 | 0 | 0 |
| DFS Calls | 0 | 0 | 0 |

Both dataset processing tests passed.

All predicted attack events were blocked because their
railway asset mappings remained unresolved.

Normal traffic was correctly excluded.

Zero eligible impact inputs is the expected result for
the current backend outputs.

It does not indicate that the detected attacks are harmless
or that railway assets cannot be affected.

## 6. Validation Results

| Test | Result |
|---|---|
| Unified Data Reader | PASSED |
| Event Alignment | PASSED |
| Mapping and Effect Eligibility | PASSED |
| Evidence Registry Loader | PASSED |
| Synthetic Evidence Validation | 9/9 PASSED |
| ImpactInput Conversion | 10/10 PASSED |
| SCADA Adapter Integration | 9/9 PASSED |
| STSRS Adapter Integration | 9/9 PASSED |
| Exported Results Verification | 15/15 PASSED |

The synthetic evidence tests verified acceptance of
correctly constructed test evidence and rejection of
invalid, missing, duplicated, or mismatched evidence.

The synthetic acceptance tests do not represent
verified railway incidents or operational observations.

## 7. Generated Output Files

Output directory:

outputs/integration/

Generated files:

- scada_adapter_summary.json
- stsrs_adapter_summary.json
- combined_adapter_summary.json
- adapter_results.csv

All four files were successfully generated and verified.

The JSON and CSV summaries were confirmed to be consistent.

## 8. Scientific Limitations

1. No dataset event currently has an approved railway
   asset mapping and qualified initial effect.

2. General railway evidence does not establish
   event-specific asset identity.

3. Synthetic evidence is used only for software testing.

4. The STSRS integration test covers the local
   1,000-event sample, not the complete dataset.

5. The Impact Engine has not yet been connected to
   the adapter execution pipeline.

6. Zero DFS calls reflects the current adapter-only
   implementation, not a completed DFS execution test.

7. Functional dependencies do not automatically establish
   attack propagation or operational disruption.

8. No operational validation has been performed.

9. Additional negative tests are required for malformed
   records, missing records, and duplicate event IDs.

10. Cross-dataset event ID collision validation remains
    to be completed before combined engine execution.

## 9. Remaining Requirements

- Coordinate the event evidence contract with the
  Event-to-Asset Mapping backend owner.

- Obtain reviewed event-specific mapping and effect
  evidence from a trusted backend source.

- Implement trusted loading of approved event evidence.

- Complete the Impact Engine implementation.

- Finalize the Dependency Graph relationship review.

- Validate any newly proposed dependency edges.

- Complete conditional DFS and explanation path tests.

- Connect validated ImpactInput objects to the engine.

- Test the complete end-to-end execution pipeline.

- Verify frontend compatibility with the final output schema.

## 10. Conclusion

The RailShield Integration Adapter has been successfully
implemented and tested within its current scope.

It processed 90,356 events from the received SCADANet
outputs and the local STSRS sample.

The adapter successfully demonstrated unified reading,
record alignment, eligibility filtering, evidence validation
logic, and schema-compatible ImpactInput conversion.

The current implementation correctly prevents unresolved
events from reaching the impact analysis stage.

The adapter is ready for further integration work,
subject to approved event-specific evidence and completion
of the Impact Engine.

Full end-to-end integration and operational validation
remain pending.
