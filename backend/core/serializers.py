from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers

from .models import (
    AnomalyRecord,
    AssessmentReport,
    ComponentRecord,
    EnvironmentalRecord,
    MaintenanceRecord,
    Notification,
    RiskPrediction,
    SimulationScenario,
    SubmarineProfile,
)

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "username", "email", "first_name", "last_name", "role", "organization", "is_staff", "created_at"]
        read_only_fields = ["id", "is_staff", "created_at"]


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True, validators=[validate_password])
    password_confirm = serializers.CharField(write_only=True, required=True)

    class Meta:
        model = User
        fields = ["username", "email", "password", "password_confirm", "first_name", "last_name", "role", "organization"]

    def validate(self, attrs):
        if attrs["password"] != attrs["password_confirm"]:
            raise serializers.ValidationError({"password_confirm": "Passwords do not match."})
        return attrs

    def create(self, validated_data):
        validated_data.pop("password_confirm")
        password = validated_data.pop("password")
        # Prevent self-registration as admin
        if validated_data.get("role") == "admin":
            validated_data["role"] = "researcher"
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        return user


class SubmarineProfileSerializer(serializers.ModelSerializer):
    component_count = serializers.IntegerField(source="components.count", read_only=True)

    class Meta:
        model = SubmarineProfile
        fields = "__all__"


class ComponentRecordSerializer(serializers.ModelSerializer):
    submarine_name = serializers.CharField(source="submarine.name", read_only=True)
    submarine_code = serializers.CharField(source="submarine.code", read_only=True)
    maintenance_count = serializers.IntegerField(source="maintenance_records.count", read_only=True)

    class Meta:
        model = ComponentRecord
        fields = "__all__"


class EnvironmentalRecordSerializer(serializers.ModelSerializer):
    component_name = serializers.CharField(source="component.name", read_only=True)

    class Meta:
        model = EnvironmentalRecord
        fields = "__all__"


class SimulationScenarioSerializer(serializers.ModelSerializer):
    submarine_name = serializers.CharField(source="submarine.name", read_only=True)

    class Meta:
        model = SimulationScenario
        fields = "__all__"


class RiskPredictionSerializer(serializers.ModelSerializer):
    submarine_name = serializers.CharField(source="submarine.name", read_only=True)
    component_name = serializers.CharField(source="component.name", read_only=True)
    component_code = serializers.CharField(source="component.component_code", read_only=True)
    section_key = serializers.CharField(source="component.section_key", read_only=True)
    assessed_by_username = serializers.CharField(source="assessed_by.username", read_only=True)
    environmental_snapshot = EnvironmentalRecordSerializer(source="environmental_record", read_only=True)

    class Meta:
        model = RiskPrediction
        fields = "__all__"


class AnomalyRecordSerializer(serializers.ModelSerializer):
    submarine_name = serializers.CharField(source="submarine.name", read_only=True)
    component_name = serializers.CharField(source="component.name", read_only=True)
    component_code = serializers.CharField(source="component.component_code", read_only=True)
    assessment_code = serializers.CharField(source="prediction.assessment_code", read_only=True)

    class Meta:
        model = AnomalyRecord
        fields = "__all__"


class MaintenanceRecordSerializer(serializers.ModelSerializer):
    component_name = serializers.CharField(source="component.name", read_only=True)
    component_code = serializers.CharField(source="component.component_code", read_only=True)
    assessment_code = serializers.CharField(source="prediction.assessment_code", read_only=True)

    class Meta:
        model = MaintenanceRecord
        fields = "__all__"


class NotificationSerializer(serializers.ModelSerializer):
    component_name = serializers.CharField(source="component.name", read_only=True)
    submarine_name = serializers.CharField(source="submarine.name", read_only=True)

    class Meta:
        model = Notification
        fields = "__all__"


class AssessmentReportSerializer(serializers.ModelSerializer):
    assessment_code = serializers.CharField(source="prediction.assessment_code", read_only=True)
    predicted_risk = serializers.CharField(source="prediction.predicted_risk", read_only=True)
    confidence = serializers.FloatField(source="prediction.confidence", read_only=True)
    anomaly_detected = serializers.BooleanField(source="prediction.anomaly_detected", read_only=True)
    submarine_name = serializers.CharField(source="submarine.name", read_only=True)
    component_name = serializers.CharField(source="component.name", read_only=True)
    generated_by_username = serializers.CharField(source="generated_by.username", read_only=True)

    class Meta:
        model = AssessmentReport
        fields = "__all__"
