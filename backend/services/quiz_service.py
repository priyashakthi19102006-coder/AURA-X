import json
import ollama

from database.database import create_connection


def generate_quiz(topic, difficulty):

    prompt = f"""
Create 5 multiple choice questions.

Topic:
{topic}

Difficulty:
{difficulty}

Return ONLY JSON.

Example:

{{
"questions":[
{{
"question":"...",
"options":["A","B","C","D"],
"answer":"A"
}}
]
}}
"""

    response = ollama.chat(
        model="qwen2.5:3b",
        messages=[
            {
                "role": "user",
                "content": prompt
            }
        ]
    )

    return json.loads(
        response["message"]["content"]
    )


def calculate_score(questions, user_answers):
    score = 0

    for index, question in enumerate(questions):
        if index < len(user_answers) and user_answers[index] == question["answer"]:
            score += 1

    return {
        "score": score,
        "total": len(questions)
    }


def save_quiz(user_id, lesson, difficulty, quiz_data):
    connection = create_connection()
    cursor = connection.cursor()

    cursor.execute(
        """
        INSERT INTO quizzes(user_id, lesson, difficulty, quiz_json)
        VALUES(?,?,?,?)
        """,
        (user_id, lesson, difficulty, json.dumps(quiz_data))
    )

    connection.commit()
    quiz_id = cursor.lastrowid
    connection.close()

    return quiz_id


def save_quiz_attempt(user_id, quiz_id, score, total_questions):
    connection = create_connection()
    cursor = connection.cursor()

    cursor.execute(
        """
        INSERT INTO quiz_attempts(quiz_id, user_id, score, total_questions)
        VALUES(?,?,?,?)
        """,
        (quiz_id, user_id, score, total_questions)
    )

    connection.commit()
    attempt_id = cursor.lastrowid
    connection.close()

    return attempt_id


def get_quiz_history(user_id):
    connection = create_connection()
    cursor = connection.cursor()

    cursor.execute(
        """
        SELECT
            quizzes.id,
            quizzes.lesson,
            quizzes.difficulty,
            quiz_attempts.score,
            quiz_attempts.total_questions,
            quiz_attempts.attempted_at
        FROM quiz_attempts
        JOIN quizzes ON quizzes.id = quiz_attempts.quiz_id
        WHERE quiz_attempts.user_id = ?
        ORDER BY quiz_attempts.attempted_at DESC, quiz_attempts.id DESC
        """,
        (user_id,)
    )
    attempts = cursor.fetchall()
    connection.close()

    return [
        {
            "quiz_id": attempt[0],
            "lesson": attempt[1],
            "difficulty": attempt[2],
            "score": attempt[3],
            "total_questions": attempt[4],
            "attempted_at": attempt[5]
        }
        for attempt in attempts
    ]
