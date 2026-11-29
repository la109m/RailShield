// RailShield prototype data
// Assets and edges come from the team research files:
//   research/asset_register.csv (Lama) and dependency_edges.csv (Ahad).
// Events, archive items and reports are DEMO fixtures only.

const SOURCES = {
  U1: "UNISIG SUBSET-091 v3.6.0",
  U2: "UNISIG SUBSET-054 v3.0.0",
  E1: "ENISA, Zoning and Conduits for Railways (2022)",
  E2: "ENISA, Railway Cybersecurity Good Practices (2021)",
  A: "Adif Network Statement 2025",
  N3: "European Commission, Subsystems and Constituents of the ERTMS",
  N6: "ERA, Guide for the application of the TSI OPE",
  N7: "Network Rail, Track circuits explained",
  RB: "Rail Baltica, Railway control-command signalling design guidelines",
  S: "STSRS dataset paper (ICISSP 2026)"
};

const ASSETS = [
  {
    id: "A01",
    name: "Traffic Control Centre",
    short: "OCC",
    tag: "Operations supervision",
    icon: "▣",
    summary: "Supervises and coordinates train traffic and route requests.",
    func: "Supervises and manages train traffic: train-location monitoring, traffic supervision, real-time traffic management (TMS) and route setting (manual or automatic where provided). Sends route-setting commands to the interlocking, which decides if a route is safe.",
    zone: "ENISA example zone: Rail OP Control center (ZC-L4)",
    inputs: "Train locations; real-time traffic state; timetable (for automatic route setting)",
    outputs: "Route-setting commands to the interlocking; updated traffic plan",
    ids: "No ETCS variable (outside ETCS). Dataset field STSRS ControlCentreID is simulated only.",
    threats: "ENISA Scenario 2 (sabotage of traffic supervision); ransomware on IT systems; ATCS-based analogies",
    edges: ["E02"],
    evidence: "European Commission ERTMS page; ENISA Annex A p. 37; Adif p. 45; Rail Baltica §9.7 p. 33"
  },
  {
    id: "A02",
    name: "Railway Interlocking",
    short: "Interlocking",
    tag: "Trackside control",
    icon: "⚙",
    summary: "Controls safe route setting and prevents conflicting route commands.",
    func: "Guarantees route safety: sets and releases signals and points, prevents incompatible routes, and uses track-section status. Sends route status to the RBC. Technology varies (electronic, relay, mechanical).",
    zone: "ENISA example zones: Interlock local (ZC-L5s), Interlock System Head (ZC-L5)",
    inputs: "Route commands from the control centre or a local operator; occupancy status from train detection",
    outputs: "Signal and point commands; route status to the RBC",
    ids: "No ETCS variable. STSRS SignalID is NOT an interlocking ID.",
    threats: "ENISA Scenario 1 (compromise of signalling); unauthorised access, DoS, message modification (secondhand)",
    edges: ["E01", "E02", "E06"],
    evidence: "European Commission ERTMS page; ENISA Annex A p. 35; Adif pp. 43-44; SUBSET-091 §9.1.1.2"
  },
  {
    id: "A03",
    name: "Radio Block Centre",
    short: "RBC",
    tag: "ETCS trackside",
    icon: "▤",
    summary: "Provides movement authority information to the ETCS on-board equipment.",
    func: "Receives train position information over GSM-R and sends movement authorities. Gets route status from the interlocking and talks to adjacent RBCs.",
    zone: "ENISA example zone: RBC (ZC-L5s)",
    inputs: "Train position reports (via radio); route status from the interlocking",
    outputs: "Movement authorities and ETCS information to trains",
    ids: "NID_RBC, NID_C, NID_RADIO (standard variable names, NOT real site values)",
    threats: "Radio-message delay or deletion; message masquerade (needs compromised keys)",
    edges: ["E01", "E03", "E05"],
    evidence: "SUBSET-091 Fig. 2 and §5.3-5.4; SUBSET-054 §§4.1.7, 4.1.10, 4.1.15; European Commission ERTMS page"
  },
  {
    id: "A04",
    name: "Railway Radio Network",
    short: "GSM-R",
    tag: "Railway communications",
    icon: "◉",
    summary: "Carries the train-to-ground communications used by the modeled ETCS environment.",
    func: "Carries ETCS data between the train and the RBC, and voice between ground and train, on railway-only frequency bands.",
    zone: "ENISA example zone: GSM-R (ZC-L5s)",
    inputs: "Messages from the RBC and from trains (both directions)",
    outputs: "Delivery of the same messages to the other end",
    ids: "NID_MN (network ID), NID_RADIO (subscriber numbers). STSRS PacketLoss/Latency are simulated, not GSM-R measurements.",
    threats: "DoS; RF jamming; interception (generic); stealthy replay (simulated in STSRS)",
    edges: ["E03", "E04"],
    evidence: "SUBSET-091 Fig. 2; SUBSET-054 §4.1.14; ERA OPE guide §4.3.7.8 p. 106; STSRS Table 2"
  },
  {
    id: "A05",
    name: "On-board Train Protection",
    short: "ETCS On-board",
    tag: "Train / on-board",
    icon: "🚆",
    summary: "Monitors the train against authorized speed and movement limits.",
    func: "Supervises train speed and distance against the movement authority, shows information to the driver, and commands braking through the train interface.",
    zone: "ENISA example zone: Signalling / ATP on rolling stock (ZC-RS5)",
    inputs: "Movement authorities; balise data; odometry; driver entries",
    outputs: "Position reports; driver display; brake commands",
    ids: "NID_ENGINE (standard variable). STSRS TrainID is NOT NID_ENGINE.",
    threats: "Corrupted balise data; on-board network attacks (MVB, CAN); masqueraded radio messages",
    edges: ["E04", "E05"],
    evidence: "SUBSET-091 §4.2.1.8; SUBSET-054 §4.1.8; European Commission ERTMS page (BTM, DMI, TIU)"
  },
  {
    id: "A06",
    name: "Track Occupancy Detection",
    short: "Train detection",
    tag: "Trackside sensing",
    icon: "▦",
    summary: "Detects whether defined track sections are occupied or clear.",
    func: "Track circuits and axle counters detect whether a section is occupied and report occupied or clear status to the interlocking.",
    zone: "Not drawn as a separate zone in ENISA Fig. 10 (field equipment)",
    inputs: "Train presence on the section (track circuit) or axles passing (axle counter)",
    outputs: "Occupied / clear status to the interlocking",
    ids: "No ETCS variable. No matching STSRS field.",
    threats: "False occupied / false clear (project hypotheses); physical sabotage (generic)",
    edges: ["E06"],
    evidence: "Adif p. 44; Network Rail track circuits page; Rail Baltica §5 p. 18; SUBSET-091 §9.1.1.2"
  }
];

// Ahad's dependency edges (provider -> dependent)
const EDGES = [
  { id: "E01", from: "A02", to: "A03", meaning: "Interlocking / route status to RBC", source: "European Commission ERTMS page (RBC section); Rail Baltica §4.1 p. 16" },
  { id: "E02", from: "A01", to: "A02", meaning: "Traffic control / route requests to interlocking", source: "Rail Baltica §9.7 p. 33; European Commission ERTMS page (Control Centre)" },
  { id: "E03", from: "A04", to: "A03", meaning: "Radio communication transport supporting RBC", source: "European Commission ERTMS page (RBC section); SUBSET-091 Fig. 2" },
  { id: "E04", from: "A04", to: "A05", meaning: "Radio data transport to ETCS on-board", source: "European Commission ERTMS page (ETCS/ATO data radio)" },
  { id: "E05", from: "A03", to: "A05", meaning: "Movement authority information", source: "European Commission ERTMS page (RBC section); ENISA Annex A p. 35" },
  { id: "E06", from: "A06", to: "A02", meaning: "Track occupancy status required for route logic", source: "Adif p. 44; Rail Baltica §5 p. 18" }
];

// ---- DEMO fixtures (not real detections) ----
const EVENTS = [
  {
    id: "DEMO-101", time: "2026-11-28 13:42", type: "DoS", dataset: "STSRS", record: "fixture-stsrs-101",
    mapping: "scenario", asset: "A04",
    effect: "communication_unavailable",
    paths: [
      { edge: "E03", path: "Railway Radio Network → Radio Block Centre", effect: "radio_communication_unavailable" },
      { edge: "E04", path: "Railway Radio Network → On-board Train Protection", effect: "radio_communication_unavailable" }
    ]
  },
  {
    id: "DEMO-102", time: "2026-11-28 13:18", type: "Jamming", dataset: "STSRS", record: "fixture-stsrs-102",
    mapping: "scenario", asset: "A04",
    effect: "communication_unavailable",
    paths: [
      { edge: "E03", path: "Railway Radio Network → Radio Block Centre", effect: "radio_communication_unavailable" },
      { edge: "E04", path: "Railway Radio Network → On-board Train Protection", effect: "radio_communication_unavailable" }
    ]
  },
  { id: "DEMO-103", time: "2026-11-28 12:55", type: "Replay Attack", dataset: "STSRS", record: "fixture-stsrs-103", mapping: "unresolved", asset: null, effect: null, paths: [] },
  { id: "DEMO-104", time: "2026-11-28 12:32", type: "Network anomaly", dataset: "SCADANet", record: "fixture-scadanet-104", mapping: "unresolved", asset: null, effect: null, paths: [] },
  { id: "DEMO-105", time: "2026-11-28 12:10", type: "Normal", dataset: "SCADANet", record: "fixture-scadanet-105", mapping: "none", asset: null, effect: null, paths: [] }
];

const ARCHIVE = [
  { id: "SNAP-101", event: "DEMO-101", title: "DoS", created: "2026-11-28 13:42", note: "Communication service degradation; mapping and outputs are illustrative scenario fixtures" },
  { id: "SNAP-102", event: "DEMO-102", title: "Jamming", created: "2026-11-28 13:18", note: "Radio transport degradation; mapping and outputs are illustrative scenario fixtures" }
];

const REPORTS = [
  { id: "DEMO-RPT-01", event: "DEMO-101", title: "DoS — Experimental Analysis" },
  { id: "DEMO-RPT-02", event: "DEMO-102", title: "Jamming — Experimental Analysis" }
];

const SERVICES = [
  {
    id: "radio", name: "Train-to-ground radio service", kind: "GSM-R reference communication",
    assets: "Railway Radio Network, Radio Block Centre, On-board Train Protection",
    indicators: "Packet loss; Latency; Communication availability",
    source: "SUBSET-091 Fig. 2; STSRS feature schema (Table 4)"
  },
  {
    id: "ma", name: "Movement authority information", kind: "Functional data exchange",
    assets: "Radio Block Centre, On-board Train Protection",
    indicators: "No safe RBC message within the configured time (T_NVCONTACT)",
    source: "European Commission ERTMS page (RBC); ERA OPE guide §4.3.7.8 p. 106"
  },
  {
    id: "route", name: "Route and occupancy updates", kind: "Trackside reference service",
    assets: "Track Occupancy Detection, Railway Interlocking, Radio Block Centre",
    indicators: "Section status: clear, occupied, or disturbed",
    source: "Adif p. 44; Rail Baltica §5 p. 18"
  }
];
