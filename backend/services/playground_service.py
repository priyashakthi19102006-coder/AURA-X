import json
import os
import shutil
import subprocess
import tempfile

import ollama

from database.database import create_connection


AI_MODEL = "qwen2.5:3b"
SUPPORTED_LANGUAGES = {"python", "javascript", "java", "c", "cpp"}
SUPPORTED_DIFFICULTIES = {"easy", "medium", "hard"}
LANGUAGE_CONFIG = {
    "python": {"file": "main.py", "command": lambda path: ["python", path]},
    "javascript": {"file": "main.js", "command": lambda path: ["node", path]},
    "java": {"file": "Main.java", "command": lambda path: ["java", "-cp", path, "Main"]},
    "c": {"file": "main.c", "compiler": "gcc", "command": lambda path: [os.path.join(path, "main.exe")]},
    "cpp": {"file": "main.cpp", "compiler": "g++", "command": lambda path: [os.path.join(path, "main.exe")]},
}


def _json_response(prompt):
    response = ollama.chat(
        model=AI_MODEL,
        messages=[{"role": "user", "content": prompt}],
    )["message"]["content"].strip()
    if response.startswith("```"):
        response = response.split("\n", 1)[1].rsplit("```", 1)[0].strip()
    return json.loads(response)


def _require_choice(value, allowed, field):
    normalized = str(value or "").strip().lower()
    if normalized not in allowed:
        raise ValueError(f"Unsupported {field}. Choose one of: {', '.join(sorted(allowed))}.")
    return normalized


def generate_challenge(language, difficulty):
    language = _require_choice(language, SUPPORTED_LANGUAGES, "language")
    difficulty = _require_choice(difficulty, SUPPORTED_DIFFICULTIES, "difficulty")
    prompt = f'''You are an expert programming interviewer.

Generate ONE {difficulty} coding problem for {language}.
The starter_code must be executable {language} and include the expected solve entry point where applicable.
Return ONLY valid JSON, with no markdown.

{{
  "title":"",
  "difficulty":"{difficulty}",
  "description":"",
  "input_format":"",
  "output_format":"",
  "constraints":"",
  "sample_input":"",
  "sample_output":"",
  "starter_code":"",
  "time_limit":1800,
  "expected_skills":[]
}}'''
    challenge = _json_response(prompt)
    required = {"title", "description", "starter_code"}
    if not isinstance(challenge, dict) or not required.issubset(challenge):
        raise ValueError("The AI returned an incomplete challenge. Please generate another one.")
    challenge["difficulty"] = str(challenge.get("difficulty") or difficulty).lower()
    challenge["expected_skills"] = challenge.get("expected_skills") or []
    return challenge


def _learning_recommendation(challenge, score, user_id=None):
    skills = [str(skill) for skill in challenge.get("expected_skills", []) if skill]
    primary_skill = skills[0] if skills else "core programming"
    prior_low_scores = 0
    if user_id and score < 60:
        connection = create_connection()
        cursor = connection.cursor()
        cursor.execute(
            "SELECT challenge_json, score FROM playground_solutions WHERE user_id = ? AND score < 60",
            (user_id,),
        )
        prior_low_scores = sum(
            primary_skill.lower() in (challenge_json or "").lower()
            for challenge_json, _ in cursor.fetchall()
        )
        connection.close()
    if score < 60 and prior_low_scores >= 2:
        return {
            "message": f"You have scored below 60% on {primary_skill} three times.",
            "recommended_lesson": f"{primary_skill.title()} Fundamentals",
            "recommended_practice": f"5 Easy {primary_skill.title()} Challenges",
            "recommended_quiz": f"{primary_skill.title()} Assessment",
        }
    return None


def evaluate_challenge(challenge, language, code, user_id=None):
    language = _require_choice(language, SUPPORTED_LANGUAGES, "language")
    if not isinstance(challenge, dict) or not challenge.get("title"):
        raise ValueError("A valid challenge is required.")
    if not isinstance(code, str) or not code.strip() or len(code) > 20000:
        raise ValueError("Code must contain between 1 and 20,000 characters.")
    prompt = f'''You are an expert competitive programming judge.

You generated this challenge:
{json.dumps(challenge, ensure_ascii=False)}

Now evaluate this submitted {language} code:
{code}

Evaluate using these criteria:
1. Correctness (40)
2. Logic (20)
3. Code Quality (15)
4. Time Complexity (10)
5. Space Complexity (5)
6. Readability (5)
7. Edge Cases (5)

Return ONLY valid JSON, with no markdown.
{{
  "passed":true,
  "score":92,
  "correctness":38,
  "logic":18,
  "code_quality":14,
  "time_complexity":"O(n)",
  "space_complexity":"O(1)",
  "execution_feedback":"",
  "strengths":[""],
  "weaknesses":[""],
  "suggestions":[""],
  "next_challenge":"Binary Search"
}}'''
    evaluation = _json_response(prompt)
    if not isinstance(evaluation, dict):
        raise ValueError("The AI returned an invalid evaluation. Please submit again.")
    for field, maximum in (("correctness", 40), ("logic", 20), ("code_quality", 15)):
        evaluation[field] = max(0, min(maximum, int(evaluation.get(field, 0))))
    evaluation["score"] = max(0, min(100, int(evaluation.get("score", 0))))
    evaluation["passed"] = bool(evaluation.get("passed", evaluation["score"] >= 60))
    for field in ("strengths", "weaknesses", "suggestions"):
        evaluation[field] = evaluation.get(field) or []
    evaluation["recommendation"] = _learning_recommendation(challenge, evaluation["score"], user_id)
    return evaluation


def save_ai_submission(user_id, challenge, language, code, evaluation):
    connection = create_connection()
    cursor = connection.cursor()
    cursor.execute(
        '''INSERT INTO playground_solutions
        (user_id, language, code, challenge_id, difficulty, passed, challenge_json, submitted_code, score, feedback_json, submitted_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)''',
        (user_id, language, code, challenge.get("title"), challenge.get("difficulty"), int(evaluation["passed"]),
         json.dumps(challenge), code, evaluation["score"], json.dumps(evaluation)),
    )
    connection.commit()
    solution_id = cursor.lastrowid
    connection.close()
    return solution_id


def explain_code(language, code):
    _require_choice(language, SUPPORTED_LANGUAGES, "language")
    return ollama.chat(model=AI_MODEL, messages=[{"role": "user", "content": f"Explain every line of this {language} code. Teach as if the learner is a beginner. Return markdown only.\n\n{code}"}])["message"]["content"]


def optimize_code(language, code):
    _require_choice(language, SUPPORTED_LANGUAGES, "language")
    return _json_response(f'''Optimize this {language} solution.
Requirements:
1. Faster algorithm where possible
2. Cleaner code
3. Better variable names
4. Explain why the optimization helps
Return ONLY valid JSON: {{"optimized_code":"", "improvements":[]}}

Code:
{code}''')


def run_code(language, code):
    config = LANGUAGE_CONFIG.get(language)
    if not config:
        return {"success": False, "output": "Unsupported language."}
    if len(code) > 20000:
        return {"success": False, "output": "Code exceeds the 20,000-character limit."}
    if config.get("compiler") and not shutil.which(config["compiler"]):
        return {"success": False, "output": f"{language.upper()} compiler is not available on this server."}
    with tempfile.TemporaryDirectory() as directory:
        source_path = os.path.join(directory, config["file"])
        with open(source_path, "w", encoding="utf-8") as source_file:
            source_file.write(code)
        try:
            if language == "java":
                compilation = subprocess.run(["javac", source_path], capture_output=True, text=True, timeout=5)
                if compilation.returncode:
                    return {"success": False, "output": compilation.stderr}
            elif config.get("compiler"):
                compilation = subprocess.run([config["compiler"], source_path, "-o", os.path.join(directory, "main.exe")], capture_output=True, text=True, timeout=5)
                if compilation.returncode:
                    return {"success": False, "output": compilation.stderr}
            run_path = directory if language in ("java", "c", "cpp") else source_path
            result = subprocess.run(config["command"](run_path), capture_output=True, text=True, timeout=5)
            return {"success": result.returncode == 0, "output": result.stdout or result.stderr or "Program finished with no output."}
        except subprocess.TimeoutExpired:
            return {"success": False, "output": "Execution timed out after 5 seconds."}
        except Exception as error:
            return {"success": False, "output": str(error)}


CHALLENGES = [{"id": "hello-world", "title": "Hello World", "difficulty": "Easy", "description": "Print Hello World exactly.", "starter_code": {"python": "print('Hello World')", "javascript": "console.log('Hello World');", "java": "public class Main { public static void main(String[] args) { System.out.println(\"Hello World\"); } }", "c": "#include <stdio.h>\nint main() { printf(\"Hello World\\n\"); return 0; }", "cpp": "#include <iostream>\nint main() { std::cout << \"Hello World\"; }"}, "expected_output": "Hello World"}]


def get_challenges(difficulty=None):
    return [{key: value for key, value in challenge.items() if key != "expected_output"} for challenge in CHALLENGES if not difficulty or challenge["difficulty"].lower() == difficulty.lower()]


def submit_challenge(challenge_id, language, code):
    challenge = next((item for item in CHALLENGES if item["id"] == challenge_id), None)
    if not challenge:
        return {"success": False, "output": "Challenge not found.", "passed": False}
    result = run_code(language, code)
    result["passed"] = result["success"] and result["output"].strip() == challenge["expected_output"]
    return result


def save_solution(user_id, language, code, output, challenge_id=None, difficulty=None, passed=False):
    connection = create_connection(); cursor = connection.cursor()
    cursor.execute("INSERT INTO playground_solutions(user_id, language, code, output, challenge_id, difficulty, passed) VALUES(?,?,?,?,?,?,?)", (user_id, language, code, output, challenge_id, difficulty, int(passed)))
    connection.commit(); solution_id = cursor.lastrowid; connection.close()
    return solution_id


def get_execution_history(user_id):
    connection = create_connection(); cursor = connection.cursor()
    cursor.execute("SELECT id, language, output, challenge_id, difficulty, passed, created_at, score, feedback_json FROM playground_solutions WHERE user_id=? ORDER BY id DESC", (user_id,))
    rows = cursor.fetchall(); connection.close()
    return [{"id": row[0], "language": row[1], "output": row[2], "challenge_id": row[3], "difficulty": row[4], "passed": bool(row[5]), "created_at": row[6], "score": row[7], "feedback": json.loads(row[8]) if row[8] else None} for row in rows]


def get_leaderboard():
    connection = create_connection(); cursor = connection.cursor()
    cursor.execute("SELECT user_id, COUNT(*) AS solved FROM playground_solutions WHERE passed=1 GROUP BY user_id ORDER BY solved DESC LIMIT 10")
    rows = cursor.fetchall(); connection.close()
    return [{"user_id": row[0], "solved": row[1]} for row in rows]
