from flask import Blueprint, request, jsonify
from services.learning_service import teach

learning = Blueprint("learning", __name__)

@learning.route("/teach", methods=["POST"])
def ai_teacher():

    data = request.json

    lesson = teach(
        data["topic"],
        data["level"]
    )

    return jsonify({
        "success": True,
        "lesson": lesson
    })