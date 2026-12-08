from datetime import date, timedelta
from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand

from core.models import ComponentRecord, RiskPrediction, SubmarineProfile
from core.services import run_ai_assessment

User = get_user_model()


class Command(BaseCommand):
    help = "Seeds DEEPSHIELD database with realistic simulated academic data."

    def handle(self, *args, **options):
        admin_user, created = User.objects.get_or_create(
            username="admin",
            defaults={
                "email": "admin@deepshield.edu",
                "first_name": "DeepShield",
                "last_name": "Administrator",
                "role": "admin",
                "is_staff": True,
                "is_superuser": True,
            },
        )
        if created:
            admin_user.set_password("DeepShield@2026")
            admin_user.save()

        researcher, r_created = User.objects.get_or_create(
            username="researcher",
            defaults={
                "email": "researcher@deepshield.edu",
                "first_name": "Ocean",
                "last_name": "Researcher",
                "role": "researcher",
            },
        )
        if r_created:
            researcher.set_password("Research@2026")
            researcher.save()

        sub1, _ = SubmarineProfile.objects.get_or_create(
            code="DS-TWIN-01",
            defaults={
                "name": "Nautilus-V Research Twin",
                "class_type": "Academic Deep-Sea Simulation Vessel",
                "description": "Primary 3D Digital Twin vessel for structural risk & pressure simulation studies.",
                "is_simulated": True,
                "created_by": admin_user,
            },
        )

        sub2, _ = SubmarineProfile.objects.get_or_create(
            code="DS-TWIN-02",
            defaults={
                "name": "Benthic-II Autonomous Twin",
                "class_type": "Simulated Autonomous Underwater Vehicle",
                "description": "Secondary virtual vessel for comparative academic stress-test scenarios.",
                "is_simulated": True,
                "created_by": admin_user,
            },
        )

        components_spec = [
            ("CMP-BOW-01", sub1, "Forward Bow Pressure Dome", "Pressure Hull", "HY-100 Steel", "front_hull", 88.0, 0.12, 45, 180, 1.82, 0.14, 2.1, 0.25),
            ("CMP-MID-02", sub1, "Midship Cylinder Frame", "Pressure Hull", "HY-80 Steel", "mid_hull", 76.0, 0.28, 120, 260, 2.63, 0.26, 3.4, 0.42),
            ("CMP-STR-03", sub1, "Aft Stern Taper Section", "Bulkhead", "HY-80 Steel", "rear_hull", 82.5, 0.19, 90, 210, 2.12, 0.18, 2.5, 0.31),
            ("CMP-SAIL-04", sub1, "Conning Tower & Sail Fairing", "Conning Tower", "Titanium Alloy", "conning_tower", 91.0, 0.09, 30, 150, 1.52, 0.10, 1.9, 0.20),
            ("CMP-PROP-05", sub1, "Stern Propulsion Shaft & Blades", "Propulsion Shaft", "Nickel-Aluminum Bronze", "propeller", 64.0, 0.42, 240, 320, 3.23, 0.35, 6.2, 0.58),
            ("CMP-BLST-06", sub1, "Port/Starboard Ballast Array", "Ballast Tank", "HY-80 Steel", "ballast_tank", 71.0, 0.34, 195, 290, 2.93, 0.28, 3.8, 0.46),
            ("CMP-SEAL-07", sub1, "Primary Viewport & Hatch Seal", "Viewport Seal", "Composite Glass-Reinforced", "viewport_seal", 52.0, 0.56, 310, 390, 3.94, 0.79, 7.6, 0.78),
            ("CMP-SNR-08", sub1, "Bow Acoustic Sonar Dome", "Sonar Dome", "Composite Glass-Reinforced", "sonar_dome", 85.0, 0.16, 60, 190, 1.92, 0.15, 2.2, 0.26),
        ]

        if RiskPrediction.objects.count() == 0:
            for (
                code,
                sub,
                name,
                cat,
                mat,
                sec,
                cond,
                corr,
                days_ago,
                depth,
                pressure,
                moisture,
                vib,
                strain,
            ) in components_spec:
                comp, _ = ComponentRecord.objects.get_or_create(
                    component_code=code,
                    defaults={
                        "submarine": sub,
                        "name": name,
                        "category": cat,
                        "material_category": mat,
                        "section_key": sec,
                        "condition_score": cond,
                        "corrosion_indicator": corr,
                        "previous_inspection_date": date.today() - timedelta(days=days_ago),
                        "is_simulated": True,
                    },
                )
                run_ai_assessment(
                    component=comp,
                    env_params={
                        "simulated_depth_m": depth,
                        "simulated_pressure_mpa": pressure,
                        "thermal_delta_c": 4.2 if moisture < 0.5 else 13.4,
                        "vibration_index": vib,
                        "strain_ratio": strain,
                        "moisture_ingress_indicator": moisture,
                        "condition_score": cond,
                        "corrosion_index": corr,
                    },
                    user=admin_user,
                )

        self.stdout.write(self.style.SUCCESS("DeepShield database seeded successfully!"))
