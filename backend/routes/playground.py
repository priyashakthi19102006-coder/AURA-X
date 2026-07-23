from flask import Blueprint, jsonify, request
from services.playground_service import (
    evaluate_challenge,
    explain_code,
    generate_challenge,
    get_challenges,
    get_execution_history,
    get_leaderboard,
    optimize_code,
    run_code,
    save_ai_submission,
    save_solution,
    submit_challenge,
)

playground = Blueprint("playground", __name__)


def _body():
    return request.get_json(silent=True) or {}


@playground.route("/challenge", methods=["POST"])
def challenge():
    data = _body()
    try:
        return jsonify(generate_challenge(data.get("language"), data.get("difficulty")))
    except (ValueError, KeyError) as error:
        return jsonify({"error": str(error)}), 400
    except Exception:
        return jsonify({"error": "Unable to generate a challenge. Ensure the AI service is available."}), 503


@playground.route("/evaluate", methods=["POST"])
def evaluate():
    data = _body()
    try:
        user_id = data.get("user_id")
        evaluation = evaluate_challenge(data.get("challenge"), data.get("language"), data.get("code"), user_id)
        if user_id:
            evaluation["submission_id"] = save_ai_submission(
                user_id, data["challenge"], data["language"], data["code"], evaluation
            )
        return jsonify(evaluation)
    except (ValueError, KeyError) as error:
        return jsonify({"error": str(error)}), 400
    except Exception:
        return jsonify({"error": "Unable to evaluate this solution. Ensure the AI service is available."}), 503

@playground.route("/run", methods=["POST"])
def execute():
    data = _body()
    return jsonify(run_code(data.get("language"), data.get("code", "")))

@playground.route("/explain", methods=["POST"])
def explain():
    data = _body()
    try:
        return jsonify({"explanation": explain_code(data.get("language"), data.get("code", ""))})
    except ValueError as error:
        return jsonify({"error": str(error)}), 400

@playground.route("/optimize", methods=["POST"])
def optimize():
    data = _body()
    try:
        return jsonify(optimize_code(data.get("language"), data.get("code", "")))
    except ValueError as error:
        return jsonify({"error": str(error)}), 400

@playground.route("/challenges", methods=["GET"])
def challenges(): return jsonify({"challenges": get_challenges(request.args.get("difficulty"))})

@playground.route("/challenge/submit", methods=["POST"])
def challenge_submit():
    data = request.json; result = submit_challenge(data["challenge_id"], data["language"], data["code"])
    if data.get("user_id"):
        save_solution(data["user_id"], data["language"], data["code"], result["output"], data["challenge_id"], data.get("difficulty"), result["passed"])
    return jsonify(result)

@playground.route("/solutions", methods=["POST"])
def solutions():
    data = request.json; solution_id = save_solution(data["user_id"], data["language"], data["code"], data["output"], data.get("challenge_id"), data.get("difficulty"), data.get("passed", False))
    return jsonify({"success": True, "solution_id": solution_id})

@playground.route("/history/<int:user_id>", methods=["GET"])
def history(user_id): return jsonify({"history": get_execution_history(user_id)})

@playground.route("/leaderboard", methods=["GET"])
def leaderboard(): return jsonify({"leaderboard": get_leaderboard()})
