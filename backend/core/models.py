import uuid
from django.contrib.auth.models import AbstractUser
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models


class User(AbstractUser):
    ROLE_CHOICES = [
        ("admin", "Administrator"),
        ("researcher", "Researcher"),
        ("engineer", "Maintenance Engineer"),
    ]
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default="researcher")
    organization = models.CharField(max_length=120, blank=True, default="DeepShield Academic Lab")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "users"


class SubmarineProfile(models.Model):
    name = models.CharField(max_length=120)
    code = models.CharField(max_length=40, unique=True)
    class_type = models.CharField(max_length=80, default="Research Digital Twin")
    description = models.TextField(blank=True)
    is_simulated = models.BooleanField(default=True)
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name="submarines")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "submarine_profiles"
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.code} - {self.name}"


class ComponentRecord(models.Model):
    RISK_CHOICES = [
        ("Low", "Low"),
        ("Medium", "Medium"),
        ("High", "High"),
    ]
    SECTION_CHOICES = [
        ("front_hull", "Front Hull / Bow"),
        ("mid_hull", "Mid Pressure Hull"),
        ("rear_hull", "Rear Hull / Stern"),
        ("conning_tower", "Sail / Conning Tower"),
        ("propeller", "Propulsion & Propeller"),
        ("ballast_tank", "Ballast Tank Array"),
        ("viewport_seal", "Viewport & Hatch Seals"),
        ("sonar_dome", "Bow Sonar Dome"),
    ]

    component_code = models.CharField(max_length=40, unique=True)
    submarine = models.ForeignKey(SubmarineProfile, on_delete=models.CASCADE, related_name="components")
    name = models.CharField(max_length=120)
    category = models.CharField(max_length=80)
    material_category = models.CharField(max_length=80)
    section_key = models.CharField(max_length=40, choices=SECTION_CHOICES, default="mid_hull")
    condition_score = models.FloatField(validators=[MinValueValidator(0.0), MaxValueValidator(100.0)], default=85.0)
    corrosion_indicator = models.FloatField(validators=[MinValueValidator(0.0), MaxValueValidator(1.0)], default=0.15)
    previous_inspection_date = models.DateField(null=True, blank=True)
    current_risk_category = models.CharField(max_length=12, choices=RISK_CHOICES, default="Low")
    latest_prediction_confidence = models.FloatField(default=0.0)
    is_simulated = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "component_records"
        ordering = ["component_code"]

    def __str__(self):
        return f"{self.component_code} ({self.name})"


class SimulationScenario(models.Model):
    STATUS_CHOICES = [
        ("ready", "Ready"),
        ("running", "Running"),
        ("paused", "Paused"),
        ("completed", "Completed"),
    ]
    name = models.CharField(max_length=120)
    description = models.TextField(blank=True)
    submarine = models.ForeignKey(SubmarineProfile, on_delete=models.CASCADE, related_name="scenarios")
    target_depth_m = models.FloatField(validators=[MinValueValidator(10.0), MaxValueValidator(650.0)], default=220.0)
    target_pressure_mpa = models.FloatField(validators=[MinValueValidator(0.1), MaxValueValidator(7.0)], default=2.22)
    corrosion_factor = models.FloatField(validators=[MinValueValidator(0.0), MaxValueValidator(1.0)], default=0.2)
    thermal_delta_c = models.FloatField(default=4.5)
    vibration_factor = models.FloatField(validators=[MinValueValidator(0.0), MaxValueValidator(10.0)], default=2.5)
    moisture_factor = models.FloatField(validators=[MinValueValidator(0.0), MaxValueValidator(1.0)], default=0.18)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="completed")
    results_summary = models.JSONField(default=dict, blank=True)
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "simulation_scenarios"
        ordering = ["-created_at"]


class EnvironmentalRecord(models.Model):
    submarine = models.ForeignKey(SubmarineProfile, on_delete=models.CASCADE, related_name="environmental_records")
    component = models.ForeignKey(ComponentRecord, on_delete=models.CASCADE, related_name="environmental_records")
    scenario = models.ForeignKey(SimulationScenario, on_delete=models.SET_NULL, null=True, blank=True, related_name="records")
    simulated_depth_m = models.FloatField()
    simulated_pressure_mpa = models.FloatField()
    thermal_delta_c = models.FloatField(default=4.0)
    vibration_index = models.FloatField(default=2.0)
    strain_ratio = models.FloatField(default=0.3)
    moisture_ingress_indicator = models.FloatField(default=0.15)
    recorded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "environmental_records"
        ordering = ["-recorded_at"]


class RiskPrediction(models.Model):
    assessment_code = models.CharField(max_length=40, unique=True, editable=False)
    submarine = models.ForeignKey(SubmarineProfile, on_delete=models.CASCADE, related_name="predictions")
    component = models.ForeignKey(ComponentRecord, on_delete=models.CASCADE, related_name="predictions")
    environmental_record = models.ForeignKey(EnvironmentalRecord, on_delete=models.SET_NULL, null=True, blank=True)
    predicted_risk = models.CharField(max_length=12, choices=ComponentRecord.RISK_CHOICES)
    confidence = models.FloatField(default=0.0)
    probabilities_json = models.JSONField(default=dict)
    model_comparison_json = models.JSONField(default=dict)
    contributing_indicators_json = models.JSONField(default=list)
    anomaly_detected = models.BooleanField(default=False)
    anomaly_score = models.FloatField(default=0.0)
    assessed_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "risk_predictions"
        ordering = ["-created_at"]

    def save(self, *args, **kwargs):
        if not self.assessment_code:
            self.assessment_code = f"ASM-{uuid.uuid4().hex[:8].upper()}"
        super().save(*args, **kwargs)


class AnomalyRecord(models.Model):
    SEVERITY_CHOICES = [
        ("Notice", "Notice"),
        ("Elevated", "Elevated"),
        ("Critical Pattern", "Critical Pattern"),
    ]
    prediction = models.ForeignKey(RiskPrediction, on_delete=models.CASCADE, related_name="anomalies")
    submarine = models.ForeignKey(SubmarineProfile, on_delete=models.CASCADE, related_name="anomalies")
    component = models.ForeignKey(ComponentRecord, on_delete=models.CASCADE, related_name="anomalies")
    anomaly_score = models.FloatField()
    severity = models.CharField(max_length=30, choices=SEVERITY_CHOICES, default="Elevated")
    indicator_source = models.CharField(max_length=100, default="Isolation Forest Multi-Sensor")
    explanation = models.TextField()
    is_resolved = models.BooleanField(default=False)
    detected_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "anomaly_records"
        ordering = ["-detected_at"]


class MaintenanceRecord(models.Model):
    PRIORITY_CHOICES = [
        ("Routine", "Routine"),
        ("Moderate", "Moderate"),
        ("High Priority", "High Priority"),
    ]
    STATUS_CHOICES = [
        ("Pending", "Pending"),
        ("Scheduled", "Scheduled"),
        ("Completed", "Completed"),
    ]
    component = models.ForeignKey(ComponentRecord, on_delete=models.CASCADE, related_name="maintenance_records")
    prediction = models.ForeignKey(RiskPrediction, on_delete=models.SET_NULL, null=True, blank=True, related_name="maintenance_actions")
    title = models.CharField(max_length=160)
    recommendation_summary = models.TextField()
    priority = models.CharField(max_length=20, choices=PRIORITY_CHOICES, default="Routine")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="Pending")
    scheduled_date = models.DateField(null=True, blank=True)
    completed_date = models.DateField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "maintenance_records"
        ordering = ["-created_at"]


class Notification(models.Model):
    PRIORITY_CHOICES = [
        ("Info", "Info"),
        ("Warning", "Warning"),
        ("High", "High"),
    ]
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True, related_name="notifications")
    submarine = models.ForeignKey(SubmarineProfile, on_delete=models.CASCADE, null=True, blank=True)
    component = models.ForeignKey(ComponentRecord, on_delete=models.CASCADE, null=True, blank=True)
    prediction = models.ForeignKey(RiskPrediction, on_delete=models.SET_NULL, null=True, blank=True)
    title = models.CharField(max_length=160)
    message = models.TextField()
    priority = models.CharField(max_length=20, choices=PRIORITY_CHOICES, default="Info")
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "notifications"
        ordering = ["-created_at"]


class AssessmentReport(models.Model):
    report_code = models.CharField(max_length=40, unique=True, editable=False)
    prediction = models.ForeignKey(RiskPrediction, on_delete=models.CASCADE, related_name="reports")
    submarine = models.ForeignKey(SubmarineProfile, on_delete=models.CASCADE, related_name="reports")
    component = models.ForeignKey(ComponentRecord, on_delete=models.CASCADE, related_name="reports")
    generated_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    summary_notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "assessment_reports"
        ordering = ["-created_at"]

    def save(self, *args, **kwargs):
        if not self.report_code:
            self.report_code = f"RPT-{uuid.uuid4().hex[:8].upper()}"
        super().save(*args, **kwargs)
