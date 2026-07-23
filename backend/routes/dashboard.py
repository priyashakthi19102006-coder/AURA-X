from flask import Blueprint, jsonify, request

from services.dashboard_service import get_dashboard_stats

dashboard = Blueprint("dashboard", __name__)


@dashboard.route("/dashboard/stats", methods=["GET"])
def dashboard_stats():

    user_id = request.args.get("user_id", type=int)

    if not user_id:
        return jsonify({
            "success": False,
            "message": "User ID is required."
        }), 400

    stats = get_dashboard_stats(user_id)

    return jsonify({
        "success": True,
        "stats": stats
    })