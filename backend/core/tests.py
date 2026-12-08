from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient

from core.models import ComponentRecord, SubmarineProfile

User = get_user_model()


class DeepShieldAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            username="testresearcher",
            email="test@deepshield.edu",
            password="TestPassword@2026",
            role="researcher",
        )
        self.sub = SubmarineProfile.objects.create(
            name="Test Twin",
            code="DS-TEST-01",
            created_by=self.user,
        )
        self.comp = ComponentRecord.objects.create(
            component_code="CMP-TEST-01",
            submarine=self.sub,
            name="Test Pressure Hull",
            category="Pressure Hull",
            material_category="HY-80 Steel",
            section_key="mid_hull",
            condition_score=78.0,
            corrosion_indicator=0.24,
        )

    def test_full_api_workflow(self):
        # 1. Login
        login_res = self.client.post(
            "/api/auth/login/",
            {"username": "testresearcher", "password": "TestPassword@2026"},
            format="json",
        )
        self.assertEqual(login_res.status_code, 200)
        token = login_res.data["access"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")

        # 2. Run AI Assessment (high stress + anomaly indicators)
        assess_res = self.client.post(
            "/api/assessments/run/",
            {
                "component_id": self.comp.id,
                "simulated_depth_m": 460,
                "condition_score": 45,
                "corrosion_index": 0.62,
                "thermal_delta_c": 14.2,
                "vibration_index": 8.1,
                "strain_ratio": 0.84,
                "moisture_ingress_indicator": 0.85,
            },
            format="json",
        )
        self.assertEqual(assess_res.status_code, 201)
        self.assertIn(assess_res.data["predicted_risk"], ["Low", "Medium", "High"])

        # 3. Verify Dashboard Overview reflects DB data
        dash_res = self.client.get("/api/dashboard/overview/")
        self.assertEqual(dash_res.status_code, 200)
        self.assertEqual(dash_res.data["stats"]["total_assessments"], 1)

        # 4. Verify Simulation Run
        sim_res = self.client.post(
            "/api/simulations/run/",
            {"submarine_id": self.sub.id, "name": "Test Sim", "target_depth_m": 250},
            format="json",
        )
        self.assertEqual(sim_res.status_code, 201)
        self.assertEqual(len(sim_res.data["predictions"]), 1)

        # 5. Verify PDF Report Generation
        reports_res = self.client.get("/api/reports/")
        self.assertEqual(reports_res.status_code, 200)
        report_id = reports_res.data[0]["id"]

        pdf_res = self.client.get(f"/api/reports/{report_id}/pdf/")
        self.assertEqual(pdf_res.status_code, 200)
        self.assertEqual(pdf_res["Content-Type"], "application/pdf")
        self.assertTrue(pdf_res.content.startswith(b"%PDF-"))
