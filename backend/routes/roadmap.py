from flask import Blueprint, request, jsonify
from services.roadmap_service import generate_learning_roadmap

roadmap = Blueprint("roadmap", __name__)


@roadmap.route("/generate", methods=["POST"])
def generate():

    data = request.json

    roadmap_data = generate_learning_roadmap(

        data["goal"],
        data["level"],
        data["study_time"]

    )

    return jsonify({

        "success": True,

        "roadmap": roadmap_data

    })
