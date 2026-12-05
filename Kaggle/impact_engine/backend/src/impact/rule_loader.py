"""Load and validate RailShield propagation rules."""

from pathlib import Path

from .graph_loader import (
    DEFAULT_CONFIG_DIR,
    load_dependency_graph,
    read_registry,
)


def parse_boolean(value):
    """Reject invalid boolean configuration values."""

    value = str(value).strip().lower()

    if value == "true":
        return True

    if value == "false":
        return False

    raise ValueError(f"Invalid boolean value: {value}")


def load_propagation_rules(graph, config_dir=None):
    """Load rules and validate graph, evidence and conditions."""

    config_dir = (
        Path(config_dir)
        if config_dir is not None
        else DEFAULT_CONFIG_DIR
    )

    rules = read_registry(
        config_dir / "propagation_rules.csv",
        [
            "rule_id",
            "edge_id",
            "source_id",
            "target_id",
            "required_effect",
            "propagated_effect",
            "operational_condition",
            "rule_status",
            "propagation_enabled",
            "evidence_ids",
            "rule_version",
            "validation_status",
            "condition_id",
            "condition_version",
        ],
    )

    evidence = read_registry(
        config_dir / "rule_evidence_register.csv",
        [
            "evidence_id",
            "rule_id",
            "edge_id",
            "validation_status",
        ],
    )

    conditions = read_registry(
        config_dir / "condition_registry.csv",
        [
            "condition_id",
            "rule_id",
            "edge_id",
            "condition_version",
            "condition_description",
            "evidence_ids",
            "default_state",
            "validation_status",
        ],
    )

    # Validate unique identifiers.

    if not rules["rule_id"].is_unique:
        raise ValueError("Duplicate rule IDs")

    if not rules["edge_id"].is_unique:
        raise ValueError("Multiple rules for one edge")

    if not evidence["evidence_id"].is_unique:
        raise ValueError("Duplicate rule evidence IDs")

    if not conditions["condition_id"].is_unique:
        raise ValueError("Duplicate condition IDs")

    if not conditions["rule_id"].is_unique:
        raise ValueError("Multiple conditions for one rule")

    rule_ids = set(rules["rule_id"])

    if set(evidence["rule_id"]) != rule_ids:
        raise ValueError("Rule evidence coverage mismatch")

    if set(conditions["rule_id"]) != rule_ids:
        raise ValueError("Condition coverage mismatch")

    # Build lookup tables.

    graph_edges = {
        data["edge_id"]: (source, target)
        for source, target, data
        in graph.edges(data=True)
    }

    evidence_lookup = evidence.set_index("evidence_id")

    condition_lookup = conditions.set_index("condition_id")

    validated_rules = {}

    # Validate each propagation rule.

    for row in rules.to_dict("records"):

        rule_id = row["rule_id"]
        edge_id = row["edge_id"]
        condition_id = row["condition_id"]

        if edge_id not in graph_edges:
            raise ValueError(
                f"Unknown edge in rule {rule_id}"
            )

        source, target = graph_edges[edge_id]

        if (
            row["source_id"] != source
            or row["target_id"] != target
        ):
            raise ValueError(
                f"Rule relationship mismatch: {rule_id}"
            )

        # Validate evidence links.

        evidence_ids = [
            item.strip()
            for item in row["evidence_ids"].split(";")
        ]

        if len(evidence_ids) != len(set(evidence_ids)):
            raise ValueError(
                f"Duplicate evidence links: {rule_id}"
            )

        expected_ids = set(
            evidence.loc[
                evidence["rule_id"] == rule_id,
                "evidence_id",
            ]
        )

        if set(evidence_ids) != expected_ids:
            raise ValueError(
                f"Rule evidence mismatch: {rule_id}"
            )

        for evidence_id in evidence_ids:

            if evidence_id not in evidence_lookup.index:
                raise ValueError(
                    f"Unknown rule evidence: {evidence_id}"
                )

            record = evidence_lookup.loc[evidence_id]

            if (
                record["rule_id"] != rule_id
                or record["edge_id"] != edge_id
            ):
                raise ValueError(
                    f"Evidence relationship mismatch: {rule_id}"
                )

            if (
                record["validation_status"]
                != "not_operationally_validated"
            ):
                raise ValueError(
                    f"Unexpected evidence status: {rule_id}"
                )

        # Validate the linked condition.

        if condition_id not in condition_lookup.index:
            raise ValueError(
                f"Unknown condition: {condition_id}"
            )

        condition = condition_lookup.loc[condition_id]

        if (
            condition["rule_id"] != rule_id
            or condition["edge_id"] != edge_id
        ):
            raise ValueError(
                f"Condition relationship mismatch: {rule_id}"
            )

        if (
            condition["condition_version"]
            != row["condition_version"]
        ):
            raise ValueError(
                f"Condition version mismatch: {rule_id}"
            )

        condition_evidence = {
            item.strip()
            for item in condition["evidence_ids"].split(";")
        }

        if condition_evidence != set(evidence_ids):
            raise ValueError(
                f"Condition evidence mismatch: {rule_id}"
            )

        if condition["default_state"] != "unknown":
            raise ValueError(
                f"Invalid default condition state: {condition_id}"
            )

        if (
            condition["validation_status"]
            != "not_operationally_validated"
        ):
            raise ValueError(
                f"Unexpected condition status: {condition_id}"
            )

        # Enforce the current Phase 1 validation policy.

        enabled = parse_boolean(
            row["propagation_enabled"]
        )

        if row["rule_status"] != "proposed_evidence_informed":
            raise ValueError(
                f"Unsupported rule status: {rule_id}"
            )

        if (
            row["validation_status"]
            != "not_operationally_validated"
        ):
            raise ValueError(
                f"Unexpected validation status: {rule_id}"
            )

        if enabled:
            raise ValueError(
                f"Unvalidated rule cannot be enabled: {rule_id}"
            )

        # Preserve validated rule metadata.

        rule = dict(row)

        rule["propagation_enabled"] = enabled
        rule["evidence_ids"] = evidence_ids
        rule["condition"] = condition.to_dict()
        rule["condition"]["condition_id"] = condition_id

        validated_rules[edge_id] = rule

    return validated_rules


def get_enabled_rules(rules):
    """Return rules enabled for strict analysis."""

    return {
        edge_id: rule
        for edge_id, rule in rules.items()
        if rule["propagation_enabled"] is True
    }


if __name__ == "__main__":

    graph = load_dependency_graph()

    rules = load_propagation_rules(graph)

    enabled_rules = get_enabled_rules(rules)

    print("RailShield Propagation Rules")
    print("Available rules:", len(rules))
    print("Enabled rules:", len(enabled_rules))

    print("\nValidated rule relationships:")

    for edge_id, rule in sorted(rules.items()):

        print(
            f"{rule['rule_id']} | "
            f"{edge_id} | "
            f"{rule['condition_id']} | "
            f"Version: {rule['rule_version']} | "
            f"Enabled: {rule['propagation_enabled']} | "
            f"Evidence: {', '.join(rule['evidence_ids'])}"
        )

    print("\nRULE LOADER VALIDATION: PASSED")
