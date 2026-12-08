# DEEPSHIELD Architecture Overview

## Database Schema (10 Relational Tables)
1. `users` (`core.User`) — Custom user model with role (`admin`, `researcher`, `engineer`) and organization.
2. `submarine_profiles` (`core.SubmarineProfile`) — Virtual submarine digital twin profiles.
3. `component_records` (`core.ComponentRecord`) — Submarine structural components mapped to 3D `section_key`s.
4. `simulation_scenarios` (`core.SimulationScenario`) — Saved educational simulation configurations and summaries.
5. `environmental_records` (`core.EnvironmentalRecord`) — Simulated depth, pressure, thermal, vibration, strain, and moisture readings.
6. `risk_predictions` (`core.RiskPrediction`) — AI classification outputs, probabilities, model comparisons, and anomaly scores.
7. `anomaly_records` (`core.AnomalyRecord`) — Isolation Forest statistical anomaly logs (distinct from physical leaks).
8. `maintenance_records` (`core.MaintenanceRecord`) — Automatically generated inspection recommendations.
9. `notifications` (`core.Notification`) — Automated alerts for High-risk or anomalous assessments.
10. `assessment_reports` (`core.AssessmentReport`) — Metadata for downloadable ReportLab PDF reports.
