from flask import Blueprint, jsonify, request

from services.career_universe_service import (
    award_xp,
    create_hackathon_project,
    get_aptitude_dashboard,
    get_aptitude_questions,
    get_career_summary,
    get_hackathon_matches,
    get_study_matches,
    get_xp_profile,
    list_hackathon_projects,
    save_hackathon_profile,
    save_study_profile,
    scan_project,
    send_study_connection,
    submit_aptitude_attempt,
)

career_universe = Blueprint("career_universe", __name__)


def _payload():
    return request.get_json(silent=True) or {}


def _user_id_from_request():
    data = _payload()
    return data.get("user_id") or request.args.get("user_id", type=int)


@career_universe.route("/career/summary", methods=["GET"])
def summary():
    user_id = _user_id_from_request()
    if not user_id:
        return jsonify({"success": False, "message": "User ID is required."}), 400
    return jsonify({"success": True, "summary": get_career_summary(user_id)})


@career_universe.route("/career/xp/<int:user_id>", methods=["GET"])
def xp_profile(user_id):
    return jsonify({"success": True, "profile": get_xp_profile(user_id)})


@career_universe.route("/career/xp/award", methods=["POST"])
def xp_award():
    data = _payload()
    if not data.get("user_id") or not data.get("activity_type"):
        return jsonify({"success": False, "message": "User ID and activity type are required."}), 400
    result = award_xp(
        data["user_id"],
        data["activity_type"],
        data.get("xp", 0),
        data.get("description", ""),
        data.get("metadata"),
    )
    return jsonify({"success": True, "xp": result})


@career_universe.route("/career/aptitude/questions", methods=["GET"])
def aptitude_questions():
    return jsonify(
        {
            "success": True,
            "questions": get_aptitude_questions(
                request.args.get("topic"),
                request.args.get("difficulty"),
                request.args.get("limit", default=5, type=int),
            ),
        }
    )


@career_universe.route("/career/aptitude/dashboard/<int:user_id>", methods=["GET"])
def aptitude_dashboard(user_id):
    return jsonify({"success": True, "dashboard": get_aptitude_dashboard(user_id)})


@career_universe.route("/career/aptitude/submit", methods=["POST"])
def aptitude_submit():
    data = _payload()
    required = ("user_id", "topic", "difficulty", "answers")
    if any(key not in data for key in required):
        return jsonify({"success": False, "message": "User ID, topic, difficulty, and answers are required."}), 400
    try:
        result = submit_aptitude_attempt(data["user_id"], data["topic"], data["difficulty"], data["answers"])
    except ValueError as error:
        return jsonify({"success": False, "message": str(error)}), 400
    return jsonify({"success": True, "result": result})


@career_universe.route("/career/hackathon/profile", methods=["POST"])
def hackathon_profile():
    data = _payload()
    if not data.get("user_id"):
        return jsonify({"success": False, "message": "User ID is required."}), 400
    return jsonify({"success": True, "xp": save_hackathon_profile(data["user_id"], data)})


@career_universe.route("/career/hackathon/matches/<int:user_id>", methods=["GET"])
def hackathon_matches(user_id):
    return jsonify({"success": True, "matches": get_hackathon_matches(user_id)})


@career_universe.route("/career/hackathon/projects", methods=["GET", "POST"])
def hackathon_projects():
    user_id = _user_id_from_request()
    if not user_id:
        return jsonify({"success": False, "message": "User ID is required."}), 400
    if request.method == "GET":
        return jsonify({"success": True, "projects": list_hackathon_projects(user_id)})
    try:
        result = create_hackathon_project(user_id, _payload())
    except ValueError as error:
        return jsonify({"success": False, "message": str(error)}), 400
    return jsonify({"success": True, **result})


@career_universe.route("/career/project-scanner/scan", methods=["POST"])
def project_scanner_scan():
    data = _payload()
    if not data.get("user_id") or not data.get("title"):
        return jsonify({"success": False, "message": "User ID and project title are required."}), 400
    return jsonify({"success": True, **scan_project(data["user_id"], data)})


@career_universe.route("/career/study/profile", methods=["POST"])
def study_profile():
    data = _payload()
    if not data.get("user_id"):
        return jsonify({"success": False, "message": "User ID is required."}), 400
    return jsonify({"success": True, "xp": save_study_profile(data["user_id"], data)})


@career_universe.route("/career/study/matches/<int:user_id>", methods=["GET"])
def study_matches(user_id):
    return jsonify({"success": True, "matches": get_study_matches(user_id)})


@career_universe.route("/career/study/connect", methods=["POST"])
def study_connect():
    data = _payload()
    if not data.get("user_id") or not data.get("receiver_id"):
        return jsonify({"success": False, "message": "User ID and receiver ID are required."}), 400
    try:
        return jsonify(send_study_connection(data["user_id"], data["receiver_id"]))
    except ValueError as error:
        return jsonify({"success": False, "message": str(error)}), 400
