"""
Automatic PDF Report Generator for DEEPSHIELD using ReportLab.
Produces clean, branded academic assessment & maintenance intelligence PDFs.
"""

from io import BytesIO
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle


NAVY = colors.HexColor("#071B2C")
OCEAN = colors.HexColor("#123B56")
TEAL = colors.HexColor("#167D83")
AQUA = colors.HexColor("#54C6C2")
SLATE = colors.HexColor("#4B5E6B")
LIGHT_BG = colors.HexColor("#F0F6F7")
AMBER = colors.HexColor("#C88A1E")
CORAL = colors.HexColor("#C84B31")
GREEN = colors.HexColor("#1E8449")


def generate_assessment_pdf(report) -> BytesIO:
    buffer = BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        rightMargin=18 * mm,
        leftMargin=18 * mm,
        topMargin=16 * mm,
        bottomMargin=16 * mm,
    )

    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        "DS_Title",
        parent=styles["Heading1"],
        fontSize=20,
        textColor=NAVY,
        spaceAfter=4,
    )
    subtitle_style = ParagraphStyle(
        "DS_Subtitle",
        parent=styles["Normal"],
        fontSize=10,
        textColor=TEAL,
        spaceAfter=12,
    )
    section_style = ParagraphStyle(
        "DS_Section",
        parent=styles["Heading2"],
        fontSize=12,
        textColor=OCEAN,
        spaceBefore=10,
        spaceAfter=6,
    )
    body_style = ParagraphStyle(
        "DS_Body",
        parent=styles["Normal"],
        fontSize=9.5,
        leading=14,
        textColor=colors.HexColor("#1C2D38"),
    )
    disclaimer_style = ParagraphStyle(
        "DS_Disclaimer",
        parent=styles["Normal"],
        fontSize=8.5,
        leading=12,
        textColor=SLATE,
        backColor=LIGHT_BG,
        borderPadding=8,
    )

    prediction = report.prediction
    component = report.component
    submarine = report.submarine
    env = prediction.environmental_record

    story = []

    # Header
    story.append(Paragraph("DEEPSHIELD — STRUCTURAL ASSESSMENT REPORT", title_style))
    story.append(
        Paragraph(
            "AI-Based Submarine Pressure Risk Prediction &amp; Structural Failure Early Warning System (Academic Prototype)",
            subtitle_style,
        )
    )

    # Metadata table
    meta_data = [
        ["Report Code", report.report_code, "Assessment ID", prediction.assessment_code],
        ["Submarine Profile", f"{submarine.name} ({submarine.code})", "Generated At", report.created_at.strftime("%Y-%m-%d %H:%M UTC")],
        ["Component", f"{component.name} ({component.component_code})", "Material", component.material_category],
        ["Component Category", component.category, "Condition Score", f"{component.condition_score:.1f} / 100"],
    ]
    meta_table = Table(meta_data, colWidths=[34 * mm, 55 * mm, 32 * mm, 53 * mm])
    meta_table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (0, -1), LIGHT_BG),
                ("BACKGROUND", (2, 0), (2, -1), LIGHT_BG),
                ("TEXTCOLOR", (0, 0), (-1, -1), NAVY),
                ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
                ("FONTNAME", (2, 0), (2, -1), "Helvetica-Bold"),
                ("FONTSIZE", (0, 0), (-1, -1), 8.5),
                ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#CBD8E0")),
                ("PADDING", (0, 0), (-1, -1), 6),
            ]
        )
    )
    story.append(meta_table)
    story.append(Spacer(1, 8))

    # Simulation Details
    story.append(Paragraph("1. Simulated Environmental &amp; Sensor Parameters", section_style))
    if env:
        env_data = [
            ["Simulated Depth", f"{env.simulated_depth_m:.1f} m", "Simulated Pressure", f"{env.simulated_pressure_mpa:.3f} MPa"],
            ["Thermal Delta", f"{env.thermal_delta_c:.2f} °C", "Vibration Index", f"{env.vibration_index:.2f} / 10"],
            ["Strain Ratio", f"{env.strain_ratio:.3f}", "Moisture Ingress Indicator", f"{env.moisture_ingress_indicator:.3f}"],
        ]
    else:
        env_data = [["Simulation Snapshot", "N/A (Manual Component Assessment)", "Corrosion Indicator", f"{component.corrosion_indicator:.3f}"]]

    env_table = Table(env_data, colWidths=[38 * mm, 50 * mm, 42 * mm, 44 * mm])
    env_table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (0, -1), LIGHT_BG),
                ("BACKGROUND", (2, 0), (2, -1), LIGHT_BG),
                ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
                ("FONTNAME", (2, 0), (2, -1), "Helvetica-Bold"),
                ("FONTSIZE", (0, 0), (-1, -1), 8.5),
                ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#CBD8E0")),
                ("PADDING", (0, 0), (-1, -1), 6),
            ]
        )
    )
    story.append(env_table)
    story.append(Spacer(1, 8))

    # AI Prediction & Anomaly Detection
    story.append(Paragraph("2. AI Risk Classification &amp; Anomaly Detection", section_style))
    risk_color = GREEN if prediction.predicted_risk == "Low" else (AMBER if prediction.predicted_risk == "Medium" else CORAL)
    anom_text = "YES — Statistical Anomaly Flagged (Isolation Forest)" if prediction.anomaly_detected else "NO — Within Normal Statistical Distribution"

    ai_data = [
        ["Predicted Risk Category", prediction.predicted_risk, "Model Confidence (Synthetic)", f"{prediction.confidence * 100:.1f}%"],
        ["Anomaly Detection", anom_text, "Isolation Forest Score", f"{prediction.anomaly_score:.4f}"],
    ]
    ai_table = Table(ai_data, colWidths=[42 * mm, 56 * mm, 44 * mm, 32 * mm])
    ai_table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (0, -1), LIGHT_BG),
                ("BACKGROUND", (2, 0), (2, -1), LIGHT_BG),
                ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
                ("FONTNAME", (2, 0), (2, -1), "Helvetica-Bold"),
                ("TEXTCOLOR", (1, 0), (1, 0), risk_color),
                ("FONTNAME", (1, 0), (1, 0), "Helvetica-Bold"),
                ("FONTSIZE", (0, 0), (-1, -1), 8.5),
                ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#CBD8E0")),
                ("PADDING", (0, 0), (-1, -1), 6),
            ]
        )
    )
    story.append(ai_table)
    story.append(Spacer(1, 6))

    # Contributing indicators
    if prediction.contributing_indicators_json:
        story.append(Paragraph("Key Contributing Indicators:", ParagraphStyle("DS_B", parent=body_style, fontName="Helvetica-Bold")))
        for item in prediction.contributing_indicators_json:
            story.append(Paragraph(f"• <b>{item.get('name')}</b> ({item.get('value')}): {item.get('note')}", body_style))

    # Maintenance Recommendations
    story.append(Paragraph("3. Automatic Maintenance Intelligence Recommendations", section_style))
    maint_items = prediction.maintenance_actions.all()
    if maint_items:
        for m in maint_items:
            story.append(
                Paragraph(
                    f"• <b>[{m.priority}] {m.title}</b> ({m.status}): {m.recommendation_summary}",
                    body_style,
                )
            )
    else:
        story.append(Paragraph("• Continue routine scheduled inspection cadence and monitor simulated telemetry.", body_style))

    if report.summary_notes:
        story.append(Spacer(1, 6))
        story.append(Paragraph(f"<b>Analyst Notes:</b> {report.summary_notes}", body_style))

    story.append(Spacer(1, 14))
    story.append(
        Paragraph(
            "<b>ACADEMIC SIMULATION DISCLAIMER:</b> This report was generated by DEEPSHIELD, an MCA academic "
            "research prototype trained on synthetic data. Model confidence scores and anomaly flags demonstrate "
            "software intelligence workflows and do NOT constitute physical safety certification, structural "
            "engineering approval, or operational diving guidance.",
            disclaimer_style,
        )
    )

    doc.build(story)
    buffer.seek(0)
    return buffer
