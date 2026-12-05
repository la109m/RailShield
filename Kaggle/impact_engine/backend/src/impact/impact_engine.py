"""RailShield conditional dependency impact analysis engine."""

from uuid import uuid4

from .graph_loader import load_dependency_graph
from .rule_loader import load_propagation_rules

from .condition_evaluator import (
    evaluate_conditions_with_context,
)

from .schemas import (
    ImpactInput,
    ImpactOutput,
    PropagationStep,
    ExplanationPath,
    AffectedAsset,
)


RULE_SET_VERSION = "1.0.0"

EXPERIMENTAL_RULE_STATUS = "proposed_evidence_informed"

VALIDATION_STATUS = "not_operationally_validated"


BASE_LIMITATIONS = (
    "Dependency relationships represent functional dependencies, "
    "not confirmed cyberattack propagation.",

    "Propagation rules are evidence-informed but have not "
    "been operationally validated.",

    "Analysis results do not establish actual railway "
    "operational disruption.",

    "No propagation result does not establish absence of risk.",
)


def validate_analysis_input(request, graph, rules):
    """Validate event eligibility before impact analysis."""

    if not isinstance(request, ImpactInput):
        raise TypeError("Expected an ImpactInput object")

    event = request.mapped_event

    if event.mapping_status != "mapped":
        return False, "Event is not successfully mapped"

    if event.effect_qualification_status != "qualified":
        return False, "Initial effect is not qualified"

    if event.target_asset_id not in graph:
        return False, "Target asset is not registered in the graph"

    if not event.mapping_decision_id:
        return False, "Mapping decision ID is missing"

    if not event.mapping_evidence_ids:
        return False, "Mapping evidence is missing"

    if not event.initial_effect:
        return False, "Initial effect is missing"

    if not event.effect_evidence_ids:
        return False, "Effect qualification evidence is missing"

    if request.analysis_mode == "strict":
        if request.experimental_edges:
            return False, "Experimental edges are forbidden in strict mode"

    unknown_edges = (
        set(request.experimental_edges) - set(rules)
    )

    if unknown_edges:
        return False, (
            "Unknown experimental edges: "
            + ", ".join(sorted(unknown_edges))
        )

    return True, "Event passed structural eligibility checks"


def is_rule_eligible(rule, mode, experimental_edges):
    """Determine whether a propagation rule may be used."""

    if mode == "strict":

        if rule["propagation_enabled"] is not True:
            return False

        if rule["validation_status"] == VALIDATION_STATUS:
            return False

        if rule["rule_status"] == EXPERIMENTAL_RULE_STATUS:
            return False

        return True

    if mode == "experimental":

        if rule["edge_id"] not in experimental_edges:
            return False

        if rule["rule_status"] != EXPERIMENTAL_RULE_STATUS:
            return False

        if rule["validation_status"] != VALIDATION_STATUS:
            return False

        return True

    raise ValueError(f"Unsupported analysis mode: {mode}")


def select_eligible_rules(rules, request):
    """Select rules permitted by the requested analysis mode."""

    experimental_edges = set(request.experimental_edges)

    return {
        edge_id: rule
        for edge_id, rule in rules.items()
        if is_rule_eligible(
            rule=rule,
            mode=request.analysis_mode,
            experimental_edges=experimental_edges,
        )
    }


def conditional_dfs(
    graph,
    initial_asset_id,
    initial_effect,
    eligible_rules,
    condition_results,
):
    """Discover conditional impact paths without global pruning."""

    discovered_paths = []

    stack = [
        (
            initial_asset_id,
            initial_effect,
            [initial_asset_id],
            [],
        )
    ]

    while stack:

        (
            current_asset,
            current_effect,
            asset_path,
            steps,
        ) = stack.pop()

        for target_asset in sorted(
            graph.successors(current_asset)
        ):

            edge_data = graph[current_asset][target_asset]
            edge_id = edge_data["edge_id"]

            rule = eligible_rules.get(edge_id)

            if rule is None:
                continue

            if rule["required_effect"] != current_effect:
                continue

            condition_result = condition_results.get(edge_id)

            if condition_result is None:
                continue

            if not condition_result.satisfied:
                continue

            # Prevent cycles within the current path.
            if target_asset in asset_path:
                continue

            evidence_ids = sorted(
                set(edge_data["evidence_ids"])
                | set(rule["evidence_ids"])
            )

            step = PropagationStep(
                source_asset_id=current_asset,
                target_asset_id=target_asset,
                edge_id=edge_id,
                rule_id=rule["rule_id"],
                rule_version=rule["rule_version"],
                required_effect=rule["required_effect"],
                propagated_effect=rule["propagated_effect"],
                condition_id=rule["condition_id"],
                evidence_ids=evidence_ids,
                rule_status=rule["rule_status"],
                validation_status=rule["validation_status"],
            )

            new_asset_path = asset_path + [target_asset]

            new_steps = steps + [step]

            new_effect = rule["propagated_effect"]

            discovered_paths.append(
                {
                    "asset_path": new_asset_path,
                    "steps": new_steps,
                    "final_effect": new_effect,
                }
            )

            stack.append(
                (
                    target_asset,
                    new_effect,
                    new_asset_path,
                    new_steps,
                )
            )

    return discovered_paths


def build_explanation_paths(discovered_paths):
    """Convert discovered DFS paths into validated explanation paths."""

    explanation_paths = []

    for index, path in enumerate(
        discovered_paths,
        start=1,
    ):

        explanation_path = ExplanationPath(
            path_id=f"PATH-{index:03d}",
            asset_path=path["asset_path"],
            steps=path["steps"],
            final_effect=path["final_effect"],
        )

        explanation_paths.append(explanation_path)

    return explanation_paths


# Final GP1 impact aggregation and strict-mode analysis.

from collections import defaultdict


def aggregate_affected_assets(paths, graph):
    """Aggregate affected assets, effects and explanation paths."""

    effects = defaultdict(set)
    path_ids = defaultdict(list)

    for path in paths:
        target = path.asset_path[-1]
        effects[target].add(path.final_effect)
        path_ids[target].append(path.path_id)

    return [
        AffectedAsset(
            asset_id=asset,
            asset_name=graph.nodes[asset]["name"],
            effects=sorted(effects[asset]),
            path_ids=path_ids[asset],
        )
        for asset in sorted(effects)
    ]


def analyze_qualified_record(
    record,
    graph,
    rules,
    evidence_registry,
    approved_event_evidence=None,
):
    """Analyze an evidence-qualified record in strict mode."""

    from .integration_adapter import convert_to_impact_input

    request = convert_to_impact_input(
        record,
        evidence_registry,
        approved_event_evidence,
    )

    event = request.mapped_event

    if request.analysis_mode != "strict":
        raise ValueError(
            "Only strict mode is permitted in GP1"
        )

    valid, reason = validate_analysis_input(
        request, graph, rules
    )

    if not valid:
        raise ValueError(reason)

    eligible = select_eligible_rules(rules, request)

    # No independently reviewed operational observations
    # are supplied in the GP1 handoff.
    results = evaluate_conditions_with_context(
        rules,
        request.conditions,
        scenario_id=event.scenario_id,
        event_id=event.event_id,
        source_registry={},
        mode="strict",
    )

    discovered_paths = conditional_dfs(
        graph,
        event.target_asset_id,
        event.initial_effect,
        eligible,
        results,
    )

    paths = build_explanation_paths(discovered_paths)

    steps = [
        step
        for path in paths
        for step in path.steps
    ]

    return ImpactOutput(
        analysis_id=str(uuid4()),
        event_id=event.event_id,
        scenario_id=event.scenario_id,
        initial_asset_id=event.target_asset_id,
        initial_effect=event.initial_effect,
        analysis_mode="strict",
        graph_version=graph.graph["graph_version"],
        rule_set_version=RULE_SET_VERSION,
        mapping_version=event.mapping_version,
        mapping_decision_id=event.mapping_decision_id,
        mapping_evidence_ids=event.mapping_evidence_ids,
        effect_evidence_ids=event.effect_evidence_ids,
        impact_status=(
            "potential_impact"
            if paths
            else "no_supported_propagation"
        ),
        potentially_affected_assets=aggregate_affected_assets(
            paths, graph
        ),
        explanation_paths=paths,
        edge_ids=sorted({s.edge_id for s in steps}),
        rule_ids=sorted({s.rule_id for s in steps}),
        evidence_ids=sorted({
            evidence
            for step in steps
            for evidence in step.evidence_ids
        }),
        condition_results=list(results.values()),
        limitations=list(BASE_LIMITATIONS),
    )