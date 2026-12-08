"""
Real-time ML Inference Service for DEEPSHIELD.
Loads trained Scikit-learn / XGBoost / Isolation Forest pipelines.
"""

import json
from pathlib import Path
from typing import Any

import joblib
import numpy as np
import pandas as pd

from ml_engine.train_models import ALL_FEATURES, train_and_save_all

ARTIFACTS_DIR = Path(__file__).resolve().parent / "artifacts"

_CACHE: dict[str, Any] = {}


def ensure_models_loaded() -> None:
    required = [
        "rf_pipeline.joblib",
        "lr_pipeline.joblib",
        "xgb_pipeline.joblib",
        "xgb_label_encoder.joblib",
        "iso_pipeline.joblib",
        "model_metrics.json",
    ]
    if not all((ARTIFACTS_DIR / fname).exists() for fname in required):
        train_and_save_all()

    if not _CACHE:
        _CACHE["rf"] = joblib.load(ARTIFACTS_DIR / "rf_pipeline.joblib")
        _CACHE["lr"] = joblib.load(ARTIFACTS_DIR / "lr_pipeline.joblib")
        _CACHE["xgb"] = joblib.load(ARTIFACTS_DIR / "xgb_pipeline.joblib")
        _CACHE["xgb_le"] = joblib.load(ARTIFACTS_DIR / "xgb_label_encoder.joblib")
        _CACHE["iso"] = joblib.load(ARTIFACTS_DIR / "iso_pipeline.joblib")
        with open(ARTIFACTS_DIR / "model_metrics.json", "r", encoding="utf-8") as f:
            _CACHE["metrics"] = json.load(f)


def get_model_metrics() -> dict:
    ensure_models_loaded()
    return _CACHE["metrics"]


def predict_structural_risk(record: dict) -> dict:
    ensure_models_loaded()

    row = {feat: record.get(feat) for feat in ALL_FEATURES}
    df = pd.DataFrame([row])

    rf = _CACHE["rf"]
    lr = _CACHE["lr"]
    xgb = _CACHE["xgb"]
    xgb_le = _CACHE["xgb_le"]
    iso = _CACHE["iso"]

    rf_pred = str(rf.predict(df)[0])
    rf_classes = list(rf.classes_)
    rf_probs = rf.predict_proba(df)[0]
    rf_prob_map = {str(c): round(float(p), 4) for c, p in zip(rf_classes, rf_probs)}

    lr_pred = str(lr.predict(df)[0])
    lr_probs = lr.predict_proba(df)[0]
    lr_prob_map = {str(c): round(float(p), 4) for c, p in zip(lr.classes_, lr_probs)}

    xgb_pred_idx = xgb.predict(df)[0]
    xgb_pred = str(xgb_le.inverse_transform([xgb_pred_idx])[0])
    xgb_probs = xgb.predict_proba(df)[0]
    xgb_prob_map = {str(c): round(float(p), 4) for c, p in zip(xgb_le.classes_, xgb_probs)}

    # Isolation Forest anomaly detection
    iso_raw = int(iso.predict(df)[0])  # -1 = anomaly, 1 = normal
    iso_score = float(iso.decision_function(df)[0])  # lower = more anomalous
    is_anomaly = iso_raw == -1

    # Identify top contributing indicators for this specific record
    indicators = []
    cond = float(record.get("condition_score") or 75.0)
    corr = float(record.get("corrosion_index") or 0.2)
    strain = float(record.get("strain_ratio") or 0.3)
    moisture = float(record.get("moisture_ingress_indicator") or 0.15)
    vib = float(record.get("vibration_index") or 2.0)
    depth = float(record.get("simulated_depth_m") or 150.0)

    if cond < 60:
        indicators.append({"name": "Condition Score", "value": cond, "note": "Below nominal baseline (60+)"})
    if corr > 0.45:
        indicators.append({"name": "Corrosion Index", "value": corr, "note": "Elevated simulated corrosion indicator"})
    if strain > 0.60:
        indicators.append({"name": "Strain Ratio", "value": strain, "note": "Elevated simulated structural strain"})
    if moisture > 0.45:
        indicators.append({"name": "Moisture Ingress Indicator", "value": moisture, "note": "Elevated synthetic leakage-indicator reading"})
    if vib > 5.5:
        indicators.append({"name": "Vibration Index", "value": vib, "note": "Elevated acoustic/vibration pattern"})
    if depth > 350:
        indicators.append({"name": "Simulated Depth", "value": depth, "note": "Deep-water hydrostatic simulation regime"})

    if not indicators:
        indicators.append({"name": "All Primary Indicators", "value": cond, "note": "Within nominal synthetic range"})

    anomaly_explanation = (
        "Isolation Forest flagged this observation as a statistical anomaly relative to "
        "the synthetic training distribution. Note: A statistical anomaly is an unusual "
        "data pattern and is NOT confirmation of physical water leakage."
        if is_anomaly
        else "Observation falls within the normal statistical distribution of the synthetic dataset."
    )

    return {
        "predicted_risk": rf_pred,
        "prediction_probabilities": rf_prob_map,
        "confidence": round(float(max(rf_probs)), 4),
        "model_comparison": {
            "random_forest": {"prediction": rf_pred, "probabilities": rf_prob_map},
            "logistic_regression": {"prediction": lr_pred, "probabilities": lr_prob_map},
            "xgboost": {"prediction": xgb_pred, "probabilities": xgb_prob_map},
        },
        "anomaly_detected": is_anomaly,
        "anomaly_score": round(iso_score, 4),
        "anomaly_explanation": anomaly_explanation,
        "contributing_indicators": indicators,
        "disclaimer": (
            "Academic simulation output only. Prediction probabilities reflect synthetic "
            "model behavior and are not physical safety guarantees."
        ),
    }
