"""Load and validate the RailShield functional dependency graph."""

from pathlib import Path

import networkx as nx
import pandas as pd


DEFAULT_CONFIG_DIR = (
    Path(__file__).resolve().parents[2]
    / "config"
    / "railway"
)

ASSETS = {
    "A01": "OCC / Traffic Control Centre",
    "A02": "Interlocking",
    "A03": "Radio Block Centre (RBC)",
    "A04": "GSM-R Network",
    "A05": "On-board ETCS",
    "A06": "Track Occupancy Detection",
}


def read_registry(path, required_columns):
    """Read a CSV registry and validate its required fields."""

    path = Path(path)

    if not path.is_file():
        raise FileNotFoundError(f"Registry not found: {path}")

    df = pd.read_csv(
        path,
        dtype=str,
        keep_default_na=False,
        encoding="utf-8-sig",
    )

    missing = set(required_columns) - set(df.columns)

    if missing:
        raise ValueError(
            f"Missing columns in {path.name}: {sorted(missing)}"
        )

    if df.empty:
        raise ValueError(f"Empty registry: {path.name}")

    for column in required_columns:
        if df[column].str.strip().eq("").any():
            raise ValueError(
                f"Empty required field: {column}"
            )

    return df


def load_dependency_graph(config_dir=None):
    """Build a validated provider-to-dependent directed graph."""

    config_dir = (
        Path(config_dir)
        if config_dir is not None
        else DEFAULT_CONFIG_DIR
    )

    edges = read_registry(
        config_dir / "dependency_edges.csv",
        [
            "edge_id",
            "source_id",
            "source_asset",
            "target_id",
            "target_asset",
            "dependency_service",
            "evidence_status",
            "evidence_ids",
        ],
    )

    evidence = read_registry(
        config_dir / "asset_dependency_evidence_register.csv",
        [
            "evidence_id",
            "edge_id",
            "source_id",
            "target_id",
        ],
    )

    if not edges["edge_id"].is_unique:
        raise ValueError("Duplicate edge IDs")

    if not evidence["evidence_id"].is_unique:
        raise ValueError("Duplicate evidence IDs")

    if edges.duplicated(["source_id", "target_id"]).any():
        raise ValueError("Duplicate dependency relationships")

    if not set(evidence["edge_id"]).issubset(
        set(edges["edge_id"])
    ):
        raise ValueError("Evidence references an unknown edge")

    evidence_lookup = evidence.set_index("evidence_id")

    graph = nx.DiGraph()

    graph.graph["graph_version"] = "1.0.0"
    graph.graph["dependency_direction"] = (
        "provider_to_dependent"
    )

    for asset_id, asset_name in ASSETS.items():
        graph.add_node(asset_id, name=asset_name)

    for row in edges.to_dict("records"):

        edge_id = row["edge_id"]
        source = row["source_id"]
        target = row["target_id"]

        if source not in ASSETS or target not in ASSETS:
            raise ValueError(
                f"Unknown asset in edge {edge_id}"
            )

        if source == target:
            raise ValueError(
                f"Self-dependency in edge {edge_id}"
            )

        if row["source_asset"] != ASSETS[source]:
            raise ValueError(
                f"Source asset name mismatch: {edge_id}"
            )

        if row["target_asset"] != ASSETS[target]:
            raise ValueError(
                f"Target asset name mismatch: {edge_id}"
            )

        if row["evidence_status"] != "documented":
            raise ValueError(
                f"Unsupported dependency: {edge_id}"
            )

        evidence_ids = [
            item.strip()
            for item in row["evidence_ids"].split(";")
        ]

        if len(evidence_ids) != len(set(evidence_ids)):
            raise ValueError(
                f"Duplicate evidence links: {edge_id}"
            )

        expected_ids = set(
            evidence.loc[
                evidence["edge_id"] == edge_id,
                "evidence_id",
            ]
        )

        if set(evidence_ids) != expected_ids:
            raise ValueError(
                f"Evidence link mismatch: {edge_id}"
            )

        for evidence_id in evidence_ids:

            if evidence_id not in evidence_lookup.index:
                raise ValueError(
                    f"Unknown evidence ID: {evidence_id}"
                )

            record = evidence_lookup.loc[evidence_id]

            if (
                record["edge_id"] != edge_id
                or record["source_id"] != source
                or record["target_id"] != target
            ):
                raise ValueError(
                    f"Evidence relationship mismatch: {evidence_id}"
                )

        attributes = dict(row)
        attributes["evidence_ids"] = evidence_ids

        graph.add_edge(
            source,
            target,
            **attributes,
        )

    return graph


if __name__ == "__main__":

    graph = load_dependency_graph()

    print("RailShield Dependency Graph")
    print("Graph version:", graph.graph["graph_version"])
    print("Assets:", graph.number_of_nodes())
    print("Dependencies:", graph.number_of_edges())

    print("\nDependency relationships:")

    for source, target, data in graph.edges(data=True):
        print(
            f"{data['edge_id']}: "
            f"{source} -> {target} | "
            f"Evidence: {', '.join(data['evidence_ids'])}"
        )

    print("\nGRAPH LOADER VALIDATION: PASSED")
