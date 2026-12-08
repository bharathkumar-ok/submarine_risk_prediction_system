from django.contrib.auth import get_user_model
from django.db.models import Avg
from django.http import HttpResponse
from rest_framework import generics, permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView

from ml_engine.predictor import get_model_metrics
from .models import (
    AnomalyRecord,
    AssessmentReport,
    ComponentRecord,
    MaintenanceRecord,
    Notification,
    RiskPrediction,
    SimulationScenario,
    SubmarineProfile,
)
from .pdf_service import generate_assessment_pdf
from .serializers import (
    AnomalyRecordSerializer,
    AssessmentReportSerializer,
    ComponentRecordSerializer,
    MaintenanceRecordSerializer,
    NotificationSerializer,
    RegisterSerializer,
    RiskPredictionSerializer,
    SimulationScenarioSerializer,
    SubmarineProfileSerializer,
    UserSerializer,
)
from .services import run_ai_assessment

User = get_user_model()


class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = [permissions.AllowAny]
    serializer_class = RegisterSerializer


class ProfileView(APIView):
    def get(self, request):
        return Response(UserSerializer(request.user).data)

    def patch(self, request):
        serializer = UserSerializer(request.user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class DashboardOverviewView(APIView):
    def get(self, request):
        total_submarines = SubmarineProfile.objects.count()
        total_components = ComponentRecord.objects.count()
        total_assessments = RiskPrediction.objects.count()
        low_risk = RiskPrediction.objects.filter(predicted_risk="Low").count()
        medium_risk = RiskPrediction.objects.filter(predicted_risk="Medium").count()
        high_risk = RiskPrediction.objects.filter(predicted_risk="High").count()
        detected_anomalies = AnomalyRecord.objects.filter(is_resolved=False).count()
        pending_maintenance = MaintenanceRecord.objects.filter(status__in=["Pending", "Scheduled"]).count()

        components = ComponentRecord.objects.all().order_by("component_code")[:12]
        component_chart = [
            {
                "code": c.component_code,
                "name": c.name,
                "condition_score": round(c.condition_score, 1),
                "corrosion": round(c.corrosion_indicator * 100, 1),
                "risk": c.current_risk_category,
            }
            for c in components
        ]

        recent_preds = RiskPrediction.objects.select_related("component").order_by("-created_at")[:15]
        trend_data = [
            {
                "code": p.assessment_code,
                "component": p.component.component_code,
                "confidence": round(p.confidence * 100, 1),
                "risk": p.predicted_risk,
                "risk_numeric": 3 if p.predicted_risk == "High" else (2 if p.predicted_risk == "Medium" else 1),
                "anomaly": p.anomaly_detected,
                "timestamp": p.created_at.strftime("%m-%d %H:%M"),
            }
            for p in reversed(list(recent_preds))
        ]

        recent_anomalies = AnomalyRecordSerializer(AnomalyRecord.objects.all()[:5], many=True).data
        recent_maintenance = MaintenanceRecordSerializer(MaintenanceRecord.objects.all()[:5], many=True).data
        recent_notifications = NotificationSerializer(Notification.objects.all()[:6], many=True).data

        return Response(
            {
                "stats": {
                    "total_submarines": total_submarines,
                    "total_components": total_components,
                    "total_assessments": total_assessments,
                    "low_risk_assessments": low_risk,
                    "medium_risk_assessments": medium_risk,
                    "high_risk_assessments": high_risk,
                    "detected_anomalies": detected_anomalies,
                    "pending_maintenance": pending_maintenance,
                    "avg_condition_score": round(
                        ComponentRecord.objects.aggregate(avg=Avg("condition_score"))["avg"] or 0.0, 1
                    ),
                },
                "risk_distribution": [
                    {"name": "Low Risk", "value": low_risk, "color": "#54C6C2"},
                    {"name": "Medium Risk", "value": medium_risk, "color": "#E7B65C"},
                    {"name": "High Risk", "value": high_risk, "color": "#E58B79"},
                ],
                "component_conditions": component_chart,
                "assessment_trends": trend_data,
                "recent_anomalies": recent_anomalies,
                "recent_maintenance": recent_maintenance,
                "recent_notifications": recent_notifications,
                "simulation_notice": "All displayed metrics are derived from simulated academic records stored in the database.",
            }
        )


class ModelMetricsView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        return Response(get_model_metrics())


class RunAssessmentView(APIView):
    def post(self, request):
        component_id = request.data.get("component_id")
        if not component_id:
            return Response({"detail": "component_id is required."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            component = ComponentRecord.objects.get(pk=component_id)
        except ComponentRecord.DoesNotExist:
            return Response({"detail": "Component not found."}, status=status.HTTP_404_NOT_FOUND)

        prediction = run_ai_assessment(component=component, env_params=request.data, user=request.user)
        return Response(RiskPredictionSerializer(prediction).data, status=status.HTTP_201_CREATED)


class RunSimulationView(APIView):
    def post(self, request):
        submarine_id = request.data.get("submarine_id")
        if submarine_id:
            submarine = SubmarineProfile.objects.filter(pk=submarine_id).first()
        else:
            submarine = SubmarineProfile.objects.first()

        if not submarine:
            return Response({"detail": "No submarine profile available."}, status=status.HTTP_404_NOT_FOUND)

        name = request.data.get("name", "Custom Depth-Pressure Simulation")
        depth = float(request.data.get("target_depth_m", 250.0))
        pressure = float(request.data.get("target_pressure_mpa", round(depth * 0.0101, 3)))
        corrosion_factor = float(request.data.get("corrosion_factor", 0.25))
        thermal_delta = float(request.data.get("thermal_delta_c", 5.2))
        vibration_factor = float(request.data.get("vibration_factor", 3.2))
        moisture_factor = float(request.data.get("moisture_factor", 0.22))

        scenario = SimulationScenario.objects.create(
            name=name,
            description=request.data.get("description", "Synthetic educational stress scenario"),
            submarine=submarine,
            target_depth_m=depth,
            target_pressure_mpa=pressure,
            corrosion_factor=corrosion_factor,
            thermal_delta_c=thermal_delta,
            vibration_factor=vibration_factor,
            moisture_factor=moisture_factor,
            status="completed",
            created_by=request.user,
        )

        component_ids = request.data.get("component_ids")
        if component_ids:
            components = ComponentRecord.objects.filter(submarine=submarine, id__in=component_ids)
        else:
            components = ComponentRecord.objects.filter(submarine=submarine)

        predictions = []
        for comp in components:
            strain = min(0.98, round((pressure / 6.0) * 0.52 + (1.0 - comp.condition_score / 100.0) * 0.45, 3))
            env_params = {
                "simulated_depth_m": depth,
                "simulated_pressure_mpa": pressure,
                "thermal_delta_c": thermal_delta,
                "vibration_index": vibration_factor,
                "strain_ratio": strain,
                "moisture_ingress_indicator": moisture_factor,
                "corrosion_index": min(0.98, round(max(comp.corrosion_indicator, corrosion_factor), 3)),
            }
            pred = run_ai_assessment(component=comp, env_params=env_params, user=request.user, scenario=scenario)
            predictions.append(pred)

        risk_counts = {"Low": 0, "Medium": 0, "High": 0}
        anomalies = 0
        for p in predictions:
            risk_counts[p.predicted_risk] = risk_counts.get(p.predicted_risk, 0) + 1
            if p.anomaly_detected:
                anomalies += 1

        scenario.results_summary = {
            "components_evaluated": len(predictions),
            "risk_counts": risk_counts,
            "anomalies_flagged": anomalies,
        }
        scenario.save()

        return Response(
            {
                "scenario": SimulationScenarioSerializer(scenario).data,
                "predictions": RiskPredictionSerializer(predictions, many=True).data,
            },
            status=status.HTTP_201_CREATED,
        )


class SubmarineProfileViewSet(viewsets.ModelViewSet):
    queryset = SubmarineProfile.objects.all()
    serializer_class = SubmarineProfileSerializer


class ComponentRecordViewSet(viewsets.ModelViewSet):
    queryset = ComponentRecord.objects.select_related("submarine").all()
    serializer_class = ComponentRecordSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        risk = self.request.query_params.get("risk")
        category = self.request.query_params.get("category")
        search = self.request.query_params.get("search")
        if risk:
            qs = qs.filter(current_risk_category=risk)
        if category:
            qs = qs.filter(category=category)
        if search:
            qs = qs.filter(name__icontains=search) | qs.filter(component_code__icontains=search)
        return qs


class SimulationScenarioViewSet(viewsets.ModelViewSet):
    queryset = SimulationScenario.objects.select_related("submarine").all()
    serializer_class = SimulationScenarioSerializer


class RiskPredictionViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = RiskPrediction.objects.select_related("submarine", "component", "environmental_record", "assessed_by").all()
    serializer_class = RiskPredictionSerializer


class AnomalyRecordViewSet(viewsets.ModelViewSet):
    queryset = AnomalyRecord.objects.select_related("submarine", "component", "prediction").all()
    serializer_class = AnomalyRecordSerializer

    @action(detail=True, methods=["post"])
    def resolve(self, request, pk=None):
        anomaly = self.get_object()
        anomaly.is_resolved = True
        anomaly.save()
        return Response(self.get_serializer(anomaly).data)


class MaintenanceRecordViewSet(viewsets.ModelViewSet):
    queryset = MaintenanceRecord.objects.select_related("component", "prediction").all()
    serializer_class = MaintenanceRecordSerializer


class NotificationViewSet(viewsets.ModelViewSet):
    queryset = Notification.objects.select_related("component", "submarine").all()
    serializer_class = NotificationSerializer

    @action(detail=True, methods=["post"])
    def mark_read(self, request, pk=None):
        notif = self.get_object()
        notif.is_read = True
        notif.save()
        return Response(self.get_serializer(notif).data)

    @action(detail=False, methods=["post"])
    def mark_all_read(self, request):
        Notification.objects.filter(is_read=False).update(is_read=True)
        return Response({"status": "all_marked_read"})


class AssessmentReportViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = AssessmentReport.objects.select_related("prediction", "submarine", "component", "generated_by").all()
    serializer_class = AssessmentReportSerializer


class DownloadReportPDFView(APIView):
    def get(self, request, pk):
        try:
            report = AssessmentReport.objects.select_related(
                "prediction", "prediction__environmental_record", "submarine", "component"
            ).get(pk=pk)
        except AssessmentReport.DoesNotExist:
            return Response({"detail": "Report not found."}, status=status.HTTP_404_NOT_FOUND)

        pdf_buffer = generate_assessment_pdf(report)
        response = HttpResponse(pdf_buffer.getvalue(), content_type="application/pdf")
        response["Content-Disposition"] = f'attachment; filename="DeepShield_{report.report_code}.pdf"'
        return response
