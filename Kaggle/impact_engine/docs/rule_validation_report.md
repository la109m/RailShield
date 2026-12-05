# RailShield — Propagation Rule Validation Report

## 1. Report Information

- Project: RailShield
- Component: Dependency Graph and Impact Engine
- Rule Version: 1.0.0
- Date: 29 November 2026
- Scope: ETCS Level 2 functional dependencies
- Status: Evidence-informed proposed rules
- Operational Validation: Pending

## 2. Purpose

This report documents the evidence, assumptions, conditions, and limitations associated with the six proposed propagation rules used by the RailShield Impact Engine.

The rules model conditional functional impacts between railway assets rather than confirmed cyberattack propagation or complete asset failures.

## 3. Validation Methodology

The rule review distinguishes between three levels of evidence:

1. Documented functional dependency:
   A relationship supported by railway architecture or technical specifications.

2. Proposed propagation rule:
   A conditional impact inference informed by documented evidence and explicit modeling assumptions.

3. Validated operational effect:
   An effect confirmed through independent observations from a suitable simulator, testbed, or authorized operational environment.

The current implementation supports the first two levels. Independent operational validation has not yet been completed.

## 4. Rule Assessment

### R01 — Interlocking to Radio Block Centre

- Edge: E01
- Evidence ID: PR-EV001
- Required effect: track_clearance_verification_unavailable
- Propagated effect: route_status_information_unavailable
- Reference: Rail Baltica, Sections 4.1–4.2, page 16.

The rule proposes that unavailable clearance verification may affect the availability of valid route-status information required by the RBC.

Limitation: Restrictive status information may still be transmitted. The reference provides indirect functional support rather than direct proof of the proposed effect.

Decision: Retain as an experimental rule.

### R02 — OCC / Traffic Control Centre to Interlocking

- Edge: E02
- Evidence ID: PR-EV002
- Required effect: central_route_command_service_unavailable
- Propagated effect: central_route_setting_commands_unavailable
- Reference: Rail Baltica, Sections 4.1, 4.5, and 9.7.

The rule models the conditional loss of central route-setting command delivery.

Limitation: Backup arrangements and restricted local control may preserve selected functions. Complete interlocking failure is not inferred.

The inclusion of logical TMS functions within A01 remains subject to final team scope confirmation.

Decision: Retain as an experimental rule.

### R03 — GSM-R Network to Radio Block Centre

- Edge: E03
- Evidence ID: PR-EV003
- Required effect: communication_unavailable
- Propagated effect: radio_communication_unavailable
- Reference: UNISIG SUBSET-026-3 v3.6.0, Sections 3.5.4.1–3.5.4.3.

The rule models the loss of the affected RBC radio communication service when the relevant safe radio connection is unavailable.

Limitation: Safe connection loss does not establish complete RBC failure or immediate communication session termination.

Decision: Retain as an experimental rule.

### R04 — GSM-R Network to On-board ETCS

- Edge: E04
- Evidence ID: PR-EV004
- Required effect: communication_unavailable
- Propagated effect: radio_communication_unavailable
- Reference: UNISIG SUBSET-026-3 v3.6.0, Sections 3.5.4.1–3.5.4.3 and 3.16.3.4.2–3.16.3.4.3.

The rule models the unavailability of the affected onboard radio communication service.

Limitation: Reconnection attempts and configurable supervision reactions must be considered. Automatic train stoppage or complete onboard failure is not inferred.

Decision: Retain as an experimental rule.

### R05 — Radio Block Centre to On-board ETCS

- Edge: E05
- Evidence ID: PR-EV005
- Required effect: movement_authority_delivery_unavailable
- Propagated effect: new_movement_authority_unavailable
- Reference: UNISIG SUBSET-026-2 v3.6.0, Sections 2.6.6.1.2, 2.6.6.2.2, and 2.6.6.2.4.

The rule models the unavailability of a required new movement authority when the relevant delivery service is unavailable.

Limitation: Existing movement authorities are not assumed to become immediately invalid. Radio communication loss alone does not establish the required initial effect.

Decision: Retain as an experimental rule.

### R06 — Track Occupancy Detection to Interlocking

- Edge: E06
- Evidence ID: PR-EV006
- Required effect: occupancy_information_unavailable
- Propagated effect: track_clearance_verification_unavailable
- Reference: Rail Baltica, Sections 4.1–4.2, page 16.

The rule models the conditional inability to verify track clearance when required occupancy information and valid alternatives are unavailable.

Limitation: The rule does not establish unsafe route setting or an independently observed attack outcome.

Decision: Retain as an experimental rule.

## 5. Analysis Mode Policy

### Strict Mode

Only explicitly enabled rules are eligible for propagation.

All six current rules remain disabled because independent operational validation has not been completed.

An empty strict-mode result does not prove the absence of real-world impact.

### Experimental Mode

Explicitly selected proposed rules may be evaluated when the required effect matches and the specified operational condition is satisfied.

Experimental results must be identified as hypothetical conditional impacts rather than observed operational effects.

Manual condition values are acceptable for controlled software tests but must not be represented as independent operational observations.

## 6. Evidence Traceability

The implementation maintains separate evidence registers:

- asset_dependency_evidence_register.csv
- rule_evidence_register.csv

Each propagation rule is linked to its supporting evidence through evidence_ids.

The current rule version is 1.0.0. This is a project-defined version and is distinct from the versions of the referenced railway specifications.

## 7. Completed Configuration Checks

The following local configuration checks were successfully executed:

| Check | Result |
|---|---|
| Dependency edge count | 6 |
| Dependency evidence record count | 8 |
| Propagation rule count | 6 |
| Rule evidence record count | 6 |
| Unique evidence identifiers | Passed |
| Missing values in evidence registers | None |
| Rule-to-edge consistency | Passed |
| Dependency evidence linking | Passed |
| Rule evidence linking | Passed |
| Rule version assignment | Passed |
| All propagation rules disabled | Passed |

These checks establish configuration consistency and evidence traceability. They do not establish operational validity or impact prediction accuracy.

## 8. Remaining Validation Requirements

- Define machine-readable operational conditions.
- Record condition values and their provenance.
- Implement and test the standalone conditional impact engine.
- Verify integration with the qualified event-to-asset mapping interface.
- Evaluate predefined DoS and RF Jamming scenarios.
- Obtain independent simulator or testbed observations.
- Compare conditional impact predictions with the direct-connection baseline when independent observations become available.
- Complete team review of asset scope and evidence identifiers.

## 9. References

### European Commission

Subsystems and Constituents of the ERTMS.

https://transport.ec.europa.eu/transport-modes/rail/ertms/what-ertms-and-how-does-it-work/subsystems-and-constituents-ertms_en

### Rail Baltica

Railway Control-Command Signalling System.

Document date: 31 July 2023.

The document cover identifies RBDG-MAN-022-0103, while page footers identify RBDG-MAN-022-0102. This discrepancy is recorded for final reference verification.

https://www.railbaltica.org/wp-content/uploads/2025/09/RBDG-MAN-022-0103_RailwayControlCommandSignallingSystem.pdf

### UNISIG / European Union Agency for Railways

SUBSET-026 — System Requirements Specification, v3.6.0.

Parts 2 and 3.

https://www.era.europa.eu/system/files/2023-01/sos3_index004_-_subset-026_v360.zip

The referenced version is intentionally pinned for traceability. Applicability to other specification versions has not been established.

## 10. Conclusion

All six propagation rules are retained as evidence-informed proposed rules.

The configuration and evidence-linking checks have passed. However, the proposed effects remain operationally unvalidated.

All rules must remain disabled in strict mode until the required independent validation and approval criteria are satisfied.