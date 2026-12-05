"""Unit tests for the RailShield impact engine."""

from types import SimpleNamespace

from backend.src.impact.graph_loader import load_dependency_graph
from backend.src.impact.rule_loader import load_propagation_rules

from backend.src.impact.impact_engine import (
    conditional_dfs,
    select_eligible_rules,
    build_explanation_paths,
)


def test_graph_asset_count():
    graph = load_dependency_graph()
    assert graph.number_of_nodes() == 6


def test_graph_dependency_count():
    graph = load_dependency_graph()
    assert graph.number_of_edges() == 6


def test_documented_dependencies():
    graph = load_dependency_graph()

    expected_edges = {
        ("A01", "A02"),
        ("A02", "A03"),
        ("A04", "A03"),
        ("A04", "A05"),
        ("A03", "A05"),
        ("A06", "A02"),
    }

    assert set(graph.edges()) == expected_edges


def test_reverse_dependency_excluded():
    graph = load_dependency_graph()
    assert not graph.has_edge("A05", "A03")


def test_strict_mode_excludes_unvalidated_rules():
    graph = load_dependency_graph()
    rules = load_propagation_rules(graph)

    request = SimpleNamespace(
        analysis_mode="strict",
        experimental_edges=[],
    )

    eligible = select_eligible_rules(rules, request)

    assert eligible == {}


def test_dfs_without_eligible_rules():
    graph = load_dependency_graph()

    paths = conditional_dfs(
        graph=graph,
        initial_asset_id="A04",
        initial_effect="communication_unavailable",
        eligible_rules={},
        condition_results={},
    )

    assert paths == []


def test_dfs_without_conditions():
    graph = load_dependency_graph()
    rules = load_propagation_rules(graph)

    paths = conditional_dfs(
        graph=graph,
        initial_asset_id="A04",
        initial_effect="communication_unavailable",
        eligible_rules=rules,
        condition_results={},
    )

    assert paths == []


def test_empty_explanation_paths():
    assert build_explanation_paths([]) == []


    # Additional isolated algorithm tests.
# These fixtures are not railway attack simulations
# and do not modify the production dependency graph.

import networkx as nx


def make_test_graph(edges):
    graph = nx.DiGraph()
    rules = {}
    conditions = {}

    for index, (source, target) in enumerate(edges, 1):
        edge_id = f"TEST-E{index:02d}"

        graph.add_edge(
            source,
            target,
            edge_id=edge_id,
            evidence_ids=["TEST-DEPENDENCY-EVIDENCE"],
        )

        rules[edge_id] = {
            "edge_id": edge_id,
            "rule_id": f"TEST-R{index:02d}",
            "rule_version": "1.0.0",
            "required_effect": "test_effect",
            "propagated_effect": "test_effect",
            "condition_id": f"TEST-C{index:02d}",
            "evidence_ids": ["TEST-RULE-EVIDENCE"],
            "rule_status": "proposed_evidence_informed",
            "validation_status": "not_operationally_validated",
            "propagation_enabled": False,
        }

        conditions[edge_id] = SimpleNamespace(
            satisfied=True
        )

    return graph, rules, conditions


def test_positive_path():
    graph, rules, conditions = make_test_graph([
        ("T01", "T02"),
        ("T02", "T03"),
    ])

    paths = conditional_dfs(
        graph, "T01", "test_effect",
        rules, conditions
    )

    actual = {
        tuple(p["asset_path"]) for p in paths
    }

    assert actual == {
        ("T01", "T02"),
        ("T01", "T02", "T03"),
    }


def test_unsatisfied_condition_blocks_propagation():
    graph, rules, conditions = make_test_graph([
        ("T01", "T02"),
    ])

    conditions["TEST-E01"].satisfied = False

    paths = conditional_dfs(
        graph, "T01", "test_effect",
        rules, conditions
    )

    assert paths == []


def test_effect_mismatch_blocks_propagation():
    graph, rules, conditions = make_test_graph([
        ("T01", "T02"),
    ])

    paths = conditional_dfs(
        graph, "T01", "different_effect",
        rules, conditions
    )

    assert paths == []


def test_alternative_paths_preserved():
    graph, rules, conditions = make_test_graph([
        ("T01", "T02"),
        ("T01", "T03"),
        ("T02", "T04"),
        ("T03", "T04"),
    ])

    paths = conditional_dfs(
        graph, "T01", "test_effect",
        rules, conditions
    )

    actual = {
        tuple(p["asset_path"]) for p in paths
    }

    assert actual == {
        ("T01", "T02"),
        ("T01", "T03"),
        ("T01", "T02", "T04"),
        ("T01", "T03", "T04"),
    }


def test_cycle_prevention():
    graph, rules, conditions = make_test_graph([
        ("T01", "T02"),
        ("T02", "T03"),
        ("T03", "T01"),
    ])

    paths = conditional_dfs(
        graph, "T01", "test_effect",
        rules, conditions
    )

    actual = {
        tuple(p["asset_path"]) for p in paths
    }

    assert actual == {
        ("T01", "T02"),
        ("T01", "T02", "T03"),
    }

    for path in paths:
        assets = path["asset_path"]
        assert len(assets) == len(set(assets))


def test_explanation_path_generation():
    graph, rules, conditions = make_test_graph([
        ("T01", "T02"),
    ])

    paths = conditional_dfs(
        graph, "T01", "test_effect",
        rules, conditions
    )

    explanations = build_explanation_paths(paths)

    assert len(explanations) == 1
    assert explanations[0].path_id == "PATH-001"
    assert explanations[0].asset_path == ["T01", "T02"]
    assert explanations[0].final_effect == "test_effect"
    assert len(explanations[0].steps) == 1


def test_evidence_preservation():
    graph, rules, conditions = make_test_graph([
        ("T01", "T02"),
    ])

    paths = conditional_dfs(
        graph, "T01", "test_effect",
        rules, conditions
    )

    assert set(paths[0]["steps"][0].evidence_ids) == {
        "TEST-DEPENDENCY-EVIDENCE",
        "TEST-RULE-EVIDENCE",
    }


    # GP1 final backend function tests.

import pytest

from backend.src.impact.impact_engine import (
    aggregate_affected_assets,
    analyze_qualified_record,
)

from backend.src.impact.integration_adapter import (
    iter_aligned_records,
    load_evidence_registry,
)


def test_aggregate_empty_paths():
    graph = load_dependency_graph()

    assert aggregate_affected_assets([], graph) == []


def test_aggregate_multiple_paths():
    graph, rules, conditions = make_test_graph([
        ("T01", "T02"),
        ("T01", "T03"),
        ("T02", "T04"),
        ("T03", "T04"),
    ])

    for asset in graph.nodes:
        graph.nodes[asset]["name"] = asset

    discovered = conditional_dfs(
        graph, "T01", "test_effect",
        rules, conditions
    )

    paths = build_explanation_paths(discovered)

    affected = aggregate_affected_assets(paths, graph)

    by_id = {
        asset.asset_id: asset
        for asset in affected
    }

    assert set(by_id) == {"T02", "T03", "T04"}

    assert by_id["T04"].effects == ["test_effect"]

    assert len(by_id["T04"].path_ids) == 2

    assert set(by_id["T04"].path_ids) == {
        path.path_id
        for path in paths
        if path.asset_path[-1] == "T04"
    }


@pytest.mark.parametrize("dataset", ["SCADA", "STSRS"])
def test_engine_rejects_unqualified_record(dataset):
    graph = load_dependency_graph()
    rules = load_propagation_rules(graph)
    registry = load_evidence_registry()

    record = next(iter_aligned_records(dataset))

    with pytest.raises(ValueError):
        analyze_qualified_record(
            record,
            graph,
            rules,
            registry,
        )