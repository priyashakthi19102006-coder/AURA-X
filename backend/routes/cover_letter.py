from flask import Blueprint, request, jsonify

from services.ai_service import AIServiceError, generate_cover_letter

cover = Blueprint("cover", __name__)


@cover.route("/cover-letter", methods=["POST"])
def cover_letter():

    data = request.get_json() or {}

    required_fields = [
        "resume_text",
        "job_description",
        "company_name",
        "job_role",
    ]

    missing_fields = [
        field for field in required_fields if not data.get(field)
    ]

    if missing_fields:
        return jsonify({
            "success": False,
            "message": "Resume, company, role and job description are required."
        }), 400

    try:
        result = generate_cover_letter(
            data["resume_text"],
            data["job_description"],
            data["company_name"],
            data["job_role"]
        )
    except AIServiceError as error:
        return jsonify({
            "success": False,
            "message": (
                "Cover letter generation could not be completed. "
                "Please check the AI service configuration and try again."
            ),
            "details": str(error)
        }), 503
    except Exception as error:
        return jsonify({
            "success": False,
            "message": (
                "Cover letter generation could not reach the AI service. "
                "Please make sure the local AI service is running and try again."
            ),
            "details": str(error)
        }), 503

    return jsonify({
        "success": True,
        "cover_letter": result
    })
