from flask import Blueprint, request, jsonify

from services.quiz_service import (
    calculate_score,
    generate_quiz,
    get_quiz_history,
    save_quiz,
    save_quiz_attempt,
)

quiz = Blueprint("quiz", __name__)


@quiz.route("/generate", methods=["POST"])
def generate():

    data = request.json

    quiz_data = generate_quiz(

        data["topic"],
        data["difficulty"]

    )

    quiz_id = save_quiz(
        data.get("user_id"),
        data["topic"],
        data["difficulty"],
        quiz_data
    )

    quiz_data["quiz_id"] = quiz_id

    return jsonify(quiz_data)


@quiz.route("/submit", methods=["POST"])
def submit():
    data = request.json

    return jsonify(calculate_score(
        data["questions"],
        data["answers"]
    ))


@quiz.route("/save", methods=["POST"])
def save():
    data = request.json

    attempt_id = save_quiz_attempt(
        data["user_id"],
        data["quiz_id"],
        data["score"],
        data["total"]
    )

    return jsonify({
        "success": True,
        "attempt_id": attempt_id
    })


@quiz.route("/history/<int:user_id>", methods=["GET"])
def history(user_id):
    return jsonify({
        "history": get_quiz_history(user_id)
    })
