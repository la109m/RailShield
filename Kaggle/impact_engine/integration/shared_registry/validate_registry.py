"""Validate the shared asset tables against a SCADANet handoff."""

import argparse
import csv
import json
from pathlib import Path
from zipfile import ZipFile


def validate_registry(directory, handoff):
    directory = Path(directory)
    tables = {}
    for name in ("asset_registry", "evidence_registry", "threat_asset_matrix"):
        with (directory / f"{name}.csv").open(encoding="utf-8", newline="") as file:
            tables[name] = list(csv.DictReader(file))
    assets = tables["asset_registry"]
    evidence = tables["evidence_registry"]
    threats = tables["threat_asset_matrix"]
    asset_ids = {row["asset_id"] for row in assets}
    evidence_ids = {row["evidence_id"] for row in evidence}
    if len(assets) != 6 or asset_ids != {f"A{i:02}" for i in range(1, 7)}:
        raise ValueError("Unexpected asset IDs")
    if len(threats) != 25 or len({row["threat_id"] for row in threats}) != len(threats):
        raise ValueError("Unexpected or duplicate threat rows")
    if len(evidence_ids) != len(evidence) or "" in evidence_ids:
        raise ValueError("Duplicate or missing reference IDs")
    if any(row["asset_id"] not in asset_ids for row in threats):
        raise ValueError("Unknown asset in threat matrix")
    if {row["evidence_id"] for row in assets + threats} != evidence_ids:
        raise ValueError("Missing or unused evidence references")
    if {row["scope"] for row in evidence} != {
        "railway_architecture", "threat_scenario_context"
    }:
        raise ValueError("Unexpected evidence scope")
    with ZipFile(handoff) as archive:
        summary = json.loads(archive.read("outputs/run_summary.json"))
        if asset_ids != set(summary["team_asset_ids"]):
            raise ValueError("Asset registry differs from the team graph")
        if json.loads(archive.read("outputs/impact_requests.json")):
            raise ValueError("Unexpected impact requests in the current run")
    return dict(assets=len(assets), evidence_references=len(evidence),
                threat_scenarios=len(threats), impact_requests=0)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("registry")
    parser.add_argument("handoff")
    args = parser.parse_args()
    print(json.dumps(validate_registry(args.registry, args.handoff), indent=2))
