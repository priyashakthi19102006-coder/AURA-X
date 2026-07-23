from flask import Blueprint, request, jsonify

from services.ai_service import match_resume_to_job

job = Blueprint("job", __name__)


@job.route("/job/match", methods=["GET", "POST"])
def job_match():

    if request.method == "GET":
        return jsonify({
            "success": True,
            "message": "Job Match API Working!"
        })

    data = request.get_json()

    resume_text = data.get("resume_text")
    job_description = data.get("job_description")

    if not resume_text or not job_description:

        return jsonify({
            "success": False,
            "message": "Resume and Job Description are required."
        }), 400

    result = match_resume_to_job(
        resume_text,
        job_description
    )

    return jsonify({
        "success": True,
        "result": result
    })