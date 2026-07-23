from reportlab.platypus import SimpleDocTemplate, Paragraph
from reportlab.lib.styles import getSampleStyleSheet
import json
import os


def create_resume_report(resume):

    os.makedirs("reports", exist_ok=True)

    pdf_path = f"reports/resume_{resume['id']}.pdf"

    styles = getSampleStyleSheet()

    doc = SimpleDocTemplate(pdf_path)

    story = []

    story.append(Paragraph("<b>AURA X Resume Report</b>", styles["Heading1"]))
    story.append(Paragraph(f"<b>ATS Score:</b> {resume['ats_score']}/100", styles["Heading2"]))

    analysis = json.loads(resume["analysis"])

    story.append(Paragraph("<b>Strengths</b>", styles["Heading2"]))
    for item in analysis["strengths"]:
        story.append(Paragraph(f"• {item}", styles["BodyText"]))

    story.append(Paragraph("<b>Weaknesses</b>", styles["Heading2"]))
    for item in analysis["weaknesses"]:
        story.append(Paragraph(f"• {item}", styles["BodyText"]))

    story.append(Paragraph("<b>Missing Skills</b>", styles["Heading2"]))
    for item in analysis["missing_skills"]:
        story.append(Paragraph(f"• {item}", styles["BodyText"]))

    story.append(Paragraph("<b>Suggestions</b>", styles["Heading2"]))
    for item in analysis["suggestions"]:
        story.append(Paragraph(f"• {item}", styles["BodyText"]))

    doc.build(story)

    return pdf_path


def create_interview_report(interview):

    os.makedirs("reports", exist_ok=True)

    pdf_path = f"reports/interview_{interview[0]}.pdf"

    styles = getSampleStyleSheet()

    doc = SimpleDocTemplate(pdf_path)

    report = json.loads(interview[5])

    story = []

    story.append(Paragraph("<b>AURA X Interview Report</b>", styles["Heading1"]))
    story.append(Paragraph(f"<b>Company:</b> {interview[1]}", styles["Heading2"]))
    story.append(Paragraph(f"<b>Interview Type:</b> {interview[2]}", styles["Heading2"]))
    story.append(Paragraph(f"<b>Difficulty:</b> {interview[3]}", styles["Heading2"]))
    story.append(Paragraph(f"<b>Score:</b> {interview[4]}/10", styles["Heading2"]))

    story.append(Paragraph("<b>Communication</b>", styles["Heading2"]))
    story.append(Paragraph(str(report.get("communication", "N/A")), styles["BodyText"]))

    story.append(Paragraph("<b>Technical</b>", styles["Heading2"]))
    story.append(Paragraph(str(report.get("technical", "N/A")), styles["BodyText"]))

    story.append(Paragraph("<b>Confidence</b>", styles["Heading2"]))
    story.append(Paragraph(str(report.get("confidence", "N/A")), styles["BodyText"]))

    story.append(Paragraph("<b>Problem Solving</b>", styles["Heading2"]))
    story.append(Paragraph(str(report.get("problem_solving", "N/A")), styles["BodyText"]))

    story.append(Paragraph("<b>Strengths</b>", styles["Heading2"]))
    for item in report.get("strengths", []):
        story.append(Paragraph(f"• {item}", styles["BodyText"]))

    story.append(Paragraph("<b>Weaknesses</b>", styles["Heading2"]))
    for item in report.get("weaknesses", []):
        story.append(Paragraph(f"• {item}", styles["BodyText"]))

    story.append(Paragraph("<b>Recommendation</b>", styles["Heading2"]))
    story.append(Paragraph(report.get("recommendation", ""), styles["BodyText"]))

    doc.build(story)

    return pdf_path