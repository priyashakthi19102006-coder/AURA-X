from flask import Blueprint, request, jsonify
from werkzeug.utils import secure_filename
import os
import uuid

from services.resume_service import extract_resume_text
from services.ai_service import analyze_resume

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

    print("=" * 50)
    print("Resume Text:")
    print(resume_text[:500])
    print("=" * 50)

    analysis = analyze_resume(resume_text)

    print("=" * 50)
    print("Analysis:")
    print(analysis)
    print("=" * 50)

    return jsonify({
        "success": True,
        "analysis": analysis
    })