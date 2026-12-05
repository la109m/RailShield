"""RailShield impact analysis input and output schemas."""

from typing import Annotated, Literal

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    StringConstraints,
    model_validator,
)


# --------------------------------------------------
# Shared types
# --------------------------------------------------

NonEmptyString = Annotated[
    str,
    StringConstraints(
        strip_whitespace=True,
        min_length=1,
    ),
]

AnalysisMode = Literal[
    "strict",
    "experimental",
]

ConditionState = Literal[
    "true",
    "false",
    "unknown",
]

ConditionSource = Literal[
    "scenario_assumption",
    "synthetic_test",
    "simulator_observation",
    "testbed_observation",
    "not_available",
]

ImpactStatus = Literal[
    "potential_impact",
    "hypothetical_impact",
    "no_supported_propagation",
    "blocked",
]


class RailShieldModel(BaseModel):

    model_config = ConfigDict(
        extra="forbid",
        strict=True,
    )


# --------------------------------------------------
# Input: qualified mapped event
# --------------------------------------------------

class MappedEvent(RailShieldModel):

    event_id: NonEmptyString

    scenario_id: NonEmptyString

    target_asset_id: NonEmptyString

    mapping_status: Literal[
        "mapped",
        "unresolved",
        "ambiguous",
        "unsupported",
    ]

    mapping_decision_id: NonEmptyString | None = None

    mapping_evidence_ids: list[NonEmptyString] = Field(
        default_factory=list
    )

    mapping_version: NonEmptyString

    effect_qualification_status: Literal[
        "qualified",
        "not_qualified",
    ]

    initial_effect: NonEmptyString | None = None

    effect_evidence_ids: list[NonEmptyString] = Field(
        default_factory=list
    )

    @model_validator(mode="after")
    def validate_mapping_fields(self):

        if self.mapping_status == "mapped":

            if not self.mapping_decision_id:
                raise ValueError(
                    "Mapped event requires a mapping decision ID"
                )

            if not self.mapping_evidence_ids:
                raise ValueError(
                    "Mapped event requires mapping evidence"
                )

        if self.effect_qualification_status == "qualified":

            if self.mapping_status != "mapped":
                raise ValueError(
                    "Effect qualification requires a mapped event"
                )

            if not self.initial_effect:
                raise ValueError(
                    "Qualified event requires an initial effect"
                )

            if not self.effect_evidence_ids:
                raise ValueError(
                    "Qualified effect requires supporting evidence"
                )

        return self


# --------------------------------------------------
# Input: condition evaluation record
# --------------------------------------------------

class ConditionInput(RailShieldModel):

    condition_id: NonEmptyString

    condition_version: NonEmptyString

    state: ConditionState = "unknown"

    source: ConditionSource = "not_available"

    source_reference: NonEmptyString | None = None

    @model_validator(mode="after")
    def validate_condition_source(self):

        if self.state != "unknown":

            if self.source == "not_available":
                raise ValueError(
                    "Known condition state requires a source"
                )

            if not self.source_reference:
                raise ValueError(
                    "Known condition state requires a reference"
                )

        return self


# --------------------------------------------------
# Input: impact analysis request
# --------------------------------------------------

class ImpactInput(RailShieldModel):

    mapped_event: MappedEvent

    analysis_mode: AnalysisMode = "strict"

    experimental_edges: list[NonEmptyString] = Field(
        default_factory=list
    )

    conditions: list[ConditionInput] = Field(
        default_factory=list
    )

    @model_validator(mode="after")
    def validate_analysis_request(self):

        if (
            self.analysis_mode == "strict"
            and self.experimental_edges
        ):
            raise ValueError(
                "Strict mode cannot select experimental edges"
            )

        if len(self.experimental_edges) != len(
            set(self.experimental_edges)
        ):
            raise ValueError(
                "Duplicate experimental edges"
            )

        condition_ids = [
            item.condition_id
            for item in self.conditions
        ]

        if len(condition_ids) != len(set(condition_ids)):
            raise ValueError(
                "Duplicate condition inputs"
            )

        return self


# --------------------------------------------------
# Output: condition evaluation result
# --------------------------------------------------

class ConditionResult(RailShieldModel):

    condition_id: NonEmptyString

    condition_version: NonEmptyString

    rule_id: NonEmptyString

    edge_id: NonEmptyString

    state: ConditionState

    source: ConditionSource

    source_reference: NonEmptyString | None = None

    satisfied: bool

    reason: NonEmptyString


# --------------------------------------------------
# Output: individual propagation step
# --------------------------------------------------

class PropagationStep(RailShieldModel):

    source_asset_id: NonEmptyString

    target_asset_id: NonEmptyString

    edge_id: NonEmptyString

    rule_id: NonEmptyString

    rule_version: NonEmptyString

    required_effect: NonEmptyString

    propagated_effect: NonEmptyString

    condition_id: NonEmptyString

    evidence_ids: list[NonEmptyString] = Field(
        min_length=1
    )

    rule_status: NonEmptyString

    validation_status: NonEmptyString


# --------------------------------------------------
# Output: explanation path
# --------------------------------------------------

class ExplanationPath(RailShieldModel):

    path_id: NonEmptyString

    asset_path: list[NonEmptyString] = Field(
        min_length=2
    )

    steps: list[PropagationStep] = Field(
        min_length=1
    )

    final_effect: NonEmptyString

    @model_validator(mode="after")
    def validate_path(self):

        if len(self.asset_path) != len(self.steps) + 1:
            raise ValueError(
                "Path length does not match propagation steps"
            )

        for index, step in enumerate(self.steps):

            if (
                step.source_asset_id
                != self.asset_path[index]
                or step.target_asset_id
                != self.asset_path[index + 1]
            ):
                raise ValueError(
                    "Propagation step does not match asset path"
                )

            if index > 0:

                previous = self.steps[index - 1]

                if (
                    previous.propagated_effect
                    != step.required_effect
                ):
                    raise ValueError(
                        "Effects are inconsistent across path"
                    )

        if self.final_effect != self.steps[-1].propagated_effect:
            raise ValueError(
                "Final effect does not match last step"
            )

        return self


# --------------------------------------------------
# Output: potentially affected asset
# --------------------------------------------------

class AffectedAsset(RailShieldModel):

    asset_id: NonEmptyString

    asset_name: NonEmptyString

    effects: list[NonEmptyString] = Field(
        min_length=1
    )

    path_ids: list[NonEmptyString] = Field(
        min_length=1
    )


# --------------------------------------------------
# Output: complete impact analysis
# --------------------------------------------------

class ImpactOutput(RailShieldModel):

    analysis_id: NonEmptyString

    event_id: NonEmptyString

    scenario_id: NonEmptyString

    initial_asset_id: NonEmptyString

    initial_effect: NonEmptyString | None = None

    analysis_mode: AnalysisMode

    graph_version: NonEmptyString

    rule_set_version: NonEmptyString

    mapping_version: NonEmptyString

    mapping_decision_id: NonEmptyString | None = None

    mapping_evidence_ids: list[NonEmptyString] = Field(
        default_factory=list
    )

    effect_evidence_ids: list[NonEmptyString] = Field(
        default_factory=list
    )

    impact_status: ImpactStatus

    potentially_affected_assets: list[AffectedAsset] = Field(
        default_factory=list
    )

    explanation_paths: list[ExplanationPath] = Field(
        default_factory=list
    )

    edge_ids: list[NonEmptyString] = Field(
        default_factory=list
    )

    rule_ids: list[NonEmptyString] = Field(
        default_factory=list
    )

    evidence_ids: list[NonEmptyString] = Field(
        default_factory=list
    )

    condition_results: list[ConditionResult] = Field(
        default_factory=list
    )

    validation_status: Literal[
        "not_operationally_validated"
    ] = "not_operationally_validated"

    observations_status: Literal[
        "not_available",
        "available_not_compared",
    ] = "not_available"

    analysis_complete: bool = True

    limitations: list[NonEmptyString] = Field(
        default_factory=list
    )

    @model_validator(mode="after")
    def validate_output(self):

        if self.impact_status in (
            "blocked",
            "no_supported_propagation",
        ):

            if (
                self.potentially_affected_assets
                or self.explanation_paths
            ):
                raise ValueError(
                    "Blocked or unsupported analysis "
                    "cannot contain propagated impacts"
                )

        if self.impact_status in (
            "potential_impact",
            "hypothetical_impact",
        ):

            if not self.explanation_paths:
                raise ValueError(
                    "Impact results require explanation paths"
                )

            if not self.potentially_affected_assets:
                raise ValueError(
                    "Impact results require affected assets"
                )

        if (
            self.analysis_mode == "experimental"
            and self.impact_status == "potential_impact"
        ):
            raise ValueError(
                "Experimental results must remain hypothetical"
            )

        for path in self.explanation_paths:

            if path.asset_path[0] != self.initial_asset_id:
                raise ValueError(
                    "Explanation path has an invalid initial asset"
                )

            if path.steps[0].required_effect != self.initial_effect:
                raise ValueError(
                    "Explanation path has an invalid initial effect"
                )

        return self


if __name__ == "__main__":

    print("RailShield Impact Schemas")

    ImpactInput.model_json_schema()

    print("Impact input schema: CREATED")

    ImpactOutput.model_json_schema()

    print("Impact output schema: CREATED")

    print("\nSCHEMA GENERATION: PASSED")
