from django.urls import include, path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from .views import (
    AnomalyRecordViewSet,
    AssessmentReportViewSet,
    ComponentRecordViewSet,
    DashboardOverviewView,
    DownloadReportPDFView,
    MaintenanceRecordViewSet,
    ModelMetricsView,
    NotificationViewSet,
    ProfileView,
    RegisterView,
    RiskPredictionViewSet,
    RunAssessmentView,
    RunSimulationView,
    SimulationScenarioViewSet,
    SubmarineProfileViewSet,
)

router = DefaultRouter()
router.register("submarines", SubmarineProfileViewSet, basename="submarines")
router.register("components", ComponentRecordViewSet, basename="components")
router.register("scenarios", SimulationScenarioViewSet, basename="scenarios")
router.register("predictions", RiskPredictionViewSet, basename="predictions")
router.register("anomalies", AnomalyRecordViewSet, basename="anomalies")
router.register("maintenance", MaintenanceRecordViewSet, basename="maintenance")
router.register("notifications", NotificationViewSet, basename="notifications")
router.register("reports", AssessmentReportViewSet, basename="reports")

urlpatterns = [
    path("auth/register/", RegisterView.as_view(), name="auth-register"),
    path("auth/login/", TokenObtainPairView.as_view(), name="auth-login"),
    path("auth/refresh/", TokenRefreshView.as_view(), name="auth-refresh"),
    path("auth/profile/", ProfileView.as_view(), name="auth-profile"),
    path("dashboard/overview/", DashboardOverviewView.as_view(), name="dashboard-overview"),
    path("ml/metrics/", ModelMetricsView.as_view(), name="ml-metrics"),
    path("assessments/run/", RunAssessmentView.as_view(), name="run-assessment"),
    path("simulations/run/", RunSimulationView.as_view(), name="run-simulation"),
    path("reports/<int:pk>/pdf/", DownloadReportPDFView.as_view(), name="download-report-pdf"),
    path("", include(router.urls)),
]
