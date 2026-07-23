import json

from flask import Blueprint, request, jsonify, send_file

from services.ai_service import (
    generate_interview_questions,
    evaluate_interview_answer,
    generate_interview_report,
)
from services.resume_database_service import get_latest_resume
from services.interview_database_service import (
    save_interview,
    get_interview_history,
    get_latest_interview
)
from services.pdf_service import create_interview_report

interview = Blueprint("interview", __name__)


@interview.route("/interview/questions", methods=["POST"])
def interview_questions():

    data = request.get_json()

    user_id = data.get("user_id")
    interview_type = data.get(
        "interview_type",
        "Resume Based"
    )

    company = data.get(
        "company",
        "General"
    )

    difficulty = data.get(
        "difficulty",
        "Easy"
    )

    question_count = data.get(
        "question_count",
        5
    )

    if not user_id:
        return jsonify({
            "success": False,
            "message": "User ID is required."
        }), 400

    resume_text = get_latest_resume(user_id)

    if not resume_text:
        return jsonify({
            "success": False,
            "message": "Please upload a resume first."
        }), 400

    questions = generate_interview_questions(
        resume_text,
        interview_type,
        company,
        difficulty,
        question_count
    )

    return jsonify({
        "success": True,
        "questions": questions
    })


@interview.route("/interview/evaluate", methods=["POST"])
def evaluate_answer():

    data = request.get_json()

    question = data.get("question")
    answer = data.get("answer")

    if not question or not answer:

        return jsonify({
            "success": False,
            "message": "Question and answer are required."
        }), 400

    evaluation = evaluate_interview_answer(
        question,
        answer
    )

    return jsonify({
        "success": True,
        "evaluation": evaluation
    })


@interview.route("/interview/save", methods=["POST"])
def save_completed_interview():

    data = request.get_json()

    save_interview(
        data["user_id"],
        data["company"],
        data["interview_type"],
        data["difficulty"],
        data["score"],
        json.dumps(data["report"])
    )

    return jsonify({
        "success": True,
        "message": "Interview saved successfully."
    })


@interview.route("/interview/report", methods=["POST"])
def interview_report():

    data = request.get_json()

    report = generate_interview_report(
        data.get("evaluations", []),
        data.get("average_score", 0),
        data.get("company", "General"),
        data.get("interview_type", "Resume Based"),
        data.get("difficulty", "Easy")
    )

    return jsonify({
        "success": True,
        "report": report
    })


@interview.route("/interview/history/<int:user_id>", methods=["GET"])
def interview_history(user_id):

    history = get_interview_history(user_id)

    return jsonify({

        "success": True,

        "history": [

            {
                "id": item[0],
                "company": item[1],
                "interview_type": item[2],
                "difficulty": item[3],
                "score": item[4],
                "created_at": item[5]

            }

            for item in history

        ]

    })


@interview.route("/interview/download/<int:user_id>", methods=["GET"])
def download_interview_report(user_id):

    interview = get_latest_interview(user_id)

    if not interview:

        return jsonify({
            "success": False,
            "message": "Interview not found."
        }), 404

    pdf_path = create_interview_report(interview)

    return send_file(
        pdf_path,
        as_attachment=True,
        download_name="Interview_Report.pdf"
    )
