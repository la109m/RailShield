"""Evaluate RailShield operational condition records."""

from .schemas import ConditionInput, ConditionResult


EXPERIMENTAL_SOURCES = {
    "scenario_assumption",
    "synthetic_test",
}

OBSERVATION_SOURCES = {
    "simulator_observation",
    "testbed_observation",
}


def evaluate_condition(
    rule,
    condition_input=None,
    mode="strict",
):
    """Evaluate a supplied condition against its registered rule."""

    if mode not in {"strict", "experimental"}:
        raise ValueError(f"Invalid analysis mode: {mode}")

    condition_id = rule["condition_id"]
    condition_version = rule["condition_version"]

    if condition_input is None:

        condition_input = ConditionInput(
            condition_id=condition_id,
            condition_version=condition_version,
        )

    if not isinstance(condition_input, ConditionInput):
        raise TypeError("Expected a ConditionInput object")

    if condition_input.condition_id != condition_id:
        raise ValueError(
            f"Condition ID mismatch: {condition_id}"
        )

    if condition_input.condition_version != condition_version:
        raise ValueError(
            f"Condition version mismatch: {condition_id}"
        )

    state = condition_input.state
    source = condition_input.source
    reference = condition_input.source_reference

    satisfied = False

    if state == "unknown":

        reason = "Condition state is unknown"

    elif source == "not_available" or not reference:

        reason = "Condition source or reference is unavailable"

    elif state == "false":

        reason = "Required operational condition is false"

    elif mode == "strict":

        if source not in OBSERVATION_SOURCES:

            reason = (
                "Assumptions and synthetic tests "
                "are not accepted in strict mode"
            )

        elif not rule["propagation_enabled"]:

            reason = "Propagation rule is disabled"

        else:

            satisfied = True
            reason = "Condition satisfied by supplied observation"

    elif mode == "experimental":

        if source in EXPERIMENTAL_SOURCES:

            satisfied = True
            reason = (
                "Condition satisfied under an explicit "
                "experimental assumption"
            )

        elif source in OBSERVATION_SOURCES:

            satisfied = True
            reason = (
                "Condition satisfied by supplied observation "
                "in experimental mode"
            )

        else:

            reason = "Unsupported condition source"

    return ConditionResult(
        condition_id=condition_id,
        condition_version=condition_version,
        rule_id=rule["rule_id"],
        edge_id=rule["edge_id"],
        state=state,
        source=source,
        source_reference=reference,
        satisfied=satisfied,
        reason=reason,
    )


def evaluate_conditions(
    rules,
    condition_inputs,
    mode="strict",
):
    """Evaluate registered conditions and reject unknown inputs."""

    if mode not in {"strict", "experimental"}:
        raise ValueError(f"Invalid analysis mode: {mode}")

    registered_ids = {
        rule["condition_id"]
        for rule in rules.values()
    }

    supplied = {}

    for item in condition_inputs:

        if not isinstance(item, ConditionInput):
            raise TypeError("Expected a ConditionInput object")

        if item.condition_id not in registered_ids:
            raise ValueError(
                f"Unknown condition: {item.condition_id}"
            )

        if item.condition_id in supplied:
            raise ValueError(
                f"Duplicate condition: {item.condition_id}"
            )

        supplied[item.condition_id] = item

    results = {}

    for edge_id, rule in rules.items():

        condition_id = rule["condition_id"]

        results[edge_id] = evaluate_condition(
            rule=rule,
            condition_input=supplied.get(condition_id),
            mode=mode,
        )

    return results


def evaluate_conditions_with_context(
    rules,
    condition_inputs,
    *,
    scenario_id,
    event_id,
    source_registry,
    mode="strict",
):
    """Evaluate conditions with mandatory source context validation."""

    from .condition_context import validate_condition_context

    condition_inputs = list(condition_inputs)

    results = evaluate_conditions(
        rules=rules,
        condition_inputs=condition_inputs,
        mode=mode,
    )

    supplied = {
        item.condition_id: item
        for item in condition_inputs
    }

    for edge_id, result in results.items():

        condition = supplied.get(result.condition_id)

        if condition is None:
            continue

        valid, context_reason = validate_condition_context(
            condition_input=condition,
            scenario_id=scenario_id,
            event_id=event_id,
            source_registry=source_registry,
        )

        if not valid:

            results[edge_id] = result.model_copy(
                update={
                    "satisfied": False,
                    "reason": (
                        f"Context validation failed: "
                        f"{context_reason}"
                    ),
                }
            )

        else:

            results[edge_id] = result.model_copy(
                update={
                    "reason": (
                        f"{result.reason}; "
                        f"{context_reason}"
                    ),
                }
            )

    return results
