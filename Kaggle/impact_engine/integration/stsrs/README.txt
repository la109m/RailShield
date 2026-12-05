RailShield STSRS integration sample for Ahd

Source: local reproduction of railshield-stsrs-integration-ruba-ipynb (3).ipynb, using its original embedded runtime, frozen RF handoff and shared registry. The original Kaggle folder stsrs_backend_outputs_bcf94f07 was not directly downloaded. The reproduced full run passed the original exporter checks and matches the saved notebook counts.

The three JSONL.GZ files contain 1,000 aligned real RF events, 250 per predicted class (Normal, DoS, Jamming, Replay), selected in original export order. The same Event IDs and order are preserved in all three files. The four JSON reports are unmodified full-run exports for 2,000,000 events, not sample statistics. No impact requests qualified.
