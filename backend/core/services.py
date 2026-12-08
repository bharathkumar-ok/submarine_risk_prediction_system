from datetime import date, timedelta
from django.utils import timezone

from ml_engine.predictor import predict_structural_risk
from .models import (
    AnomalyRecord,
    AssessmentReport,
    ComponentRecord,
    EnvironmentalRecord,
    MaintenanceRecord,
    Notification,
    RiskPrediction,
)


def _days_since(prev_date) -> int:
    if not prev_date:
        return 180
    delta = date.today() - prev_date
    return max(1, delta.days)


def run_ai_assessment(
    component: ComponentRecord,
    env_params: dict,
    user=None,
    scenario=None,
) -> RiskPrediction:
    """
    Executes the full AI structural assessment workflow:
      1. Saves EnvironmentalRecord
      2. Calls ML engine (Random Forest, LR, XGBoost, Isolation Forest)
      3. Saves RiskPrediction
      4. Synchronizes ComponentRecord risk & confidence (for 3D Digital Twin)
      5. Logs AnomalyRecord if Isolation Forest flags an unusual pattern
      6. Generates data-driven MaintenanceRecord recommendations
      7. Emits Notification alert on High risk or statistical anomaly
      8. Creates AssessmentReport record for PDF export
    """
    depth_m = float(env_params.get("simulated_depth_m", 180.0))
    pressure_mpa = float(env_params.get("simulated_pressure_mpa", round(depth_m * 0.0101, 3)))
    thermal_delta = float(env_params.get("thermal_delta_c", 4.5))
    vibration = float(env_params.get("vibration_index", 2.4))
    strain = float(env_params.get("strain_ratio", 0.35))
    moisture = float(env_params.get("moisture_ingress_indicator", 0.16))

    env_record = EnvironmentalRecord.objects.create(
        submarine=component.submarine,
        component=component,
        scenario=scenario,
        simulated_depth_m=depth_m,
        simulated_pressure_mpa=pressure_mpa,
        thermal_delta_c=thermal_delta,
        vibration_index=vibration,
        strain_ratio=strain,
        moisture_ingress_indicator=moisture,
    )

    prior_anomalies = component.anomalies.filter(is_resolved=False).count()
    days_since_insp = _days_since(component.previous_inspection_date)

    ml_input = {
        "component_category": component.category,
        "material_category": component.material_category,
        "simulated_depth_m": depth_m,
        "simulated_pressure_mpa": pressure_mpa,
        "condition_score": float(env_params.get("condition_score", component.condition_score)),
        "corrosion_index": float(env_params.get("corrosion_index", component.corrosion_indicator)),
        "thermal_delta_c": thermal_delta,
        "vibration_index": vibration,
        "strain_ratio": strain,
        "moisture_ingress_indicator": moisture,
        "days_since_inspection": days_since_insp,
        "prior_anomaly_count": prior_anomalies,
    }

    ml_result = predict_structural_risk(ml_input)

    prediction = RiskPrediction.objects.create(
        submarine=component.submarine,
        component=component,
        environmental_record=env_record,
        predicted_risk=ml_result["predicted_risk"],
        confidence=ml_result["confidence"],
        probabilities_json=ml_result["prediction_probabilities"],
        model_comparison_json=ml_result["model_comparison"],
        contributing_indicators_json=ml_result["contributing_indicators"],
        anomaly_detected=ml_result["anomaly_detected"],
        anomaly_score=ml_result["anomaly_score"],
        assessed_by=user,
    )

    # Sync Digital Twin component state
    component.current_risk_category = prediction.predicted_risk
    component.latest_prediction_confidence = prediction.confidence
    if "condition_score" in env_params:
        component.condition_score = float(env_params["condition_score"])
    if "corrosion_index" in env_params:
        component.corrosion_indicator = float(env_params["corrosion_index"])
    component.save()

    # Anomaly Record
    if ml_result["anomaly_detected"]:
        severity = "Critical Pattern" if ml_result["anomaly_score"] < -0.08 else "Elevated"
        AnomalyRecord.objects.create(
            prediction=prediction,
            submarine=component.submarine,
            component=component,
            anomaly_score=ml_result["anomaly_score"],
            severity=severity,
            indicator_source="Isolation Forest (Simulated Multi-Sensor)",
            explanation=ml_result["anomaly_explanation"],
        )

    # Automatic Maintenance Intelligence
    _generate_maintenance_recommendation(component, prediction, prior_anomalies, days_since_insp, moisture)

    # Automatic Notification System
    if prediction.predicted_risk == "High" or prediction.anomaly_detected:
        priority = "High" if prediction.predicted_risk == "High" else "Warning"
        reason_parts = []
        if prediction.predicted_risk == "High":
            reason_parts.append(f"AI classified risk as High ({prediction.confidence * 100:.1f}% synthetic confidence)")
        if prediction.anomaly_detected:
            reason_parts.append(f"Isolation Forest flagged statistical anomaly (score {prediction.anomaly_score:.3f})")

        Notification.objects.create(
            user=user,
            submarine=component.submarine,
            component=component,
            prediction=prediction,
            title=f"{priority} Alert: {component.name} ({component.component_code})",
            message=" | ".join(reason_parts) + ". Recommended: Schedule engineering inspection review.",
            priority=priority,
        )

    # Create AssessmentReport entry for PDF generation
    AssessmentReport.objects.create(
        prediction=prediction,
        submarine=component.submarine,
        component=component,
        generated_by=user,
        summary_notes=(
            f"Automated academic assessment for {component.name} under simulated depth "
            f"{depth_m:.1f}m ({pressure_mpa:.2f} MPa)."
        ),
    )

    return prediction


def _generate_maintenance_recommendation(
    component: ComponentRecord,
    prediction: RiskPrediction,
    prior_anomalies: int,
    days_since_insp: int,
    moisture: float,
) -> MaintenanceRecord:
    if prediction.predicted_risk == "High" or prediction.anomaly_detected:
        priority = "High Priority"
        due_days = 3
    elif prediction.predicted_risk == "Medium":
        priority = "Moderate"
        due_days = 14
    else:
        priority = "Routine"
        due_days = 45

    notes = []
    if prediction.anomaly_detected:
        notes.append("Review unusual multi-sensor assessment indicators flagged by Isolation Forest.")
    if moisture > 0.45:
        notes.append("Inspect simulated moisture ingress indicator trends and compare with historical seal records.")
    if prior_anomalies > 0:
        notes.append(f"Review {prior_anomalies} recurring unresolved statistical anomaly record(s) for this component.")
    if days_since_insp > 180:
        notes.append(f"Last recorded inspection was {days_since_insp} days ago; schedule an engineering inspection.")
    if component.corrosion_indicator > 0.4:
        notes.append("Compare current and previous simulated corrosion indicators against material baseline.")
    if not notes:
        notes.append("Continue standard periodic monitoring and update simulated inspection logs.")

    title = f"{priority} Inspection Review — {component.name}"
    return MaintenanceRecord.objects.create(
        component=component,
        prediction=prediction,
        title=title,
        recommendation_summary=" ".join(notes),
        priority=priority,
        status="Pending",
        scheduled_date=timezone.now().date() + timedelta(days=due_days),
    )
