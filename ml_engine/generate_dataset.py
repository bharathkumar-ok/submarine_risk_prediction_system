"""
Synthetic Academic Dataset Generator for DEEPSHIELD.

DISCLAIMER:
This script generates synthetic educational data for demonstrating machine learning
workflows in structural risk classification and statistical anomaly detection.
It does NOT represent real submarine engineering specifications, hull thickness
thresholds, or certified safe operating depths.
"""

from pathlib import Path
import numpy as np
import pandas as pd

COMPONENT_CATEGORIES = [
    "Pressure Hull",
    "Ballast Tank",
    "Conning Tower",
    "Propulsion Shaft",
    "Viewport Seal",
    "Bulkhead",
    "Sonar Dome",
    "Hydroplane",
]

MATERIAL_CATEGORIES = [
    "HY-80 Steel",
    "HY-100 Steel",
    "Titanium Alloy",
    "Composite Glass-Reinforced",
    "Nickel-Aluminum Bronze",
]


def generate_synthetic_dataset(n_samples: int = 2400, seed: int = 42) -> pd.DataFrame:
    rng = np.random.default_rng(seed)

    component_cat = rng.choice(COMPONENT_CATEGORIES, size=n_samples)
    material_cat = rng.choice(MATERIAL_CATEGORIES, size=n_samples)

    simulated_depth_m = rng.uniform(40, 580, size=n_samples).round(2)
    # Approximate hydrostatic pressure in MPa (~0.0101 MPa per meter + minor salinity/sensor variance)
    simulated_pressure_mpa = (simulated_depth_m * 0.0101 + rng.normal(0, 0.08, size=n_samples)).clip(0.2, 6.5).round(3)

    condition_score = rng.beta(4.5, 2.0, size=n_samples) * 100
    condition_score = condition_score.clip(12, 99.5).round(2)

    corrosion_index = (1.0 - condition_score / 100.0) * 0.75 + rng.normal(0.05, 0.12, size=n_samples)
    corrosion_index = corrosion_index.clip(0.01, 0.98).round(3)

    thermal_delta_c = rng.normal(4.5, 3.2, size=n_samples).clip(-2.0, 18.0).round(2)
    vibration_index = (1.5 + (simulated_depth_m / 250.0) + corrosion_index * 3.0 + rng.normal(0, 0.9, size=n_samples)).clip(0.2, 10.0).round(2)
    strain_ratio = ((simulated_pressure_mpa / 6.0) * 0.55 + (1.0 - condition_score / 100.0) * 0.45 + rng.normal(0, 0.06, size=n_samples)).clip(0.05, 0.99).round(3)

    moisture_ingress_indicator = (
        0.08
        + corrosion_index * 0.35
        + (strain_ratio * 0.25)
        + rng.exponential(0.06, size=n_samples)
    ).clip(0.01, 0.99).round(3)

    days_since_inspection = rng.integers(5, 720, size=n_samples)
    prior_anomaly_count = rng.poisson(0.45, size=n_samples).clip(0, 5)

    # Plant ~7% statistical anomaly records with unusual multi-sensor combinations
    is_statistical_anomaly = np.zeros(n_samples, dtype=int)
    anomaly_idx = rng.choice(n_samples, size=int(n_samples * 0.07), replace=False)
    is_statistical_anomaly[anomaly_idx] = 1

    moisture_ingress_indicator[anomaly_idx] = rng.uniform(0.68, 0.98, size=len(anomaly_idx)).round(3)
    vibration_index[anomaly_idx] = rng.uniform(6.8, 9.9, size=len(anomaly_idx)).round(2)
    thermal_delta_c[anomaly_idx] = rng.uniform(11.5, 17.8, size=len(anomaly_idx)).round(2)
    strain_ratio[anomaly_idx] = np.maximum(strain_ratio[anomaly_idx], rng.uniform(0.72, 0.97, size=len(anomaly_idx))).round(3)

    # Compute synthetic risk score to assign educational risk categories
    risk_score = (
        (100.0 - condition_score) * 0.36
        + corrosion_index * 28.0
        + strain_ratio * 24.0
        + moisture_ingress_indicator * 20.0
        + (simulated_depth_m / 600.0) * 14.0
        + (days_since_inspection / 730.0) * 8.0
        + prior_anomaly_count * 3.5
        + rng.normal(0, 3.2, size=n_samples)
    )

    risk_category = np.where(
        risk_score >= 54.0,
        "High",
        np.where(risk_score >= 34.0, "Medium", "Low"),
    )

    df = pd.DataFrame(
        {
            "component_category": component_cat,
            "material_category": material_cat,
            "simulated_depth_m": simulated_depth_m,
            "simulated_pressure_mpa": simulated_pressure_mpa,
            "condition_score": condition_score,
            "corrosion_index": corrosion_index,
            "thermal_delta_c": thermal_delta_c,
            "vibration_index": vibration_index,
            "strain_ratio": strain_ratio,
            "moisture_ingress_indicator": moisture_ingress_indicator,
            "days_since_inspection": days_since_inspection,
            "prior_anomaly_count": prior_anomaly_count,
            "is_statistical_anomaly": is_statistical_anomaly,
            "risk_category": risk_category,
        }
    )

    # Introduce ~2.5% missing values in selected numeric columns to exercise cleaning pipeline
    for col in ["thermal_delta_c", "vibration_index", "corrosion_index"]:
        miss_idx = rng.choice(n_samples, size=int(n_samples * 0.025), replace=False)
        df.loc[miss_idx, col] = np.nan

    return df


if __name__ == "__main__":
    root = Path(__file__).resolve().parent.parent
    out_path = root / "datasets" / "submarine_structural_dataset.csv"
    out_path.parent.mkdir(parents=True, exist_ok=True)
    dataset = generate_synthetic_dataset()
    dataset.to_csv(out_path, index=False)
    print(f"Generated synthetic dataset at {out_path} with shape {dataset.shape}")
    print(dataset["risk_category"].value_counts())
