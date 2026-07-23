from flask import Blueprint, request, jsonify

from services.ai_service import generate_cover_letter

cover = Blueprint("cover", __name__)


@cover.route("/cover-letter", methods=["POST"])
def cover_letter():

    data = request.get_json()

    result = generate_cover_letter(
        data["resume_text"],
        data["job_description"],
        data["company_name"],
        data["job_role"]
    )

    return jsonify({
        "success": True,
        "cover_letter": result
    })