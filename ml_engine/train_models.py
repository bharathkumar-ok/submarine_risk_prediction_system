"""
ML Model Training & Evaluation Pipeline for DEEPSHIELD.

Trains:
  1. Random Forest Classifier (Primary Risk Category Classifier)
  2. Logistic Regression (Baseline Classifier)
  3. XGBoost Classifier (Comparison Model)
  4. Isolation Forest (Unsupervised Statistical Anomaly Detector)

Uses strict train/test splitting before fitting imputers/scalers/encoders
to prevent data leakage.
"""

import json
from datetime import datetime, timezone
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import IsolationForest, RandomForestClassifier
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
)
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import LabelEncoder, OneHotEncoder, StandardScaler
from xgboost import XGBClassifier

from ml_engine.generate_dataset import generate_synthetic_dataset

CATEGORICAL_FEATURES = ["component_category", "material_category"]
NUMERIC_FEATURES = [
    "simulated_depth_m",
    "simulated_pressure_mpa",
    "condition_score",
    "corrosion_index",
    "thermal_delta_c",
    "vibration_index",
    "strain_ratio",
    "moisture_ingress_indicator",
    "days_since_inspection",
    "prior_anomaly_count",
]
ALL_FEATURES = CATEGORICAL_FEATURES + NUMERIC_FEATURES
RISK_LABELS = ["Low", "Medium", "High"]


def build_preprocessor() -> ColumnTransformer:
    numeric_transformer = Pipeline(
        steps=[
            ("imputer", SimpleImputer(strategy="median")),
            ("scaler", StandardScaler()),
        ]
    )
    categorical_transformer = Pipeline(
        steps=[
            ("imputer", SimpleImputer(strategy="most_frequent")),
            ("encoder", OneHotEncoder(handle_unknown="ignore")),
        ]
    )
    return ColumnTransformer(
        transformers=[
            ("num", numeric_transformer, NUMERIC_FEATURES),
            ("cat", categorical_transformer, CATEGORICAL_FEATURES),
        ]
    )


def evaluate_classifier(name: str, y_true, y_pred, labels=RISK_LABELS) -> dict:
    return {
        "model": name,
        "accuracy": round(float(accuracy_score(y_true, y_pred)), 4),
        "precision_weighted": round(float(precision_score(y_true, y_pred, average="weighted", zero_division=0)), 4),
        "recall_weighted": round(float(recall_score(y_true, y_pred, average="weighted", zero_division=0)), 4),
        "f1_weighted": round(float(f1_score(y_true, y_pred, average="weighted", zero_division=0)), 4),
        "confusion_matrix": confusion_matrix(y_true, y_pred, labels=labels).tolist(),
        "labels": labels,
        "report": classification_report(y_true, y_pred, labels=labels, output_dict=True, zero_division=0),
    }


def train_and_save_all() -> dict:
    root = Path(__file__).resolve().parent.parent
    dataset_path = root / "datasets" / "submarine_structural_dataset.csv"
    artifacts_dir = root / "ml_engine" / "artifacts"
    artifacts_dir.mkdir(parents=True, exist_ok=True)

    if not dataset_path.exists():
        dataset_path.parent.mkdir(parents=True, exist_ok=True)
        df = generate_synthetic_dataset()
        df.to_csv(dataset_path, index=False)
    else:
        df = pd.read_csv(dataset_path)

    X = df[ALL_FEATURES].copy()
    y = df["risk_category"].copy()
    y_anom = df["is_statistical_anomaly"].copy()

    # Split BEFORE any preprocessing to prevent data leakage
    X_train, X_test, y_train, y_test, anom_train, anom_test = train_test_split(
        X, y, y_anom, test_size=0.2, random_state=42, stratify=y
    )

    # 1. Random Forest Classifier
    rf_pipeline = Pipeline(
        steps=[
            ("preprocessor", build_preprocessor()),
            (
                "classifier",
                RandomForestClassifier(
                    n_estimators=180,
                    max_depth=14,
                    min_samples_split=4,
                    random_state=42,
                    class_weight="balanced",
                    n_jobs=-1,
                ),
            ),
        ]
    )
    rf_pipeline.fit(X_train, y_train)
    rf_pred = rf_pipeline.predict(X_test)
    rf_metrics = evaluate_classifier("Random Forest", y_test, rf_pred)

    # Extract feature importances aggregated by base feature name
    ohe = rf_pipeline.named_steps["preprocessor"].named_transformers_["cat"].named_steps["encoder"]
    cat_names = list(ohe.get_feature_names_out(CATEGORICAL_FEATURES))
    feature_names = NUMERIC_FEATURES + cat_names
    raw_importances = rf_pipeline.named_steps["classifier"].feature_importances_
    grouped_importances = {feat: 0.0 for feat in ALL_FEATURES}
    for fname, imp in zip(feature_names, raw_importances):
        if fname in NUMERIC_FEATURES:
            grouped_importances[fname] += float(imp)
        else:
            for cfeat in CATEGORICAL_FEATURES:
                if fname.startswith(f"{cfeat}_"):
                    grouped_importances[cfeat] += float(imp)
                    break

    sorted_importances = [
        {"feature": k, "importance": round(v, 4)}
        for k, v in sorted(grouped_importances.items(), key=lambda x: x[1], reverse=True)
    ]

    # 2. Logistic Regression (Baseline)
    lr_pipeline = Pipeline(
        steps=[
            ("preprocessor", build_preprocessor()),
            ("classifier", LogisticRegression(max_iter=1000, random_state=42, class_weight="balanced")),
        ]
    )
    lr_pipeline.fit(X_train, y_train)
    lr_pred = lr_pipeline.predict(X_test)
    lr_metrics = evaluate_classifier("Logistic Regression", y_test, lr_pred)

    # 3. XGBoost Classifier (Comparison)
    label_encoder = LabelEncoder()
    label_encoder.fit(RISK_LABELS)
    y_train_enc = label_encoder.transform(y_train)
    xgb_pipeline = Pipeline(
        steps=[
            ("preprocessor", build_preprocessor()),
            (
                "classifier",
                XGBClassifier(
                    n_estimators=150,
                    max_depth=6,
                    learning_rate=0.08,
                    random_state=42,
                    eval_metric="mlogloss",
                ),
            ),
        ]
    )
    xgb_pipeline.fit(X_train, y_train_enc)
    xgb_pred_enc = xgb_pipeline.predict(X_test)
    xgb_pred = label_encoder.inverse_transform(xgb_pred_enc)
    xgb_metrics = evaluate_classifier("XGBoost", y_test, xgb_pred)

    # 4. Isolation Forest (Unsupervised Anomaly Detection)
    iso_pipeline = Pipeline(
        steps=[
            ("preprocessor", build_preprocessor()),
            (
                "detector",
                IsolationForest(
                    n_estimators=150,
                    contamination=0.07,
                    random_state=42,
                    n_jobs=-1,
                ),
            ),
        ]
    )
    iso_pipeline.fit(X_train)
    iso_raw = iso_pipeline.predict(X_test)  # -1 for anomaly, 1 for normal
    iso_pred = np.where(iso_raw == -1, 1, 0)
    iso_metrics = {
        "model": "Isolation Forest",
        "accuracy": round(float(accuracy_score(anom_test, iso_pred)), 4),
        "precision_anomaly": round(float(precision_score(anom_test, iso_pred, zero_division=0)), 4),
        "recall_anomaly": round(float(recall_score(anom_test, iso_pred, zero_division=0)), 4),
        "f1_anomaly": round(float(f1_score(anom_test, iso_pred, zero_division=0)), 4),
        "contamination": 0.07,
    }

    # Save artifacts
    joblib.dump(rf_pipeline, artifacts_dir / "rf_pipeline.joblib")
    joblib.dump(lr_pipeline, artifacts_dir / "lr_pipeline.joblib")
    joblib.dump(xgb_pipeline, artifacts_dir / "xgb_pipeline.joblib")
    joblib.dump(label_encoder, artifacts_dir / "xgb_label_encoder.joblib")
    joblib.dump(iso_pipeline, artifacts_dir / "iso_pipeline.joblib")

    summary = {
        "trained_at": datetime.now(timezone.utc).isoformat(),
        "dataset_rows": int(len(df)),
        "train_rows": int(len(X_train)),
        "test_rows": int(len(X_test)),
        "disclaimer": (
            "Models are trained on synthetic academic data to demonstrate software "
            "functionality. They do not represent real-world submarine structural performance "
            "or physical safety guarantees."
        ),
        "classifiers": [rf_metrics, lr_metrics, xgb_metrics],
        "anomaly_detector": iso_metrics,
        "feature_importances": sorted_importances,
    }

    with open(artifacts_dir / "model_metrics.json", "w", encoding="utf-8") as f:
        json.dump(summary, f, indent=2)

    return summary


if __name__ == "__main__":
    result = train_and_save_all()
    print("Training complete!")
    for clf in result["classifiers"]:
        print(f"  {clf['model']}: accuracy={clf['accuracy']}, f1={clf['f1_weighted']}")
    print(f"  Isolation Forest: f1_anomaly={result['anomaly_detector']['f1_anomaly']}")
