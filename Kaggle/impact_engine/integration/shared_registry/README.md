# RailShield shared registry

The three CSVs are a single proposed shared transcription of Lama's
AssetRegisterV2.pdf. See the document's source tags on pages 1–2, assets
on pages 3–5, and threat scenarios and limitations on pages 6–7.
The evidence row identifiers are stable project references assigned to
entries in the PDF. The basis and source locators come from Lama's
register. The underlying publications were not independently reviewed for
this transcription. Use these files together across both dataset adapters.

The rows provide architecture and threat context. Event-to-asset and
effect decisions require separate reviewed event-specific evidence.
The validation script checks the shared IDs and confirms that the
existing SCADANet handoff remains empty.

```sh
python validate_registry.py . /path/to/RailShield_SCADANet_Backend_Handoff.zip
```
