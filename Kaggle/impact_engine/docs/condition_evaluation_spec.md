# RailShield — Condition Evaluation Specification

## 1. Purpose

This specification defines how operational conditions are represented, evaluated, and traced within the RailShield Impact Engine.

A documented dependency alone is insufficient to establish impact propagation. Propagation requires an eligible rule, a matching required effect, and a satisfied operational condition.

## 2. Specification Information

- Condition specification version: 1.0.0
- Associated rule version: 1.0.0
- Scope: ETCS Level 2 functional dependencies
- Status: Proposed condition evaluation design
- Operational validation: Pending

## 3. Condition Registry

| Condition ID | Rule ID | Edge ID | Condition |
|---|---|---|---|
| C01 | R01 | E01 | Required valid route-status information is unavailable to the affected RBC. |
| C02 | R02 | E02 | A required central route-setting command cannot be delivered through the applicable traffic-control service. |
| C03 | R03 | E03 | The affected RBC-train safe radio connection is unavailable. |
| C04 | R04 | E04 | The affected onboard safe radio connection is unavailable. |
| C05 | R05 | E05 | A new movement authority is required and cannot be delivered to the affected train. |
| C06 | R06 | E06 | Valid occupancy information is required for the affected section and no valid alternative information is available. |

## 4. Condition Evaluation States

Each condition must have one of the following states:

- true: The condition is satisfied within the supplied and accepted analysis context.
- false: The condition is not satisfied.
- unknown: Available information is missing, insufficient, inconsistent, or unsupported.

Only a true condition is eligible for propagation, subject to all other rule requirements.

False and unknown conditions must block propagation through the associated rule.

An unknown condition must not be interpreted as proof that the corresponding operational effect is absent.

## 5. Proposed Condition Record

Each condition evaluation should contain:

- condition_id
- rule_id
- condition_value
- source_type
- source_reference
- evaluation_reason
- scenario_id
- observation_id
- validation_status

The condition value must be a Boolean or null.

A null value represents an unknown condition.

Scenario and observation identifiers may be null when unavailable.

The record structure is a proposed internal contract and remains subject to team integration review.

## 6. Condition Provenance

The following source types are proposed:

### synthetic_test

A manually assigned condition used exclusively for controlled software testing.

It must not be represented as operational evidence.

### scenario_assumption

An explicitly declared assumption associated with a predefined experimental scenario.

It supports hypothetical analysis only.

### simulator_observation

A condition evaluated using relevant observations from a suitable simulator.

The observation must be traceable to an identified simulation run.

### testbed_observation

A condition evaluated using relevant measurements from an authorized testbed.

The observation must be traceable to an identified testbed run.

### unknown

No sufficient or accepted source is available.

The condition must remain unknown and block propagation.

## 7. Proposed Observation Requirements

| Condition ID | Required observation or contextual evidence |
|---|---|
| C01 | Availability and validity of the required route-status information at the affected RBC. |
| C02 | Delivery status of the required central route-setting command within the applicable control architecture. |
| C03 | Safe radio connection status for the affected RBC-train communication context. |
| C04 | Safe radio connection status for the affected onboard communication context. |
| C05 | Evidence that a new movement authority is required and its delivery is unavailable. |
| C06 | Evidence that valid occupancy information is required and unavailable, with no valid alternative information. |

These are proposed observation requirements, not observations that have already been collected.

## 8. Evaluation Policy

The engine must evaluate the following requirements:

1. The initial asset and effect are valid.
2. The dependency edge and propagation rule exist.
3. The rule is eligible under the selected analysis mode.
4. The current effect matches the required effect.
5. The condition is associated with the correct rule.
6. The condition source is accepted for the analysis mode.
7. The condition value is true.

If any requirement fails, propagation through that rule must be blocked.

Missing conditions must be treated as unknown.

Invalid condition types must be rejected.

Conditions must be scoped to the affected asset, service, scenario, and relevant analysis context.

## 9. Strict and Experimental Modes

### Strict Mode

Only explicitly enabled and approved rules are eligible.

Synthetic test values and scenario assumptions must not qualify as operational evidence.

All six current propagation rules remain disabled.

### Experimental Mode

Explicitly selected proposed rules may be evaluated using declared synthetic test values or scenario assumptions.

The resulting impacts must be labeled as hypothetical.

Observation-based experimental analysis must preserve the provenance and limitations of its input observations.

Experimental selection must not permanently enable a rule.

## 10. Detection and Condition Qualification

Machine learning predictions must not automatically establish operational conditions.

An attack label, prediction confidence, packet loss, latency, Train ID, Signal ID, or network address alone is insufficient to prove an asset-level operational effect.

Asset mapping and initial-effect qualification must be performed through the appropriate trusted integration pipeline.

Condition values must not be accepted as operationally verified merely because they are supplied by a frontend client.

## 11. Explanation and Traceability

The engine should record the condition evaluation for each considered rule, including:

- Condition identifier
- Rule identifier
- Evaluated value
- Source type and reference
- Evaluation reason
- Propagation decision
- Validation status

Blocked conditions should be explainable even when no impact path is generated.

## 12. Planned Software Tests

- True condition permits otherwise eligible propagation.
- False condition blocks propagation.
- Unknown condition blocks propagation.
- Missing condition blocks propagation.
- Invalid condition type is rejected.
- Incorrect condition-to-rule association is rejected.
- Unsupported condition provenance is rejected.
- Strict mode blocks disabled rules.
- Experimental mode preserves hypothetical result labeling.
- Condition provenance is preserved in analysis outputs.

These tests are planned for the standalone engine and are not claimed as completed in this specification.

## 13. Limitations

The current conditions are evidence-informed modeling assumptions.

Independent simulator or testbed observations have not yet been established.

No operational thresholds, timeout values, or measurement results are assumed without supporting evidence.

The condition registry and input structure require final integration review with the RailShield team.

## 14. Related Files

- backend/config/railway/dependency_edges.csv
- backend/config/railway/propagation_rules.csv
- backend/config/railway/asset_dependency_evidence_register.csv
- backend/config/railway/rule_evidence_register.csv
- docs/rule_validation_report.md

## 15. Conclusion

The proposed condition evaluation design separates conditional impact inference from independently observed operational effects.

Unknown or unsupported conditions must block propagation.

All six rules remain operationally unvalidated and disabled in strict mode.