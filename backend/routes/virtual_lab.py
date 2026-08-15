import json
import random
import re
import sqlite3
import time
import uuid
from datetime import datetime
from io import BytesIO

from flask import Blueprint, jsonify, request, send_file
from reportlab.lib import colors
from reportlab.lib.pagesizes import landscape, letter
from reportlab.lib.units import inch
from reportlab.graphics import renderPDF
from reportlab.graphics.barcode.qr import QrCodeWidget
from reportlab.graphics.shapes import Drawing
from reportlab.pdfgen import canvas

from database.database import create_connection
from services.ai_service import generate_experiment_reply
from services.virtual_lab_database_service import (
    create_instructor_experiment,
    delete_instructor_experiment,
    get_student_analytics,
    get_student_reports,
    list_instructor_experiments,
    save_quiz_score,
    save_viva_response,
    update_instructor_experiment,
)

virtual_lab = Blueprint(
    "virtual_lab",
    __name__
)

TOTAL_VIVA_QUESTIONS = 5
DBMS_PASSING_SCORE = 60
DBMS_MAX_WARNINGS = 2
DBMS_TERMINATION_VIOLATIONS = 3
BLOCKED_SQL_TABLES = {
    "users", "chat_history", "conversations", "messages", "resumes",
    "interviews", "quiz_attempts", "virtual_lab_quiz_attempts",
    "dbms_test_sessions", "dbms_malpractice_events", "dbms_certificates"
}

STUDENTS_SCHEMA = {
    "students": {
        "columns": ["id", "name", "department", "cgpa"],
        "rows": [
            [1, "Ananya", "CSE", 9.1], [2, "Ravi", "ECE", 8.2],
            [3, "Meera", "CSE", 8.7], [4, "Imran", "IT", 7.9],
            [5, "Kavya", "AIML", 9.4], [6, "Nikhil", "CSE", 8.4],
        ],
    }
}
ENROLLMENT_SCHEMA = {
    **STUDENTS_SCHEMA,
    "courses": {
        "columns": ["id", "course_name", "credits"],
        "rows": [[101, "Database Systems", 4], [102, "Computer Networks", 3], [103, "Machine Learning", 4]],
    },
    "enrollments": {
        "columns": ["student_id", "course_id", "grade"],
        "rows": [[1, 101, "A"], [1, 103, "A"], [2, 102, "B"], [3, 101, "A"], [4, 102, "B"], [5, 103, "A"]],
    },
}
EMPLOYEE_SCHEMA = {
    "employees": {
        "columns": ["id", "name", "department_id", "salary"],
        "rows": [[1, "Priya", 1, 92000], [2, "Arun", 1, 78000], [3, "Fatima", 2, 86000], [4, "Kabir", 3, 71000]],
    },
    "departments": {
        "columns": ["id", "department_name"],
        "rows": [[1, "Engineering"], [2, "Analytics"], [3, "HR"]],
    },
}
DBMS_CHALLENGES = {
    "dbms-sql-select-queries": {"schema": STUDENTS_SCHEMA, "hidden_tests": [{"expected_columns": ["id", "name", "department", "cgpa"], "expected_rows": 6}, {"must_include": ["select", "from", "students"]}]},
    "dbms-where-and-order-by": {"schema": STUDENTS_SCHEMA, "hidden_tests": [{"expected_columns": ["name", "cgpa"], "expected_rows": 5}, {"must_include": ["where", "order by"]}]},
    "dbms-aggregate-functions": {"schema": STUDENTS_SCHEMA, "hidden_tests": [{"expected_columns": ["total", "average_cgpa", "lowest_cgpa", "highest_cgpa"], "expected_rows": 1}, {"must_include": ["count", "avg", "min", "max"]}]},
    "dbms-group-by-and-having": {"schema": STUDENTS_SCHEMA, "hidden_tests": [{"expected_columns": ["department", "total"], "expected_rows": 1}, {"must_include": ["group by", "having"]}]},
    "dbms-sql-joins": {"schema": ENROLLMENT_SCHEMA, "hidden_tests": [{"expected_columns": ["name", "course_name", "grade"], "expected_rows": 6}, {"must_include": ["join", "on"]}]},
    "dbms-left-join": {"schema": ENROLLMENT_SCHEMA, "hidden_tests": [{"expected_columns": ["name", "course_name"], "expected_rows": 7}, {"must_include": ["left join"]}]},
    "dbms-subqueries": {"schema": STUDENTS_SCHEMA, "hidden_tests": [{"expected_columns": ["name", "cgpa"], "expected_rows": 3}, {"must_include": ["select", "avg"]}]},
    "dbms-views": {"schema": STUDENTS_SCHEMA, "hidden_tests": [{"expected_columns": ["name", "cgpa"], "expected_rows": 3}, {"must_include": ["create view", "select"]}]},
    "dbms-primary-and-foreign-keys": {"schema": ENROLLMENT_SCHEMA, "hidden_tests": [{"expected_columns": ["name", "course_name"], "expected_rows": 6}, {"must_include": ["join"]}]},
    "dbms-database-normalization": {"schema": {"unnormalized_courses": {"columns": ["student_id", "student_name", "course_name", "instructor"], "rows": [[1, "Ananya", "DBMS, ML", "Dr Rao, Dr Khan"], [2, "Ravi", "Networks", "Dr Sen"]]}}, "hidden_tests": [{"expected_columns": ["student_id", "student_name", "course_name", "instructor"], "expected_rows": 2}]},
    "dbms-er-diagram": {"schema": {"er_requirements": {"columns": ["entity", "primary_key"], "rows": [["Student", "student_id"], ["Course", "course_id"], ["Faculty", "faculty_id"], ["Department", "department_id"]]}}, "hidden_tests": [{"expected_columns": ["entity", "primary_key"], "expected_rows": 4}]},
    "dbms-transactions": {"schema": {"accounts": {"columns": ["id", "holder", "balance"], "rows": [[1, "Account A", 5000], [2, "Account B", 3000]]}}, "hidden_tests": [{"expected_columns": ["id", "holder", "balance"], "expected_rows": 2}, {"must_include": ["begin", "commit"]}]},
    "dbms-indexing": {"schema": STUDENTS_SCHEMA, "hidden_tests": [{"expected_columns": ["name", "department"], "expected_rows": 3}, {"must_include": ["create index", "where"]}]},
    "dbms-constraints": {"schema": {"students": {"columns": ["id", "name", "email", "age", "status"], "rows": [[1, "Ananya", "ananya@aurax.edu", 20, "ACTIVE"]]}}, "hidden_tests": [{"expected_columns": ["id", "name", "email", "age", "status"], "expected_rows": 2}, {"must_include": ["insert", "select"]}]},
    "dbms-stored-procedures": {"schema": {"employees": {"columns": ["id", "name", "base_salary", "bonus"], "rows": [[1, "Priya", 80000, 12000], [2, "Arun", 65000, 8000]]}}, "hidden_tests": [{"expected_columns": ["name", "base_salary", "bonus", "gross_pay"], "expected_rows": 1}, {"must_include": ["call"]}]},
}


def _create_dbms_connection(schema):
    connection = sqlite3.connect(":memory:")
    for table_name, table in schema.items():
        columns = table["columns"]
        column_sql = ", ".join([f"{column} TEXT" for column in columns])
        connection.execute(f"CREATE TABLE {table_name} ({column_sql})")
        placeholders = ", ".join(["?"] * len(columns))
        connection.executemany(
            f"INSERT INTO {table_name} VALUES ({placeholders})",
            table["rows"]
        )
    connection.commit()
    return connection


def _assert_safe_lab_sql(query):
    normalized = query.lower()
    if any(re.search(rf"\b{re.escape(table)}\b", normalized) for table in BLOCKED_SQL_TABLES):
        raise ValueError("This lab can only access the isolated experiment database.")

    blocked = ["attach", "pragma", "vacuum", "drop", "alter", "delete"]
    if any(re.search(rf"\b{token}\b", normalized) for token in blocked):
        raise ValueError("This SQL operation is not allowed in the DBMS virtual lab.")


def _run_isolated_sql(schema, query):
    normalized = query.strip()
    _assert_safe_lab_sql(normalized)

    connection = _create_dbms_connection(schema)
    try:
        statements = [statement.strip() for statement in normalized.split(";") if statement.strip()]
        if not statements:
            raise ValueError("A SQL statement is required.")

        cursor = None
        for statement in statements:
            if statement.lower().startswith("call calculate_gross_pay"):
                employee_id = int(re.search(r"\((\d+)\)", statement).group(1))
                cursor = connection.execute(
                    """
                    SELECT name, base_salary, bonus,
                           CAST(base_salary AS INTEGER) + CAST(bonus AS INTEGER) AS gross_pay
                    FROM employees
                    WHERE id = ?
                    """,
                    (employee_id,)
                )
            elif statement.lower() in ("begin", "commit", "rollback"):
                connection.execute(statement)
            elif statement.lower().startswith(("select", "create view", "create index", "insert", "update")):
                cursor = connection.execute(statement)
            else:
                raise ValueError("Unsupported SQL operation for this isolated lab.")

        if cursor is None or cursor.description is None:
            return ["status"], [("Statement executed",)]
        columns = [description[0] for description in cursor.description or []]
        rows = cursor.fetchall()
        return columns, rows
    finally:
        connection.close()


def _evaluate_dbms_hidden_tests(challenge, query):
    started_at = time.perf_counter()
    columns, rows = _run_isolated_sql(challenge["schema"], query)
    normalized_query = query.lower()
    results = []

    for test in challenge["hidden_tests"]:
        passed = True
        if "expected_columns" in test:
            passed = passed and all(column in columns for column in test["expected_columns"])
        if "expected_rows" in test:
            passed = passed and len(rows) == test["expected_rows"]
        if "must_include" in test:
            passed = passed and all(token in normalized_query for token in test["must_include"])
        results.append(passed)

    passed_count = sum(1 for item in results if item)
    total = len(results)
    correctness = round((passed_count / total) * 80) if total else 0
    elapsed_ms = round((time.perf_counter() - started_at) * 1000, 2)
    performance = 15 if elapsed_ms < 100 else 10

    return {
        "passed_tests": passed_count,
        "total_tests": total,
        "correctness": correctness,
        "performance": performance,
        "total_score": correctness + performance,
        "execution_time_ms": elapsed_ms,
        "status": "Accepted" if passed_count == total else "Wrong Answer",
    }


def _build_experiment_summary(experiment):
    return {
        "title": experiment.get("title", "Virtual Lab Experiment"),
        "objective": experiment.get(
            "objective",
            "Follow the procedure safely and accurately."
        ),
        "theory": experiment.get("theory", ""),
        "procedure": experiment.get("procedure", []),
    }


def _parse_json_object(raw_text):
    start = raw_text.find("{")
    end = raw_text.rfind("}")

    if start == -1 or end == -1 or end <= start:
        raise ValueError("Invalid evaluation format from AI model.")

    return json.loads(raw_text[start:end + 1])


def _clean_string_list(value):
    if not isinstance(value, list):
        return []

    return [
        item.strip()
        for item in value
        if isinstance(item, str) and item.strip()
    ]


def _safe_text(value, fallback):
    if isinstance(value, str) and value.strip():
        return value.strip()

    return fallback


def _slugify(value):
    slug = re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")
    return slug or "virtual-lab-experiment"


def _parse_json_field(value, fallback):
    if value in (None, ""):
        return fallback

    if isinstance(value, (dict, list)):
        return value

    if isinstance(value, str):
        return json.loads(value)

    return fallback


def _serialize_instructor_row(row):
    experiment = json.loads(row[6])

    return {
        "id": row[0],
        "department": row[1],
        "slug": row[2],
        "title": row[3],
        "difficulty": row[4],
        "duration": row[5],
        "experiment": experiment,
        "created_at": row[7],
        "updated_at": row[8],
    }


@virtual_lab.route(
    "/virtual-lab/challenges/dbms/submit",
    methods=["POST"]
)
def submit_dbms_challenge():
    data = request.get_json(silent=True) or {}
    challenge_id = data.get("challenge_id")
    query = data.get("query")

    if not isinstance(challenge_id, str) or challenge_id not in DBMS_CHALLENGES:
        return jsonify({"error": "Unknown DBMS challenge."}), 404

    if not isinstance(query, str) or not query.strip():
        return jsonify({"error": "A SQL query is required."}), 400

    try:
        result = _evaluate_dbms_hidden_tests(DBMS_CHALLENGES[challenge_id], query)
    except (sqlite3.Error, ValueError) as error:
        return jsonify({"error": str(error)}), 400

    return jsonify(result)


DBMS_FINAL_TEST_QUESTIONS = [
    {"id": "mcq-1", "section": "mcq", "type": "mcq", "question": "Which SQL clause names the table from which rows are read?", "options": ["FROM", "WHERE", "ORDER BY", "VALUES"], "correctAnswer": "FROM", "explanation": "FROM identifies the source table or joined tables for a SELECT query.", "marks": 4, "difficulty": "Beginner", "topic": "SQL basics"},
    {"id": "mcq-2", "section": "mcq", "type": "mcq", "question": "Which pair correctly distinguishes WHERE and HAVING?", "options": ["WHERE filters rows before grouping; HAVING filters groups after aggregation", "WHERE filters indexes; HAVING creates views", "WHERE can only be used with joins; HAVING can only be used with subqueries", "WHERE sorts rows; HAVING removes duplicate rows"], "correctAnswer": "WHERE filters rows before grouping; HAVING filters groups after aggregation", "explanation": "WHERE is evaluated before GROUP BY, while HAVING filters aggregate groups.", "marks": 4, "difficulty": "Intermediate", "topic": "WHERE / HAVING"},
    {"id": "mcq-3", "section": "mcq", "type": "mcq", "question": "A query groups orders by customer_id and calculates SUM(amount). Which clause is required to produce one row per customer?", "options": ["GROUP BY customer_id", "ORDER BY amount", "WHERE SUM(amount)", "DISTINCT amount"], "correctAnswer": "GROUP BY customer_id", "explanation": "GROUP BY forms one aggregate group for each customer_id.", "marks": 4, "difficulty": "Intermediate", "topic": "GROUP BY"},
    {"id": "mcq-4", "section": "mcq", "type": "mcq", "question": "Which join returns only rows where matching values exist in both joined tables?", "options": ["INNER JOIN", "LEFT JOIN", "FULL OUTER JOIN", "CROSS JOIN"], "correctAnswer": "INNER JOIN", "explanation": "INNER JOIN keeps rows that satisfy the join condition on both sides.", "marks": 4, "difficulty": "Intermediate", "topic": "JOIN"},
    {"id": "mcq-5", "section": "mcq", "type": "mcq", "question": "Which query pattern is a subquery?", "options": ["WHERE salary > (SELECT AVG(salary) FROM employees)", "ORDER BY salary DESC", "CREATE INDEX idx_salary ON employees(salary)", "SELECT * FROM employees"], "correctAnswer": "WHERE salary > (SELECT AVG(salary) FROM employees)", "explanation": "A subquery is a SELECT nested inside another SQL statement.", "marks": 4, "difficulty": "Intermediate", "topic": "Subquery"},
    {"id": "mcq-6", "section": "mcq", "type": "mcq", "question": "What is the main purpose of a foreign key?", "options": ["To enforce a relationship with a key in another table", "To encrypt a column automatically", "To speed up every SELECT query", "To make a column accept duplicate NULL values only"], "correctAnswer": "To enforce a relationship with a key in another table", "explanation": "A foreign key preserves referential integrity between related tables.", "marks": 4, "difficulty": "Intermediate", "topic": "Primary/Foreign Key"},
    {"id": "mcq-7", "section": "mcq", "type": "mcq", "question": "Which normalization goal is most directly achieved by moving repeating course values into a separate enrollment table?", "options": ["Reducing redundancy and update anomalies", "Forcing every query to use HAVING", "Disabling primary keys", "Making indexes unnecessary"], "correctAnswer": "Reducing redundancy and update anomalies", "explanation": "Normalization separates repeated facts so data is stored once and updated consistently.", "marks": 4, "difficulty": "Advanced", "topic": "Normalization"},
    {"id": "mcq-8", "section": "mcq", "type": "mcq", "question": "Which ACID property guarantees that a committed transaction remains saved after a crash?", "options": ["Durability", "Atomicity", "Isolation", "Consistency"], "correctAnswer": "Durability", "explanation": "Durability means committed changes survive system failures.", "marks": 4, "difficulty": "Advanced", "topic": "Transactions / ACID"},
    {"id": "mcq-9", "section": "mcq", "type": "mcq", "question": "Why can an index improve query performance?", "options": ["It lets the database locate matching rows without scanning every row", "It changes all columns into primary keys", "It guarantees that SELECT returns no duplicates", "It prevents all write overhead"], "correctAnswer": "It lets the database locate matching rows without scanning every row", "explanation": "Indexes provide lookup structures that can reduce full table scans.", "marks": 4, "difficulty": "Advanced", "topic": "Indexing"},
    {"id": "mcq-10", "section": "mcq", "type": "mcq", "question": "Which statement best describes a CHECK constraint?", "options": ["It enforces a rule that each inserted or updated row must satisfy", "It stores a reusable SELECT query", "It creates a backup of a table", "It joins two tables automatically"], "correctAnswer": "It enforces a rule that each inserted or updated row must satisfy", "explanation": "CHECK validates row values against a Boolean rule.", "marks": 4, "difficulty": "Intermediate", "topic": "Constraints / Views"},
    {
        "id": "sql-1",
        "section": "coding",
        "type": "sql",
        "problemStatement": "List student names and CGPA for students with CGPA greater than 8, sorted by CGPA descending.",
        "databaseSchema": "students(id, name, department, cgpa)",
        "tableDescriptions": ["students stores each learner's department and CGPA."],
        "schema": STUDENTS_SCHEMA,
        "sampleData": STUDENTS_SCHEMA,
        "sampleOutput": [["Kavya", 9.4], ["Ananya", 9.1], ["Meera", 8.7], ["Nikhil", 8.4], ["Ravi", 8.2]],
        "expectedOutput": "name, cgpa for students with cgpa > 8 ordered by cgpa descending.",
        "constraints": ["Return only name and cgpa.", "Sort by cgpa from highest to lowest."],
        "visibleTests": [{"name": "Visible sample output", "expected_sql": "SELECT name, cgpa FROM students WHERE cgpa > 8 ORDER BY cgpa DESC;", "ordered": True}],
        "hiddenTests": [{"name": "Hidden equivalent result", "expected_sql": "SELECT name, cgpa FROM students WHERE cgpa > 8 ORDER BY cgpa DESC;", "ordered": True}, {"name": "SQL feature coverage", "must_include": ["where", "order by"]}],
        "timeLimit": 300,
        "marks": 20,
        "difficulty": "Easy",
        "topic": "SELECT WHERE ORDER BY",
    },
    {
        "id": "sql-2",
        "section": "coding",
        "type": "sql",
        "problemStatement": "Show each course name and the number of enrollments for that course.",
        "databaseSchema": "courses(id, course_name, credits), enrollments(student_id, course_id, grade)",
        "tableDescriptions": ["courses stores course metadata.", "enrollments links students to courses."],
        "schema": ENROLLMENT_SCHEMA,
        "sampleData": ENROLLMENT_SCHEMA,
        "sampleOutput": [["Computer Networks", 2], ["Database Systems", 2], ["Machine Learning", 2]],
        "expectedOutput": "course_name and enrollment_count for every course.",
        "constraints": ["Use a join between courses and enrollments.", "Return the alias enrollment_count."],
        "visibleTests": [{"name": "Visible grouped counts", "expected_sql": "SELECT c.course_name, COUNT(e.student_id) AS enrollment_count FROM courses c JOIN enrollments e ON c.id = e.course_id GROUP BY c.course_name ORDER BY c.course_name;"}],
        "hiddenTests": [{"name": "Hidden grouped counts", "expected_sql": "SELECT c.course_name, COUNT(e.student_id) AS enrollment_count FROM courses c JOIN enrollments e ON c.id = e.course_id GROUP BY c.course_name ORDER BY c.course_name;"}, {"name": "SQL feature coverage", "must_include": ["join", "group by", "count"]}],
        "timeLimit": 420,
        "marks": 20,
        "difficulty": "Medium",
        "topic": "JOIN GROUP BY",
    },
    {
        "id": "sql-3",
        "section": "coding",
        "type": "sql",
        "problemStatement": "Find departments whose average CGPA is above the overall average CGPA. Return department, student_count and average_cgpa.",
        "databaseSchema": "students(id, name, department, cgpa)",
        "tableDescriptions": ["students stores each learner's department and CGPA."],
        "schema": STUDENTS_SCHEMA,
        "sampleData": STUDENTS_SCHEMA,
        "sampleOutput": [["AIML", 1, 9.4], ["CSE", 3, 8.733333333333333]],
        "expectedOutput": "department, student_count, average_cgpa for departments above the overall average.",
        "constraints": ["Use aggregation with GROUP BY.", "Use HAVING with a subquery for the overall average."],
        "visibleTests": [{"name": "Visible subquery HAVING result", "expected_sql": "SELECT department, COUNT(*) AS student_count, AVG(cgpa) AS average_cgpa FROM students GROUP BY department HAVING AVG(cgpa) > (SELECT AVG(cgpa) FROM students) ORDER BY department;"}],
        "hiddenTests": [{"name": "Hidden subquery HAVING result", "expected_sql": "SELECT department, COUNT(*) AS student_count, AVG(cgpa) AS average_cgpa FROM students GROUP BY department HAVING AVG(cgpa) > (SELECT AVG(cgpa) FROM students) ORDER BY department;"}, {"name": "SQL feature coverage", "must_include": ["group by", "having", "select", "avg"]}],
        "timeLimit": 420,
        "marks": 20,
        "difficulty": "Advanced",
        "topic": "JOIN/SUBQUERY/HAVING advanced SQL",
    },
]


def _get_user_id(data=None):
    data = data or {}
    try:
        return int(data.get("user_id") or request.args.get("user_id") or 1)
    except (TypeError, ValueError):
        return 1


def _question_by_id(question_id):
    return next((question for question in DBMS_FINAL_TEST_QUESTIONS if question["id"] == question_id), None)


def _ordered_questions(question_order=None):
    if not question_order:
        return DBMS_FINAL_TEST_QUESTIONS
    by_id = {question["id"]: question for question in DBMS_FINAL_TEST_QUESTIONS}
    ordered = [by_id[question_id] for question_id in question_order if question_id in by_id]
    missing = [question for question in DBMS_FINAL_TEST_QUESTIONS if question["id"] not in set(question_order)]
    return ordered + missing


def _public_test_questions(question_order=None):
    questions = []
    for question in _ordered_questions(question_order):
        safe_question = {
            key: value
            for key, value in question.items()
            if key not in (
                "correctAnswer", "hiddenTests", "must_include",
                "expected_rows", "expected_columns"
            )
        }
        questions.append(safe_question)
    return questions


def _get_session(session_id):
    connection = create_connection()
    cursor = connection.cursor()
    cursor.execute(
        """
        SELECT id, user_id, experiment_id, experiment_title, started_at,
               duration_seconds, status, score, invalidated, submitted_at,
               expires_at, violations, mcq_score, coding_score,
               question_order, answers_json
        FROM dbms_test_sessions
        WHERE id = ?
        """,
        (session_id,)
    )
    row = cursor.fetchone()
    connection.close()
    return row


def _remaining_seconds(row):
    expires_at = float(row[10] or (float(row[4]) + int(row[5])))
    return max(0, int(expires_at - time.time()))


def _session_question_order(row):
    try:
        return json.loads(row[14] or "[]")
    except (TypeError, json.JSONDecodeError):
        return []


def _session_answers(row):
    try:
        return json.loads(row[15] or "{}")
    except (TypeError, json.JSONDecodeError):
        return {}


@virtual_lab.route("/virtual-lab/dbms/final-test/start", methods=["POST"])
def start_dbms_final_test():
    data = request.get_json(silent=True) or {}
    user_id = _get_user_id(data)
    experiment_id = data.get("experiment_id", "dbms")
    experiment_title = data.get("experiment_title", "DBMS Virtual Lab")
    duration_seconds = int(data.get("duration_seconds") or 1800)

    connection = create_connection()
    cursor = connection.cursor()
    cursor.execute(
        """
        SELECT id, started_at, duration_seconds, expires_at
        FROM dbms_test_sessions
        WHERE user_id = ? AND experiment_id = ? AND status = 'active'
        ORDER BY started_at DESC
        LIMIT 1
        """,
        (user_id, experiment_id)
    )
    active = cursor.fetchone()

    active_expires = float(active[3] or (float(active[1]) + int(active[2]))) if active else 0
    if active and max(0, int(active_expires - time.time())) > 0:
        session_id = active[0]
    else:
        session_id = str(uuid.uuid4())
        started_at = time.time()
        expires_at = started_at + duration_seconds
        mcq_ids = [question["id"] for question in DBMS_FINAL_TEST_QUESTIONS if question["type"] == "mcq"]
        coding_ids = [question["id"] for question in DBMS_FINAL_TEST_QUESTIONS if question["type"] == "sql"]
        random.shuffle(mcq_ids)
        question_order = mcq_ids + coding_ids
        cursor.execute(
            """
            INSERT INTO dbms_test_sessions(
                id, user_id, experiment_id, experiment_title, started_at,
                expires_at, duration_seconds, current_question, question_order, answers_json
            )
            VALUES(?,?,?,?,?,?,?,?,?,?)
            """,
            (session_id, user_id, experiment_id, experiment_title, started_at, expires_at, duration_seconds, question_order[0], json.dumps(question_order), "{}")
        )

    connection.commit()
    connection.close()
    row = _get_session(session_id)

    question_order = _session_question_order(row)
    return jsonify({
        "session_id": session_id,
        "questions": _public_test_questions(question_order),
        "answers": _session_answers(row),
        "violations": int(row[11] or 0),
        "remaining_seconds": _remaining_seconds(row),
        "max_warnings": DBMS_MAX_WARNINGS,
        "termination_violations": DBMS_TERMINATION_VIOLATIONS,
        "passing_percentage": DBMS_PASSING_SCORE,
        "total_questions": 13,
        "mcq_count": 10,
        "coding_count": 3,
    })


@virtual_lab.route("/virtual-lab/dbms/final-test/answer", methods=["POST"])
def save_dbms_final_answer():
    data = request.get_json(silent=True) or {}
    session_id = data.get("session_id")
    question_id = data.get("question_id")
    answer = data.get("answer", "")
    row = _get_session(session_id)
    if not row:
        return jsonify({"error": "Test session not found."}), 404
    if row[6] != "active":
        return jsonify({"error": "This test session is no longer active."}), 409
    if not _question_by_id(question_id):
        return jsonify({"error": "Question not found."}), 404
    answers = _session_answers(row)
    answers[question_id] = str(answer)
    connection = create_connection()
    cursor = connection.cursor()
    cursor.execute(
        "UPDATE dbms_test_sessions SET answers_json = ?, current_question = ? WHERE id = ?",
        (json.dumps(answers), question_id, session_id)
    )
    connection.commit()
    connection.close()
    return jsonify({"success": True})


@virtual_lab.route("/virtual-lab/dbms/final-test/malpractice", methods=["POST"])
def record_dbms_malpractice():
    data = request.get_json(silent=True) or {}
    session_id = data.get("session_id")
    event_type = data.get("event_type")
    question_id = data.get("question_id")
    user_id = _get_user_id(data)

    if not session_id or not event_type:
        return jsonify({"error": "session_id and event_type are required."}), 400

    connection = create_connection()
    cursor = connection.cursor()
    cursor.execute(
        "SELECT COALESCE(violations, 0), status FROM dbms_test_sessions WHERE id = ?",
        (session_id,)
    )
    row = cursor.fetchone()
    if not row:
        connection.close()
        return jsonify({"error": "Test session not found."}), 404

    if row[1] != "active":
        connection.close()
        return jsonify({"error": "This test session is no longer active."}), 409

    count = int(row[0] or 0) + 1
    cursor.execute(
        """
        INSERT INTO dbms_malpractice_events(
            session_id, user_id, test_id, question_id, event_type, event_count
        )
        VALUES(?,?,?,?,?,?)
        """,
        (session_id, user_id, session_id, question_id, event_type, count)
    )
    locked = count >= DBMS_TERMINATION_VIOLATIONS
    status = "INVALIDATED_BY_MALPRACTICE" if locked else "active"
    cursor.execute(
        """
        UPDATE dbms_test_sessions
        SET violations = ?, invalidated = ?, status = ?
        WHERE id = ?
        """,
        (count, 1 if locked else 0, status, session_id)
    )
    connection.commit()
    connection.close()

    return jsonify({"count": count, "max_warnings": DBMS_MAX_WARNINGS, "termination_violations": DBMS_TERMINATION_VIOLATIONS, "locked": locked})


def _normalize_result(columns, rows):
    normalized_rows = []
    for row in rows:
        normalized_rows.append(tuple("" if value is None else str(value) for value in row))
    return [column.lower() for column in columns], normalized_rows


def _results_match(actual_columns, actual_rows, expected_columns, expected_rows, ordered=False):
    actual_column_names, actual_values = _normalize_result(actual_columns, actual_rows)
    expected_column_names, expected_values = _normalize_result(expected_columns, expected_rows)
    if actual_column_names != expected_column_names:
        return False
    if ordered:
        return actual_values == expected_values
    return sorted(actual_values) == sorted(expected_values)


def _evaluate_sql_tests(question, query, visible=False):
    tests = question["visibleTests"] if visible else question["hiddenTests"]
    started_at = time.perf_counter()
    columns, rows = _run_isolated_sql(question["schema"], query)
    elapsed_ms = round((time.perf_counter() - started_at) * 1000, 2)
    normalized = query.lower()
    details = []
    for test in tests:
        passed = True
        if "expected_sql" in test:
            expected_columns, expected_rows = _run_isolated_sql(question["schema"], test["expected_sql"])
            passed = passed and _results_match(
                columns,
                rows,
                expected_columns,
                expected_rows,
                ordered=bool(test.get("ordered")),
            )
        if "expected_columns" in test:
            passed = passed and all(column in columns for column in test["expected_columns"])
        if "expected_rows" in test:
            passed = passed and len(rows) == test["expected_rows"]
        if "must_include" in test:
            passed = passed and all(token in normalized for token in test["must_include"])
        details.append({"name": test.get("name", "Hidden test"), "passed": passed})
    passed_tests = sum(1 for item in details if item["passed"])
    total_tests = len(details)
    score = round((passed_tests / total_tests) * question["marks"]) if total_tests else 0
    return {
        "passed_tests": passed_tests,
        "total_tests": total_tests,
        "score": score,
        "max_score": question["marks"],
        "execution_time_ms": elapsed_ms,
        "status": "Accepted" if passed_tests == total_tests else "Wrong Answer",
        "result": {"columns": columns, "rows": rows[:10]},
        "tests": details if visible else None,
    }


@virtual_lab.route("/virtual-lab/dbms/final-test/coding/run", methods=["POST"])
def run_dbms_final_coding_visible_tests():
    data = request.get_json(silent=True) or {}
    question_id = data.get("question_id")
    query = data.get("query")
    question = next((item for item in DBMS_FINAL_TEST_QUESTIONS if item["id"] == question_id and item["type"] == "sql"), None)

    if not question:
        return jsonify({"error": "Coding question not found."}), 404
    if not isinstance(query, str) or not query.strip():
        return jsonify({"error": "A SQL query is required."}), 400

    try:
        result = _evaluate_sql_tests(question, query, visible=True)
    except (sqlite3.Error, ValueError, AttributeError) as error:
        return jsonify({"error": str(error)}), 400

    return jsonify(result)


def _score_dbms_final_test(answers):
    mcq_score = 0
    coding_score = 0
    score = 0
    details = []
    for question in DBMS_FINAL_TEST_QUESTIONS:
        answer = answers.get(question["id"], "")
        passed = False
        if question["type"] == "sql":
            try:
                sql_result = _evaluate_sql_tests(question, answer, visible=False)
                earned = sql_result["score"]
                passed = sql_result["passed_tests"] == sql_result["total_tests"]
            except (sqlite3.Error, ValueError, AttributeError):
                earned = 0
        else:
            earned = question["marks"] if str(answer).strip() == question["correctAnswer"] else 0
            passed = earned == question["marks"]

        if question["section"] == "mcq":
            mcq_score += earned
        else:
            coding_score += earned
        score += earned
        details.append({"question_id": question["id"], "passed": passed, "points": earned, "max_points": question["marks"]})
    return score, mcq_score, coding_score, details


@virtual_lab.route("/virtual-lab/dbms/final-test/submit", methods=["POST"])
def submit_dbms_final_test():
    data = request.get_json(silent=True) or {}
    session_id = data.get("session_id")
    client_answers = data.get("answers") if isinstance(data.get("answers"), dict) else {}
    row = _get_session(session_id)

    if not row:
        return jsonify({"error": "Test session not found."}), 404

    answers = {**_session_answers(row), **client_answers}
    score, mcq_score, coding_score, details = _score_dbms_final_test(answers)
    timed_out = _remaining_seconds(row) <= 0
    invalidated = bool(row[8])
    if invalidated or row[6] == "INVALIDATED_BY_MALPRACTICE":
        status = "INVALIDATED_BY_MALPRACTICE"
        invalidated = True
    elif timed_out:
        status = "TIME_EXPIRED"
    else:
        status = "SUBMITTED"

    connection = create_connection()
    cursor = connection.cursor()
    cursor.execute(
        """
        UPDATE dbms_test_sessions
        SET status = ?, score = ?, mcq_score = ?, coding_score = ?, submitted_at = ?, answers_json = ?
        WHERE id = ?
        """,
        (status, score, mcq_score, coding_score, time.time(), json.dumps(answers), session_id)
    )
    connection.commit()
    connection.close()

    return jsonify({
        "score": score,
        "mcq_score": mcq_score,
        "mcq_total": 40,
        "coding_score": coding_score,
        "coding_total": 60,
        "percentage": score,
        "status": "PASSED" if score >= DBMS_PASSING_SCORE and not invalidated else ("INVALIDATED" if invalidated else "FAILED"),
        "passed": score >= DBMS_PASSING_SCORE and not invalidated,
        "certificate_unlocked": score >= DBMS_PASSING_SCORE and not invalidated,
        "invalidated": invalidated,
        "timed_out": timed_out,
        "violations": int(row[11] or 0),
        "assessment_status": "INVALIDATED" if invalidated else ("PASSED" if score >= DBMS_PASSING_SCORE else "FAILED"),
        "certificate_status": "UNLOCKED" if score >= DBMS_PASSING_SCORE and not invalidated else "LOCKED",
        "details": details,
    })


def _latest_eligible_attempt(user_id, experiment_id):
    connection = create_connection()
    cursor = connection.cursor()
    cursor.execute(
        """
        SELECT id, experiment_title, score
        FROM dbms_test_sessions
        WHERE user_id = ?
          AND experiment_id = ?
          AND status IN ('SUBMITTED', 'TIME_EXPIRED')
          AND invalidated = 0
          AND score >= ?
        ORDER BY submitted_at DESC
        LIMIT 1
        """,
        (user_id, experiment_id, DBMS_PASSING_SCORE)
    )
    row = cursor.fetchone()
    connection.close()
    return row


def _latest_attempt_summary(user_id, experiment_id):
    connection = create_connection()
    cursor = connection.cursor()
    cursor.execute(
        """
        SELECT score, status, invalidated
        FROM dbms_test_sessions
        WHERE user_id = ? AND experiment_id = ?
        ORDER BY COALESCE(submitted_at, started_at) DESC
        LIMIT 1
        """,
        (user_id, experiment_id)
    )
    row = cursor.fetchone()
    connection.close()
    return row


def _get_or_create_certificate(user_id, experiment_id, experiment_title, student_name, score, session_id):
    connection = create_connection()
    cursor = connection.cursor()
    cursor.execute(
        """
        SELECT certificate_id, issue_date
        FROM dbms_certificates
        WHERE user_id = ? AND experiment_id = ? AND session_id = ?
        """,
        (user_id, experiment_id, session_id)
    )
    existing = cursor.fetchone()
    if existing:
        connection.close()
        return existing[0], existing[1]

    issue_date = datetime.utcnow().strftime("%Y-%m-%d")
    certificate_id = f"AURAX-DBMS-{datetime.utcnow().year}-{uuid.uuid4().hex[:8].upper()}"
    cursor.execute(
        """
        INSERT INTO dbms_certificates(
            certificate_id, user_id, experiment_id, experiment_title,
            student_name, score, issue_date, session_id
        )
        VALUES(?,?,?,?,?,?,?,?)
        """,
        (certificate_id, user_id, experiment_id, experiment_title, student_name, score, issue_date, session_id)
    )
    connection.commit()
    connection.close()
    return certificate_id, issue_date


@virtual_lab.route("/virtual-lab/dbms/certificate/eligibility", methods=["GET", "POST"])
def dbms_certificate_eligibility():
    data = request.get_json(silent=True) or {}
    user_id = _get_user_id(data)
    experiment_id = data.get("experiment_id") or request.args.get("experiment_id") or "dbms"
    student_name = data.get("student_name") or request.args.get("student_name") or "Student"

    attempt = _latest_eligible_attempt(user_id, experiment_id)
    if not attempt:
        latest = _latest_attempt_summary(user_id, experiment_id)
        current_score = None if not latest or latest[0] is None else latest[0]
        invalidated = bool(latest[2]) if latest else False
        return jsonify({
            "certificate_unlocked": False,
            "reason": "Score at least 60% in the DBMS Final Test to unlock your certificate.",
            "current_score": current_score,
            "required_score": DBMS_PASSING_SCORE,
            "assessment_valid": not invalidated,
            "assessment_status": latest[1] if latest else "NOT_COMPLETED",
        })

    session_id, experiment_title, score = attempt
    certificate_id, issue_date = _get_or_create_certificate(
        user_id, experiment_id, experiment_title, student_name, score, session_id
    )

    return jsonify({
        "certificate_unlocked": True,
        "certificate_id": certificate_id,
        "student_name": student_name,
        "experiment_title": experiment_title,
        "score": score,
        "issue_date": issue_date,
        "verification_url": f"/verify/certificate/{certificate_id}",
    })


def _certificate_row(certificate_id):
    connection = create_connection()
    cursor = connection.cursor()
    cursor.execute(
        """
        SELECT certificate_id, student_name, experiment_title, score, issue_date
        FROM dbms_certificates
        WHERE certificate_id = ?
        """,
        (certificate_id,)
    )
    row = cursor.fetchone()
    connection.close()
    return row


@virtual_lab.route("/verify/certificate/<certificate_id>", methods=["GET"])
def verify_certificate(certificate_id):
    row = _certificate_row(certificate_id)
    if not row:
        return jsonify({"valid": False, "status": "Certificate Invalid"}), 404
    return jsonify({
        "valid": True,
        "status": "Certificate Valid",
        "certificate_id": row[0],
        "student_name": row[1],
        "course": row[2],
        "department": "DBMS",
        "score": row[3],
        "issue_date": row[4],
    })


@virtual_lab.route("/virtual-lab/dbms/certificate/<certificate_id>/pdf", methods=["GET"])
def download_dbms_certificate_pdf(certificate_id):
    row = _certificate_row(certificate_id)
    if not row:
        return jsonify({"error": "Certificate not found or not eligible."}), 403

    buffer = BytesIO()
    pdf = canvas.Canvas(buffer, pagesize=landscape(letter))
    width, height = landscape(letter)
    try:
        issue_date = datetime.strptime(row[4], "%Y-%m-%d").strftime("%d/%m/%Y")
    except ValueError:
        issue_date = row[4]
    verification_url = request.host_url.rstrip("/") + f"/verify/certificate/{row[0]}"
    navy = colors.HexColor("#0f172a")
    royal = colors.HexColor("#1d4ed8")
    violet = colors.HexColor("#6d28d9")
    teal = colors.HexColor("#0f766e")
    gold = colors.HexColor("#d4af37")
    silver = colors.HexColor("#e5e7eb")

    pdf.setFillColor(colors.HexColor("#f8fafc"))
    pdf.rect(0, 0, width, height, fill=1, stroke=0)
    pdf.setFillColor(colors.HexColor("#eef2ff"))
    pdf.circle(1.2 * inch, height - 1.1 * inch, 1.4 * inch, fill=1, stroke=0)
    pdf.setFillColor(colors.HexColor("#ccfbf1"))
    pdf.circle(width - 1.1 * inch, 1.0 * inch, 1.2 * inch, fill=1, stroke=0)
    pdf.setStrokeColor(navy)
    pdf.setLineWidth(7)
    pdf.rect(0.38 * inch, 0.38 * inch, width - 0.76 * inch, height - 0.76 * inch)
    pdf.setStrokeColor(gold)
    pdf.setLineWidth(3)
    pdf.rect(0.58 * inch, 0.58 * inch, width - 1.16 * inch, height - 1.16 * inch)
    pdf.setStrokeColor(violet)
    pdf.setLineWidth(1)
    pdf.rect(0.75 * inch, 0.75 * inch, width - 1.5 * inch, height - 1.5 * inch)

    pdf.setFillColor(navy)
    pdf.setFont("Helvetica-Bold", 15)
    pdf.drawCentredString(width / 2, height - 1.12 * inch, "AURA X VIRTUAL LAB")
    pdf.setFillColor(gold)
    pdf.setFont("Times-Bold", 36)
    pdf.drawCentredString(width / 2, height - 1.78 * inch, "CERTIFICATE OF COMPLETION")
    pdf.setFillColor(teal)
    pdf.setFont("Helvetica-Bold", 10)
    pdf.drawCentredString(width / 2, height - 2.08 * inch, "DATABASE MANAGEMENT SYSTEMS")
    pdf.setFillColor(navy)
    pdf.setFont("Times-Roman", 15)
    pdf.drawCentredString(width / 2, height - 2.65 * inch, "This certificate is proudly presented to")
    pdf.setFillColor(violet)
    pdf.setFont("Times-Bold", 31)
    pdf.drawCentredString(width / 2, height - 3.23 * inch, row[1])
    pdf.setFillColor(navy)
    pdf.setFont("Times-Roman", 14)
    pdf.drawCentredString(width / 2, height - 3.74 * inch, "for successfully completing the AURA X DBMS Virtual Lab course")
    pdf.setFont("Helvetica-Bold", 18)
    pdf.drawCentredString(width / 2, height - 4.15 * inch, row[2])

    pdf.setFillColor(silver)
    pdf.roundRect(1.0 * inch, 1.0 * inch, width - 2.0 * inch, 1.0 * inch, 10, fill=1, stroke=0)
    pdf.setFillColor(navy)
    pdf.setFont("Helvetica", 10)
    pdf.drawString(1.25 * inch, 1.62 * inch, "Department: DBMS")
    pdf.drawString(1.25 * inch, 1.35 * inch, f"Final Test Score: {row[3]}%")
    pdf.drawString(3.8 * inch, 1.62 * inch, f"Issue Date: {issue_date}")
    pdf.drawString(3.8 * inch, 1.35 * inch, f"Certificate ID: {row[0]}")
    pdf.setStrokeColor(gold)
    pdf.line(width - 3.25 * inch, 1.42 * inch, width - 1.15 * inch, 1.42 * inch)
    pdf.setFillColor(navy)
    pdf.setFont("Helvetica-Bold", 10)
    pdf.drawCentredString(width - 2.2 * inch, 1.2 * inch, "Faculty / AURA X Virtual Lab")
    pdf.setFont("Helvetica", 8)
    pdf.drawRightString(width - 1.0 * inch, 0.82 * inch, f"Verify: {verification_url}")
    qr = QrCodeWidget(verification_url)
    bounds = qr.getBounds()
    qr_width = bounds[2] - bounds[0]
    qr_height = bounds[3] - bounds[1]
    drawing = Drawing(0.82 * inch, 0.82 * inch, transform=[0.82 * inch / qr_width, 0, 0, 0.82 * inch / qr_height, 0, 0])
    drawing.add(qr)
    renderPDF.draw(drawing, pdf, width - 1.95 * inch, 1.95 * inch)
    pdf.showPage()
    pdf.save()
    buffer.seek(0)
    return send_file(buffer, as_attachment=True, download_name=f"{certificate_id}.pdf", mimetype="application/pdf")


def _build_instructor_experiment_payload(data):
    title = _safe_text(data.get("title"), "")
    department = _safe_text(data.get("department"), "robotics")
    difficulty = _safe_text(data.get("difficulty"), "Beginner")
    duration = _safe_text(data.get("duration"), "30 mins")
    slug = _safe_text(data.get("slug"), _slugify(title))

    if not title:
        raise ValueError("A valid title is required.")

    theory = _safe_text(data.get("theory"), "")
    objective = _safe_text(data.get("objective"), "")
    expected_output = _safe_text(data.get("expected_output"), "")
    video_url = _safe_text(data.get("video_url"), "")
    wiring_diagram_url = _safe_text(data.get("wiring_diagram_url"), "")

    procedure = _parse_json_field(data.get("procedure"), [])
    equipment = _parse_json_field(data.get("equipment"), [])
    quiz = _parse_json_field(data.get("quiz"), [])
    viva = _parse_json_field(data.get("viva"), [])
    simulation = _parse_json_field(data.get("simulation"), {})

    experiment = {
        "id": slug,
        "title": title,
        "department": department,
        "duration": duration,
        "level": difficulty,
        "objective": objective,
        "theory": theory,
        "equipment": equipment if isinstance(equipment, list) else [],
        "procedure": procedure if isinstance(procedure, list) else [],
        "expectedOutput": expected_output,
        "videoUrl": video_url,
        "video": {
            "type": "youtube" if "youtube" in video_url or "youtu.be" in video_url else "local",
            "src": video_url,
            "title": f"{title} Demonstration",
            "description": "Instructor uploaded video resource.",
        } if video_url else {},
        "wiringDiagram": {
            "src": wiring_diagram_url,
            "title": f"{title} Wiring Diagram",
            "alt": f"{title} wiring diagram",
            "caption": "Instructor uploaded wiring diagram.",
        } if wiring_diagram_url else {},
        "simulation": simulation if isinstance(simulation, dict) else {},
        "quiz": quiz if isinstance(quiz, list) else [],
        "viva": viva if isinstance(viva, list) else [],
        "reportTemplate": {
            "title": f"{title} Lab Report"
        },
        "certificate": {
            "title": f"{title} Certificate"
        },
    }

    return {
        "department": department,
        "slug": slug,
        "title": title,
        "difficulty": difficulty,
        "duration": duration,
        "experiment_json": json.dumps(experiment),
    }


@virtual_lab.route(
    "/virtual-lab/explain-step",
    methods=["POST"]
)
def explain_step():
    data = request.get_json(silent=True) or {}
    experiment = data.get("experiment")
    step = data.get("step")

    if not isinstance(experiment, dict) or not isinstance(step, str) or not step.strip():
        return jsonify({
            "error": "A valid experiment and procedure step are required."
        }), 400

    if len(step) > 4_000:
        return jsonify({
            "error": "The procedure step is too long to explain."
        }), 400

    prompt = f"""
You are AURA X Lab Instructor.

Experiment
{experiment.get("title", "Virtual Lab Experiment")}

Objective
{experiment.get("objective", "Follow the procedure safely and accurately.")}

Current Step
{step}

Explain ONLY this practical step.
Use beginner-friendly language.
Explain why it is performed.
Mention common mistakes.
"""

    answer = generate_experiment_reply(prompt)

    return jsonify({
        "explanation": answer
    })


@virtual_lab.route(
    "/virtual-lab/mentor-step",
    methods=["POST"]
)
def mentor_step():
    data = request.get_json(silent=True) or {}
    experiment = data.get("experiment")
    step = data.get("step")
    step_number = data.get("step_number")
    total_steps = data.get("total_steps")
    action = data.get("action", "explain")
    observed_expected_output = data.get("observed_expected_output")

    if not isinstance(experiment, dict):
        return jsonify({
            "error": "A valid experiment is required."
        }), 400

    if not isinstance(step, str) or not step.strip():
        return jsonify({
            "error": "A valid procedure step is required."
        }), 400

    if not isinstance(step_number, int) or not isinstance(total_steps, int):
        return jsonify({
            "error": "step_number and total_steps must be integers."
        }), 400

    if step_number < 1 or total_steps < 1 or step_number > total_steps:
        return jsonify({
            "error": "Step position is outside the procedure range."
        }), 400

    if action not in ("explain", "help", "repeat", "retry"):
        return jsonify({
            "error": "Unsupported mentor action."
        }), 400

    prompt = f"""
You are AURA X AI Lab Mentor.

Guide the student through one practical lab step.
Return ONLY valid JSON.

Schema:
{{
  "explanation": "short beginner-friendly explanation",
  "need_help": "what the student should check if stuck",
  "repeat_step": "clear repeat instruction",
  "common_mistakes": ["mistake 1", "mistake 2"],
  "safety_tips": ["tip 1", "tip 2"],
  "expected_output": "what the student should observe"
}}

Experiment:
{experiment.get("title", "Virtual Lab Experiment")}

Objective:
{experiment.get("objective", "Complete the lab safely and accurately.")}

Expected Experiment Output:
{experiment.get("expectedOutput", "The experiment should produce the expected lab result.")}

Step {step_number} of {total_steps}:
{step}

Mentor Action:
{action}

Student observed expected output:
{observed_expected_output}

Rules:
- Focus only on this step.
- Be practical and concise.
- If action is retry, explain the likely fix before repeating.
- Do not add markdown.
"""

    mentor_text = generate_experiment_reply(prompt).strip()

    try:
        mentor = _parse_json_object(mentor_text)
    except (ValueError, json.JSONDecodeError):
        return jsonify({
            "error": "The AI mentor returned an invalid response."
        }), 503

    return jsonify({
        "explanation": _safe_text(
            mentor.get("explanation"),
            "Follow this step carefully and check each connection or action before continuing."
        ),
        "need_help": _safe_text(
            mentor.get("need_help"),
            "Review the wiring, code, and expected result for this step."
        ),
        "repeat_step": _safe_text(
            mentor.get("repeat_step"),
            step.strip()
        ),
        "common_mistakes": _clean_string_list(mentor.get("common_mistakes")),
        "safety_tips": _clean_string_list(mentor.get("safety_tips")),
        "expected_output": _safe_text(
            mentor.get("expected_output"),
            experiment.get("expectedOutput", "Expected output will appear after the step is completed.")
        )
    })


@virtual_lab.route(
    "/virtual-lab/instructor/experiments",
    methods=["GET"]
)
def instructor_experiments():
    rows = list_instructor_experiments()

    return jsonify({
        "experiments": [
            _serialize_instructor_row(row)
            for row in rows
        ]
    })


@virtual_lab.route(
    "/virtual-lab/instructor/experiments",
    methods=["POST"]
)
def add_instructor_experiment():
    data = request.get_json(silent=True) or {}

    try:
        payload = _build_instructor_experiment_payload(data)
        experiment_id = create_instructor_experiment(**payload)
    except json.JSONDecodeError:
        return jsonify({
            "error": "Uploaded quiz, viva, simulation, equipment, or procedure content must be valid JSON."
        }), 400
    except ValueError as error:
        return jsonify({
            "error": str(error)
        }), 400
    except Exception:
        return jsonify({
            "error": "Unable to add experiment. Check that the slug is unique."
        }), 400

    return jsonify({
        "success": True,
        "experiment_id": experiment_id
    }), 201


@virtual_lab.route(
    "/virtual-lab/instructor/experiments/<int:experiment_id>",
    methods=["PUT"]
)
def edit_instructor_experiment(experiment_id):
    data = request.get_json(silent=True) or {}

    try:
        payload = _build_instructor_experiment_payload(data)
        updated = update_instructor_experiment(experiment_id, **payload)
    except json.JSONDecodeError:
        return jsonify({
            "error": "Uploaded quiz, viva, simulation, equipment, or procedure content must be valid JSON."
        }), 400
    except ValueError as error:
        return jsonify({
            "error": str(error)
        }), 400
    except Exception:
        return jsonify({
            "error": "Unable to update experiment. Check that the slug is unique."
        }), 400

    if not updated:
        return jsonify({
            "error": "Experiment not found."
        }), 404

    return jsonify({
        "success": True
    })


@virtual_lab.route(
    "/virtual-lab/instructor/experiments/<int:experiment_id>",
    methods=["DELETE"]
)
def remove_instructor_experiment(experiment_id):
    deleted = delete_instructor_experiment(experiment_id)

    if not deleted:
        return jsonify({
            "error": "Experiment not found."
        }), 404

    return jsonify({
        "success": True
    })


@virtual_lab.route(
    "/virtual-lab/instructor/reports",
    methods=["GET"]
)
def instructor_reports():
    reports = get_student_reports()

    return jsonify({
        "quiz_attempts": [
            {
                "user_id": row[0],
                "experiment_id": row[1],
                "experiment_title": row[2],
                "score": row[3],
                "total_questions": row[4],
                "percentage": row[5],
                "attempted_at": row[6],
            }
            for row in reports["quiz_attempts"]
        ],
        "viva_attempts": [
            {
                "question": row[0],
                "answer": row[1],
                "score": row[2],
                "timestamp": row[3],
            }
            for row in reports["viva_attempts"]
        ],
    })


@virtual_lab.route(
    "/virtual-lab/student/analytics",
    methods=["GET"]
)
def student_analytics():
    user_id = request.args.get("user_id", type=int)

    return jsonify(get_student_analytics(user_id))


@virtual_lab.route(
    "/virtual-lab/viva/question",
    methods=["POST"]
)
def viva_question():
    data = request.get_json(silent=True) or {}
    experiment = data.get("experiment")
    question_number = data.get("question_number")
    asked_questions = data.get("asked_questions", [])

    if not isinstance(experiment, dict):
        return jsonify({
            "error": "A valid experiment is required."
        }), 400

    if not isinstance(question_number, int):
        return jsonify({
            "error": "question_number must be an integer."
        }), 400

    if question_number < 1 or question_number > TOTAL_VIVA_QUESTIONS:
        return jsonify({
            "error": f"question_number must be between 1 and {TOTAL_VIVA_QUESTIONS}."
        }), 400

    if not isinstance(asked_questions, list):
        return jsonify({
            "error": "asked_questions must be a list."
        }), 400

    summary = _build_experiment_summary(experiment)
    previous_questions = "\n".join(
        [
            f"- {question}"
            for question in asked_questions
            if isinstance(question, str) and question.strip()
        ]
    ) or "None"

    prompt = f"""
You are AURA X Viva Examiner.

Generate exactly one short viva question for this experiment.

Question Number: {question_number} of {TOTAL_VIVA_QUESTIONS}

Experiment Title:
{summary["title"]}

Objective:
{summary["objective"]}

Core Theory:
{summary["theory"]}

Procedure Steps:
{summary["procedure"]}

Already asked questions:
{previous_questions}

Rules:
- Return only the question text.
- Keep it under 25 words.
- Do not include numbering.
- Avoid repeating already asked questions.
"""

    question = generate_experiment_reply(prompt).strip()

    if not question:
        return jsonify({
            "error": "Unable to generate viva question."
        }), 503

    return jsonify({
        "question": question,
        "question_number": question_number,
        "total_questions": TOTAL_VIVA_QUESTIONS
    })


@virtual_lab.route(
    "/virtual-lab/viva/evaluate",
    methods=["POST"]
)
def viva_evaluate():
    data = request.get_json(silent=True) or {}
    question = data.get("question")
    answer = data.get("answer")

    if not isinstance(question, str) or not question.strip():
        return jsonify({
            "error": "A valid question is required."
        }), 400

    if not isinstance(answer, str) or not answer.strip():
        return jsonify({
            "error": "A valid answer is required."
        }), 400

    if len(answer) > 8_000:
        return jsonify({
            "error": "Answer is too long to evaluate."
        }), 400

    prompt = f"""
You are AURA X Viva Evaluator.

Evaluate the student's answer for the viva question.
Return only valid JSON.

Schema:
{{
  "score": number_between_0_and_10,
  "strengths": ["point1", "point2"],
  "weaknesses": ["point1", "point2"]
}}

Question:
{question}

Student Answer:
{answer}
"""

    evaluation_text = generate_experiment_reply(prompt).strip()

    try:
        evaluation = _parse_json_object(evaluation_text)
        score = float(evaluation["score"])
    except (ValueError, TypeError, KeyError, json.JSONDecodeError):
        return jsonify({
            "error": "The AI evaluator returned an invalid response."
        }), 503

    normalized_score = max(0.0, min(10.0, score))

    strengths = [
        item.strip()
        for item in evaluation.get("strengths", [])
        if isinstance(item, str) and item.strip()
    ]
    weaknesses = [
        item.strip()
        for item in evaluation.get("weaknesses", [])
        if isinstance(item, str) and item.strip()
    ]

    save_viva_response(
        question.strip(),
        answer.strip(),
        normalized_score
    )

    return jsonify({
        "score": normalized_score,
        "strengths": strengths,
        "weaknesses": weaknesses
    })


@virtual_lab.route(
    "/virtual-lab/quiz/save",
    methods=["POST"]
)
def save_quiz_attempt():
    data = request.get_json(silent=True) or {}
    experiment_id = data.get("experiment_id")
    experiment_title = data.get("experiment_title")
    score = data.get("score")
    total_questions = data.get("total_questions")
    percentage = data.get("percentage")
    user_id = data.get("user_id")

    if not isinstance(experiment_id, str) or not experiment_id.strip():
        return jsonify({
            "error": "A valid experiment_id is required."
        }), 400

    if not isinstance(experiment_title, str) or not experiment_title.strip():
        return jsonify({
            "error": "A valid experiment_title is required."
        }), 400

    if not isinstance(score, int) or not isinstance(total_questions, int):
        return jsonify({
            "error": "score and total_questions must be integers."
        }), 400

    if total_questions < 1 or score < 0 or score > total_questions:
        return jsonify({
            "error": "Score must be within the total question range."
        }), 400

    if not isinstance(percentage, int) or percentage < 0 or percentage > 100:
        return jsonify({
            "error": "percentage must be between 0 and 100."
        }), 400

    if user_id is not None and not isinstance(user_id, int):
        return jsonify({
            "error": "user_id must be an integer when provided."
        }), 400

    attempt_id = save_quiz_score(
        user_id,
        experiment_id.strip(),
        experiment_title.strip(),
        score,
        total_questions,
        percentage
    )

    return jsonify({
        "success": True,
        "attempt_id": attempt_id
    })
