from flask import Blueprint, request, jsonify
from werkzeug.utils import secure_filename
import json
import os
import uuid
from services.resume_database_service import (
    save_resume,
    get_resume_history,
    get_resume_by_id,
    delete_resume,
)
from services.resume_service import extract_resume_text
from flask import send_file
from services.pdf_service import create_resume_report
from services.ai_service import (
    AIServiceError,
    analyze_resume,
    optimize_resume,
)

resume = Blueprint("resume", __name__)

UPLOAD_FOLDER = "uploads"

ALLOWED_EXTENSIONS = {
    "pdf",
    "docx"
}


def allowed_file(filename):

    return (
        "." in filename
        and filename.rsplit(".", 1)[1].lower()
        in ALLOWED_EXTENSIONS
    )


@resume.route("/resume/health", methods=["GET"])
def resume_health():

    return jsonify({
        "success": True,
        "message": "Resume Builder API Ready"
    })


@resume.route("/resume/upload", methods=["POST"])
def upload_resume():

    if "resume" not in request.files:
        return jsonify({
            "success": False,
            "message": "No file uploaded."
        }), 400

    file = request.files["resume"]

    if file.filename == "":
        return jsonify({
            "success": False,
            "message": "No file selected."
        }), 400

    if not allowed_file(file.filename):
        return jsonify({
            "success": False,
            "message": "Only PDF and DOCX files are allowed."
        }), 400

    os.makedirs(UPLOAD_FOLDER, exist_ok=True)

    extension = file.filename.rsplit(".", 1)[1].lower()

    filename = f"{uuid.uuid4()}.{extension}"

    file_path = os.path.join(
        UPLOAD_FOLDER,
        filename
    )

    file.save(file_path)

    resume_text = extract_resume_text(file_path)

    try:
        analysis = analyze_resume(resume_text)
    except AIServiceError as error:
        return jsonify({
            "success": False,
            "message": (
                "Resume analysis could not be completed. "
                "Please check the AI service configuration and try again."
            ),
            "details": str(error)
        }), 503
    except Exception as error:
        return jsonify({
            "success": False,
            "message": (
                "Resume analysis could not reach the AI service. "
                "Please make sure the local AI service is running and try again."
            ),
            "details": str(error)
        }), 503

    try:
        analysis_data = json.loads(analysis)
        ats_score = analysis_data.get("ats_score", 0)

    except Exception:

        print("Failed to parse analysis JSON")

        analysis_data = {
            "ats_score": 0,
            "strengths": [],
            "weaknesses": [],
            "missing_skills": [],
            "suggestions": []
        }

        ats_score = 0

    user_id = request.form.get("user_id")

    print("=" * 50)
    print("USER ID:", user_id)
    print("=" * 50)

    save_resume(
        user_id,
        resume_text,
        analysis,
        ats_score
    )

    print("=" * 50)
    print("Resume Text:")
    print(resume_text[:500])
    print("=" * 50)

    print("=" * 50)
    print("Analysis:")
    print(analysis)
    print("=" * 50)

    return jsonify({
        "success": True,
        "analysis": analysis,
        "resume_text": resume_text
    })

@resume.route("/resume/history/<int:user_id>", methods=["GET"])
def resume_history(user_id):

    history = get_resume_history(user_id)

    return jsonify({
        "success": True,
        "history": [
            {
                "id": item[0],
                "ats_score": item[1],
                "uploaded_at": item[2]
            }
            for item in history
        ]
    })


@resume.route("/resume/<int:resume_id>", methods=["GET"])
def get_resume(resume_id):

    resume_data = get_resume_by_id(resume_id)

    if not resume_data:

        return jsonify({
            "success": False,
            "message": "Resume not found."
        }), 404

    return jsonify({
        "success": True,
        "resume": {
            "id": resume_data[0],
            "ats_score": resume_data[1],
            "analysis": resume_data[2],
            "uploaded_at": resume_data[3]
        }
    })


@resume.route("/resume/<int:resume_id>", methods=["DELETE"])
def remove_resume(resume_id):

    delete_resume(resume_id)

    return jsonify({
        "success": True,
        "message": "Resume deleted successfully."
    })
@resume.route("/resume/report/<int:resume_id>", methods=["GET"])
def download_resume_report(resume_id):

    resume = get_resume_by_id(resume_id)

    if not resume:

        return jsonify({
            "success": False,
            "message": "Resume not found."
        }), 404

    resume_data = {
        "id": resume[0],
        "ats_score": resume[1],
        "analysis": resume[2],
        "uploaded_at": resume[3]
    }

    pdf_path = create_resume_report(resume_data)

    return send_file(
        pdf_path,
        as_attachment=True,
        download_name="Resume_Report.pdf"
    )    
@resume.route("/resume/optimize", methods=["POST"])
def optimize_uploaded_resume():

    data = request.get_json() or {}

    resume_text = data.get("resume_text")

    if not resume_text:

        return jsonify({
            "success": False,
            "message": "Resume text is required."
        }), 400

    try:
        result = optimize_resume(resume_text)
        optimized_analysis = json.loads(
            analyze_resume(result["optimized_resume"])
        )
    except AIServiceError as error:
        return jsonify({
            "success": False,
            "message": (
                "Resume optimization could not be completed. "
                "Please check the AI service configuration and try again."
            ),
            "details": str(error)
        }), 503
    except Exception as error:
        return jsonify({
            "success": False,
            "message": (
                "Resume optimization could not reach the AI service. "
                "Please make sure the local AI service is running and try again."
            ),
            "details": str(error)
        }), 503

    return jsonify({
        "success": True,
        "optimized_resume": result["optimized_resume"],
        "improvements": result["improvements"],
        "optimized_analysis": optimized_analysis,
        "keyword_analysis": result.get("keyword_analysis", []),
        "missing_keywords": result.get("missing_keywords", []),
        "formatting_issues": result.get("formatting_issues", []),
        "section_recommendations": result.get("section_recommendations", []),
        "bullet_suggestions": result.get("bullet_suggestions", []),
        "skills_recommendations": result.get("skills_recommendations", []),
    })
