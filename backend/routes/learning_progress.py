from flask import Blueprint, jsonify, request

from services.learning_progress_service import (
    load_progress,
    mark_stage_complete,
    mark_topic_complete,
    save_progress,
)

learning_progress = Blueprint("learning_progress", __name__)


@learning_progress.route("/learning/progress/save", methods=["POST"])
def save_learning_progress():
    data = request.get_json()

    progress_id = save_progress(
        data["user_id"],
        data["roadmap_id"],
        data.get("stage_index", 0),
        data.get("topic_index", 0),
        data.get("completed_topics", []),
        data.get("completed_stages", []),
        data.get("progress", 0)
    )

    return jsonify({
        "success": True,
        "progress_id": progress_id
    })


@learning_progress.route("/learning/progress/<int:user_id>", methods=["GET"])
def get_learning_progress(user_id):
    roadmap_id = request.args.get("roadmap_id", type=int)

    return jsonify({
        "success": True,
        "progress": load_progress(user_id, roadmap_id)
    })


@learning_progress.route("/learning/progress/topic", methods=["POST"])
def complete_topic():
    data = request.get_json()

    progress = mark_topic_complete(
        data["user_id"],
        data["roadmap_id"],
        data["stage_index"],
        data["topic_index"],
        data["total_topics"]
    )

    return jsonify({
        "success": True,
        "progress": progress
    })


@learning_progress.route("/learning/progress/stage", methods=["POST"])
def complete_stage():
    data = request.get_json()

    progress = mark_stage_complete(
        data["user_id"],
        data["roadmap_id"],
        data["stage_index"]
    )

    return jsonify({
        "success": True,
        "progress": progress
    })
