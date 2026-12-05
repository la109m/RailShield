"""Validate condition sources against trusted analysis context."""

from dataclasses import dataclass

from .schemas import ConditionInput


@dataclass(frozen=True)
class ConditionSourceRecord:
    """Trusted association between a source and a condition."""

    source_reference: str
    scenario_id: str
    event_id: str
    condition_id: str
    condition_version: str
    source: str
    state: str


def validate_condition_context(
    condition_input,
    scenario_id,
    event_id,
    source_registry,
):
    """Verify that a condition belongs to the current analysis."""

    if not isinstance(condition_input, ConditionInput):
        raise TypeError("Expected a ConditionInput object")

    if not scenario_id or not event_id:
        return False, "Analysis context is incomplete"

    if condition_input.state == "unknown":
        return False, "Condition state is unknown"

    reference = condition_input.source_reference

    if not reference:
        return False, "Condition source reference is missing"

    if condition_input.source == "not_available":
        return False, "Condition source is unavailable"

    key = (
        reference,
        condition_input.condition_id,
    )

    record = source_registry.get(key)

    if record is None:
        return False, "Condition source reference is not registered"

    if not isinstance(record, ConditionSourceRecord):
        return False, "Invalid condition source record"

    if record.source_reference != reference:
        return False, "Source reference mismatch"

    if record.scenario_id != scenario_id:
        return False, "Condition belongs to a different scenario"

    if record.event_id != event_id:
        return False, "Condition belongs to a different event"

    if record.condition_id != condition_input.condition_id:
        return False, "Condition ID mismatch"

    if record.condition_version != condition_input.condition_version:
        return False, "Condition version mismatch"

    if record.source != condition_input.source:
        return False, "Condition source type mismatch"

    if record.state != condition_input.state:
        return False, "Condition state does not match source record"

    return True, "Condition source context verified"
