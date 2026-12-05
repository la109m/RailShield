
"""
RailShield Unified Integration Adapter.

Reads SCADANet and STSRS backend outputs without
modifying the original datasets.
"""

import json
import gzip
from pathlib import Path
from typing import Iterator


PROJECT_ROOT = Path(__file__).resolve().parents[3]

DATASET_CONFIG = {
    "SCADA": {
        "directory": PROJECT_ROOT / "integration/scada/outputs",
        "extension": ".jsonl.gz",  # gzip so the files fit on GitHub
        "expected_count": 89356,
    },
    "STSRS": {
        "directory": PROJECT_ROOT / "integration/stsrs",
        "extension": ".jsonl.gz",
        "expected_count": 1000,
    },
}


def read_jsonl(path: Path) -> Iterator[dict]:
    """Read plain or gzip-compressed JSONL records."""

    path = Path(path)

    if not path.is_file():
        raise FileNotFoundError(f"Missing input file: {path}")

    opener = gzip.open if path.suffix == ".gz" else open

    with opener(path, "rt", encoding="utf-8-sig") as file:
        for line_number, line in enumerate(file, start=1):
            try:
                record = json.loads(line)
            except json.JSONDecodeError as exc:
                raise ValueError(
                    f"Invalid JSON in {path}, line {line_number}"
                ) from exc

            if not isinstance(record, dict):
                raise ValueError(
                    f"Expected object in {path}, line {line_number}"
                )

            yield record


def get_dataset_paths(dataset_name: str) -> dict:
    """Return the three input paths for a supported dataset."""

    if dataset_name not in DATASET_CONFIG:
        raise ValueError(f"Unsupported dataset: {dataset_name}")

    config = DATASET_CONFIG[dataset_name]
    directory = config["directory"]
    extension = config["extension"]

    return {
        "events": directory / f"canonical_events{extension}",
        "mappings": directory / f"mapping_decisions{extension}",
        "effects": directory / f"effect_qualification{extension}",
    }



def iter_aligned_records(dataset_name: str) -> Iterator[dict]:
    """Align canonical events, mappings and effect records."""

    from itertools import zip_longest

    paths = get_dataset_paths(dataset_name)
    expected_count = DATASET_CONFIG[dataset_name]["expected_count"]

    seen_ids = set()
    count = 0

    for event, mapping, effect in zip_longest(
        read_jsonl(paths["events"]),
        read_jsonl(paths["mappings"]),
        read_jsonl(paths["effects"]),
    ):
        count += 1

        if event is None or mapping is None or effect is None:
            raise ValueError(
                f"{dataset_name}: Missing record at row {count}"
            )

        event_id = event.get("event_id")

        if not isinstance(event_id, str) or not event_id.strip():
            raise ValueError(
                f"{dataset_name}: Invalid event ID at row {count}"
            )

        if event_id in seen_ids:
            raise ValueError(
                f"{dataset_name}: Duplicate event ID: {event_id}"
            )

        if not (
            event_id == mapping.get("event_id")
            == effect.get("event_id")
        ):
            raise ValueError(
                f"{dataset_name}: Event ID mismatch at row {count}"
            )

        seen_ids.add(event_id)

        yield {
            "dataset": dataset_name,
            "event_id": event_id,
            "canonical_event": event,
            "mapping_decision": mapping,
            "effect_qualification": effect,
        }

    if count != expected_count:
        raise ValueError(
            f"{dataset_name}: Expected {expected_count} records, "
            f"received {count}"
        )



def check_event_eligibility(record: dict) -> tuple[bool, str]:
    """Check structural eligibility before evidence validation."""

    event = record["canonical_event"]
    mapping = record["mapping_decision"]
    effect = record["effect_qualification"]

    # Check consistency between mapping and effect records.
    shared_fields = (
        "event_id",
        "mapping_decision_id",
        "mapping_version",
        "target_asset_id",
        "mapping_status",
        "mapping_evidence_ids",
    )

    for field in shared_fields:
        if field not in mapping or field not in effect:
            return False, f"missing_field:{field}"

        if mapping[field] != effect[field]:
            return False, f"inconsistent_field:{field}"

    # Normal traffic does not require impact analysis.
    traffic = event.get("traffic_category")

    if traffic == "normal_traffic":
        return False, "normal_traffic"

    if traffic != "attack":
        return False, "unsupported_traffic_category"

    # A railway asset must be identified.
    if mapping.get("mapping_status") != "mapped":
        return False, "mapping_not_resolved"

    # An initial effect must be qualified.
    if effect.get("effect_status") != "qualified":
        return False, "effect_not_qualified"

    required_fields = (
        "target_asset_id",
        "mapping_decision_id",
        "mapping_version",
        "scenario_id",
        "initial_effect",
    )

    for field in required_fields:
        value = effect.get(field)

        if not isinstance(value, str) or not value.strip():
            return False, f"missing_or_invalid:{field}"

    # Evidence references must be present.
    for field in ("mapping_evidence_ids", "effect_evidence_ids"):
        evidence = effect.get(field)

        if not isinstance(evidence, list) or not evidence:
            return False, f"missing_evidence:{field}"

        if any(
            not isinstance(item, str) or not item.strip()
            for item in evidence
        ):
            return False, f"invalid_evidence:{field}"

    return True, "structurally_eligible"




def load_evidence_registry() -> dict:
    """Load evidence references while preserving their scopes."""

    import csv

    registry_files = {
        "shared": (
            PROJECT_ROOT
            / "integration/shared_registry/evidence_registry.csv"
        ),
        "dependency": (
            PROJECT_ROOT
            / "backend/config/railway/asset_dependency_evidence_register.csv"
        ),
        "propagation": (
            PROJECT_ROOT
            / "backend/config/railway/rule_evidence_register.csv"
        ),
    }

    registry = {}

    for registry_type, path in registry_files.items():

        if not path.is_file():
            raise FileNotFoundError(
                f"Missing evidence registry: {path}"
            )

        with path.open(
            encoding="utf-8-sig", newline=""
        ) as file:

            reader = csv.DictReader(file)

            if "evidence_id" not in (reader.fieldnames or []):
                raise ValueError(
                    f"Missing evidence_id column: {path}"
                )

            for row in reader:
                evidence_id = row.get("evidence_id")

                if not evidence_id or not evidence_id.strip():
                    raise ValueError(
                        f"Empty evidence ID in {path}"
                    )

                if evidence_id in registry:
                    raise ValueError(
                        f"Duplicate evidence ID: {evidence_id}"
                    )

                if registry_type == "shared":
                    scope = row.get("scope")

                    if not scope or not scope.strip():
                        raise ValueError(
                            f"Missing scope: {evidence_id}"
                        )

                elif registry_type == "dependency":
                    scope = "functional_dependency"

                else:
                    scope = "propagation_rule"

                registry[evidence_id] = {
                    "registry_type": registry_type,
                    "scope": scope,
                    "source_file": str(path),
                    "record": row,
                }

    return registry




def validate_event_evidence(
    record: dict,
    evidence_registry: dict,
    approved_event_evidence: dict | None = None,
) -> tuple[bool, str]:
    """Validate evidence references and approved event context."""

    eligible, reason = check_event_eligibility(record)

    if not eligible:
        return False, reason

    event = record["canonical_event"]
    mapping = record["mapping_decision"]
    effect = record["effect_qualification"]

    evidence_groups = (
        ("mapping_evidence_ids", "event_asset_mapping"),
        ("effect_evidence_ids", "event_effect_qualification"),
    )

    for field, required_scope in evidence_groups:

        evidence_ids = effect[field]

        if len(evidence_ids) != len(set(evidence_ids)):
            return False, f"duplicate_evidence:{field}"

        for evidence_id in evidence_ids:

            evidence = evidence_registry.get(evidence_id)

            if evidence is None:
                return False, f"unknown_evidence:{evidence_id}"

            if evidence.get("scope") != required_scope:
                return False, f"invalid_evidence_scope:{evidence_id}"

            if approved_event_evidence is None:
                return False, "approved_event_evidence_unavailable"

            approval = approved_event_evidence.get(evidence_id)

            if not isinstance(approval, dict):
                return False, f"unapproved_evidence:{evidence_id}"

            expected_context = {
                "dataset": record["dataset"],
                "event_id": event["event_id"],
                "target_asset_id": mapping["target_asset_id"],
                "mapping_decision_id": mapping["mapping_decision_id"],
                "mapping_version": mapping["mapping_version"],
                "scope": required_scope,
            }

            if field == "effect_evidence_ids":
                expected_context["scenario_id"] = effect["scenario_id"]
                expected_context["initial_effect"] = effect["initial_effect"]

            for key, expected_value in expected_context.items():

                if approval.get(key) != expected_value:
                    return False, (
                        f"evidence_context_mismatch:"
                        f"{evidence_id}:{key}"
                    )

    return True, "event_evidence_validated"




def convert_to_impact_input(
    record: dict,
    evidence_registry: dict,
    approved_event_evidence: dict | None = None,
):
    """Convert a validated event into a strict ImpactInput."""

    from .schemas import MappedEvent, ImpactInput

    event = record["canonical_event"]
    mapping = record["mapping_decision"]
    effect = record["effect_qualification"]

    event_id = record.get("event_id")

    if not isinstance(event_id, str) or not event_id.strip():
        raise ValueError("Invalid event ID")

    if not (
        event_id == event.get("event_id")
        == mapping.get("event_id")
        == effect.get("event_id")
    ):
        raise ValueError("Event ID mismatch")

    validated, reason = validate_event_evidence(
        record,
        evidence_registry,
        approved_event_evidence,
    )

    if not validated:
        raise ValueError(
            f"Impact conversion rejected: {reason}"
        )

    valid_assets = {
        "A01", "A02", "A03",
        "A04", "A05", "A06"
    }

    if mapping["target_asset_id"] not in valid_assets:
        raise ValueError("Unknown railway asset")

    mapped_event = MappedEvent(
        event_id=event_id,
        scenario_id=effect["scenario_id"],
        target_asset_id=mapping["target_asset_id"],
        mapping_status=mapping["mapping_status"],
        mapping_version=mapping["mapping_version"],
        mapping_decision_id=mapping["mapping_decision_id"],
        mapping_evidence_ids=mapping["mapping_evidence_ids"],
        initial_effect=effect["initial_effect"],
        effect_qualification_status=effect["effect_status"],
        effect_evidence_ids=effect["effect_evidence_ids"],
    )

    return ImpactInput(
        mapped_event=mapped_event,
        analysis_mode="strict",
        experimental_edges=[],
        conditions=[],
    )




def process_dataset(
    dataset_name: str,
    approved_event_evidence: dict | None = None,
) -> dict:
    """Process a dataset without executing the impact engine."""

    from collections import Counter

    evidence_registry = load_evidence_registry()

    total_events = 0
    normal_events = 0
    attack_events = 0

    rejection_reasons = Counter()
    impact_inputs = []

    for record in iter_aligned_records(dataset_name):

        total_events += 1

        event = record["canonical_event"]
        traffic = event.get("traffic_category")

        if traffic == "normal_traffic":
            normal_events += 1

        elif traffic == "attack":
            attack_events += 1

        eligible, reason = check_event_eligibility(record)

        if not eligible:
            rejection_reasons[reason] += 1
            continue

        validated, reason = validate_event_evidence(
            record,
            evidence_registry,
            approved_event_evidence,
        )

        if not validated:
            rejection_reasons[reason] += 1
            continue

        request = convert_to_impact_input(
            record,
            evidence_registry,
            approved_event_evidence,
        )

        impact_inputs.append(request)

    return {
        "dataset": dataset_name,
        "total_events": total_events,
        "normal_events": normal_events,
        "attack_events": attack_events,
        "not_eligible_events": sum(
            rejection_reasons.values()
        ),
        "rejection_reasons": dict(rejection_reasons),
        "impact_input_count": len(impact_inputs),
        "impact_inputs": impact_inputs,
        "dfs_calls": 0,
        "processing_complete": True,
    }



