import json
from datetime import date, datetime, timedelta

from database.database import create_connection


LEVEL_STEP = 500


def _loads(value, fallback=None):
    if not value:
        return fallback if fallback is not None else []
    try:
        return json.loads(value)
    except (TypeError, json.JSONDecodeError):
        return fallback if fallback is not None else []


def _dumps(value):
    return json.dumps(value or [])


def _as_list(value):
    if isinstance(value, list):
        return [str(item).strip() for item in value if str(item).strip()]
    if isinstance(value, str):
        return [item.strip() for item in value.split(",") if item.strip()]
    return []


def _level_from_xp(xp):
    return max(1, int(xp // LEVEL_STEP) + 1)


def _next_level_requirement(level):
    return level * LEVEL_STEP


def ensure_xp_profile(cursor, user_id):
    cursor.execute(
        "INSERT OR IGNORE INTO aura_xp_profiles(user_id, xp, level, streak) VALUES(?,?,?,?)",
        (user_id, 0, 1, 0),
    )


def award_xp(user_id, activity_type, amount, description="", metadata=None):
    amount = max(0, int(amount or 0))
    connection = create_connection()
    cursor = connection.cursor()
    ensure_xp_profile(cursor, user_id)

    cursor.execute(
        "SELECT xp, level, streak, last_activity_date FROM aura_xp_profiles WHERE user_id = ?",
        (user_id,),
    )
    current_xp, current_level, streak, last_activity_date = cursor.fetchone()
    today = date.today()
    next_streak = streak or 0

    if last_activity_date:
        previous = datetime.strptime(last_activity_date, "%Y-%m-%d").date()
        if previous == today:
            next_streak = streak or 1
        elif previous == today - timedelta(days=1):
            next_streak = (streak or 0) + 1
        else:
            next_streak = 1
    else:
        next_streak = 1

    new_xp = (current_xp or 0) + amount
    new_level = _level_from_xp(new_xp)
    leveled_up = new_level > (current_level or 1)

    cursor.execute(
        """
        UPDATE aura_xp_profiles
        SET xp = ?, level = ?, streak = ?, last_activity_date = ?, updated_at = CURRENT_TIMESTAMP
        WHERE user_id = ?
        """,
        (new_xp, new_level, next_streak, today.isoformat(), user_id),
    )
    cursor.execute(
        """
        INSERT INTO aura_xp_transactions(user_id, activity_type, description, xp, metadata_json)
        VALUES(?,?,?,?,?)
        """,
        (user_id, activity_type, description, amount, json.dumps(metadata or {})),
    )

    unlocked = []
    achievements = [
        ("first_spark", "First Spark", "Earn your first AURA XP.", new_xp >= 1),
        ("level_3", "Level 3 Momentum", "Reach AURA level 3.", new_level >= 3),
        ("streak_3", "Three Day Focus", "Maintain a 3 day learning streak.", next_streak >= 3),
    ]
    for code, title, achievement_description, condition in achievements:
        if condition:
            try:
                cursor.execute(
                    """
                    INSERT INTO aura_achievements(user_id, code, title, description)
                    VALUES(?,?,?,?)
                    """,
                    (user_id, code, title, achievement_description),
                )
                unlocked.append({"code": code, "title": title, "description": achievement_description})
            except Exception:
                pass

    connection.commit()
    connection.close()

    return {
        "xp_awarded": amount,
        "total_xp": new_xp,
        "level": new_level,
        "previous_level": current_level or 1,
        "next_level_xp": _next_level_requirement(new_level),
        "streak": next_streak,
        "leveled_up": leveled_up,
        "achievements": unlocked,
    }


def get_xp_profile(user_id):
    connection = create_connection()
    cursor = connection.cursor()
    ensure_xp_profile(cursor, user_id)
    connection.commit()
    cursor.execute(
        "SELECT xp, level, streak, last_activity_date FROM aura_xp_profiles WHERE user_id = ?",
        (user_id,),
    )
    xp, level, streak, last_activity_date = cursor.fetchone()
    cursor.execute(
        """
        SELECT activity_type, description, xp, created_at
        FROM aura_xp_transactions
        WHERE user_id = ?
        ORDER BY id DESC
        LIMIT 10
        """,
        (user_id,),
    )
    transactions = [
        {"activity_type": row[0], "description": row[1], "xp": row[2], "created_at": row[3]}
        for row in cursor.fetchall()
    ]
    cursor.execute(
        "SELECT code, title, description, unlocked_at FROM aura_achievements WHERE user_id = ? ORDER BY id DESC",
        (user_id,),
    )
    achievements = [
        {"code": row[0], "title": row[1], "description": row[2], "unlocked_at": row[3]}
        for row in cursor.fetchall()
    ]
    cursor.execute(
        """
        SELECT u.name, p.xp, p.level
        FROM aura_xp_profiles p
        JOIN users u ON u.id = p.user_id
        ORDER BY p.xp DESC
        LIMIT 10
        """
    )
    leaderboard = [
        {"rank": index + 1, "name": row[0], "xp": row[1], "level": row[2]}
        for index, row in enumerate(cursor.fetchall())
    ]
    connection.close()
    return {
        "xp": xp or 0,
        "level": level or 1,
        "streak": streak or 0,
        "last_activity_date": last_activity_date,
        "next_level_xp": _next_level_requirement(level or 1),
        "transactions": transactions,
        "achievements": achievements,
        "leaderboard": leaderboard,
    }


def get_aptitude_questions(topic=None, difficulty=None, limit=5):
    connection = create_connection()
    cursor = connection.cursor()
    params = []
    where = []
    if topic and topic != "All":
        where.append("topic = ?")
        params.append(topic)
    if difficulty:
        where.append("difficulty = ?")
        params.append(difficulty)
    clause = f"WHERE {' AND '.join(where)}" if where else ""
    cursor.execute(
        f"""
        SELECT id, topic, difficulty, question, options_json
        FROM aptitude_questions
        {clause}
        ORDER BY RANDOM()
        LIMIT ?
        """,
        (*params, int(limit or 5)),
    )
    questions = [
        {
            "id": row[0],
            "topic": row[1],
            "difficulty": row[2],
            "question": row[3],
            "options": _loads(row[4], []),
        }
        for row in cursor.fetchall()
    ]
    connection.close()
    return questions


def submit_aptitude_attempt(user_id, topic, difficulty, answers):
    answers = answers or {}
    ids = [int(question_id) for question_id in answers.keys()]
    if not ids:
        raise ValueError("At least one answer is required.")

    connection = create_connection()
    cursor = connection.cursor()
    placeholders = ",".join("?" for _ in ids)
    cursor.execute(
        f"""
        SELECT id, topic, difficulty, question, options_json, answer_index, explanation
        FROM aptitude_questions
        WHERE id IN ({placeholders})
        """,
        ids,
    )
    rows = cursor.fetchall()
    score = 0
    analysis = []
    weak_topics = {}

    for row in rows:
        selected = int(answers.get(str(row[0]), -1))
        correct = selected == row[5]
        score += 1 if correct else 0
        if not correct:
            weak_topics[row[1]] = weak_topics.get(row[1], 0) + 1
        analysis.append(
            {
                "id": row[0],
                "topic": row[1],
                "question": row[3],
                "options": _loads(row[4], []),
                "selected": selected,
                "correct_index": row[5],
                "correct": correct,
                "explanation": row[6],
            }
        )

    total = len(rows)
    accuracy = round((score / total) * 100, 1) if total else 0
    xp_amount = 20 + (score * 10) + (20 if accuracy >= 80 else 0)
    xp_result = award_xp(user_id, "aptitude_test", xp_amount, f"Completed {topic} aptitude practice")

    cursor.execute(
        """
        INSERT INTO aptitude_attempts(user_id, topic, difficulty, score, total, accuracy, xp_awarded, answers_json)
        VALUES(?,?,?,?,?,?,?,?)
        """,
        (user_id, topic, difficulty, score, total, accuracy, xp_amount, json.dumps(analysis)),
    )
    attempt_id = cursor.lastrowid
    connection.commit()
    connection.close()
    return {
        "attempt_id": attempt_id,
        "score": score,
        "total": total,
        "accuracy": accuracy,
        "analysis": analysis,
        "weak_topics": sorted(weak_topics, key=weak_topics.get, reverse=True),
        "xp": xp_result,
    }


def get_aptitude_dashboard(user_id):
    connection = create_connection()
    cursor = connection.cursor()
    cursor.execute(
        """
        SELECT COUNT(*), COALESCE(AVG(accuracy), 0), COALESCE(SUM(total), 0)
        FROM aptitude_attempts
        WHERE user_id = ?
        """,
        (user_id,),
    )
    attempts, accuracy, solved = cursor.fetchone()
    cursor.execute(
        """
        SELECT topic, COALESCE(AVG(accuracy), 0), COUNT(*)
        FROM aptitude_attempts
        WHERE user_id = ?
        GROUP BY topic
        ORDER BY AVG(accuracy) DESC
        """,
        (user_id,),
    )
    topics = [{"topic": row[0], "accuracy": round(row[1], 1), "attempts": row[2]} for row in cursor.fetchall()]
    cursor.execute(
        """
        SELECT topic, difficulty, score, total, accuracy, created_at
        FROM aptitude_attempts
        WHERE user_id = ?
        ORDER BY id DESC
        LIMIT 5
        """,
        (user_id,),
    )
    recent = [
        {"topic": row[0], "difficulty": row[1], "score": row[2], "total": row[3], "accuracy": row[4], "created_at": row[5]}
        for row in cursor.fetchall()
    ]
    connection.close()
    weak = [item for item in sorted(topics, key=lambda item: item["accuracy"]) if item["accuracy"] < 70]
    return {
        "attempts": attempts or 0,
        "accuracy": round(accuracy or 0, 1),
        "questions_solved": solved or 0,
        "strong_topics": topics[:3],
        "weak_topics": weak[:3],
        "recent": recent,
        "recommended_topic": weak[0]["topic"] if weak else "Percentages",
    }


def save_hackathon_profile(user_id, data):
    connection = create_connection()
    cursor = connection.cursor()
    cursor.execute(
        """
        INSERT INTO hackathon_profiles(
            user_id, name, college, skills_json, languages_json, preferred_role,
            experience_level, availability, interests_json, updated_at
        )
        VALUES(?,?,?,?,?,?,?,?,?,CURRENT_TIMESTAMP)
        ON CONFLICT(user_id) DO UPDATE SET
            name=excluded.name,
            college=excluded.college,
            skills_json=excluded.skills_json,
            languages_json=excluded.languages_json,
            preferred_role=excluded.preferred_role,
            experience_level=excluded.experience_level,
            availability=excluded.availability,
            interests_json=excluded.interests_json,
            updated_at=CURRENT_TIMESTAMP
        """,
        (
            user_id,
            data.get("name"),
            data.get("college"),
            _dumps(_as_list(data.get("skills"))),
            _dumps(_as_list(data.get("languages"))),
            data.get("preferred_role"),
            data.get("experience_level"),
            data.get("availability"),
            _dumps(_as_list(data.get("interests"))),
        ),
    )
    connection.commit()
    connection.close()
    return award_xp(user_id, "hackathon_profile", 35, "Updated hackathon profile")


def _compatibility(base, candidate, complementary=False):
    base_skills = set(base.get("skills", []))
    candidate_skills = set(candidate.get("skills", []))
    overlap = len(base_skills & candidate_skills)
    complement = len(candidate_skills - base_skills)
    shared_context = 0
    for field in ("college", "availability", "experience_level", "learning_style", "study_time"):
        if base.get(field) and base.get(field) == candidate.get(field):
            shared_context += 1
    raw = 45 + overlap * 10 + shared_context * 8
    if complementary:
        raw += min(30, complement * 8)
    return min(98, max(40, raw))


def get_hackathon_matches(user_id):
    connection = create_connection()
    cursor = connection.cursor()
    cursor.execute("SELECT user_id, name, college, skills_json, languages_json, preferred_role, experience_level, availability, interests_json FROM hackathon_profiles")
    profiles = [
        {
            "user_id": row[0],
            "name": row[1],
            "college": row[2],
            "skills": _loads(row[3], []),
            "languages": _loads(row[4], []),
            "preferred_role": row[5],
            "experience_level": row[6],
            "availability": row[7],
            "interests": _loads(row[8], []),
        }
        for row in cursor.fetchall()
    ]
    connection.close()
    base = next((profile for profile in profiles if profile["user_id"] == user_id), None)
    if not base:
        return []
    matches = []
    for profile in profiles:
        if profile["user_id"] == user_id:
            continue
        matches.append({**profile, "compatibility": _compatibility(base, profile, complementary=True)})
    return sorted(matches, key=lambda item: item["compatibility"], reverse=True)[:8]


def create_hackathon_project(user_id, data):
    title = (data.get("title") or "").strip()
    if not title:
        raise ValueError("Project title is required.")
    checklist = [
        {"label": "Problem statement locked", "done": bool(data.get("problem_statement"))},
        {"label": "MVP scope defined", "done": False},
        {"label": "Pitch outline ready", "done": False},
        {"label": "Demo checklist reviewed", "done": False},
    ]
    connection = create_connection()
    cursor = connection.cursor()
    cursor.execute(
        """
        INSERT INTO hackathon_projects(user_id, title, problem_statement, checklist_json)
        VALUES(?,?,?,?)
        """,
        (user_id, title, data.get("problem_statement"), json.dumps(checklist)),
    )
    project_id = cursor.lastrowid
    connection.commit()
    connection.close()
    xp_result = award_xp(user_id, "hackathon_project", 50, f"Created hackathon workspace: {title}")
    return {"project_id": project_id, "xp": xp_result}


def list_hackathon_projects(user_id):
    connection = create_connection()
    cursor = connection.cursor()
    cursor.execute(
        """
        SELECT id, title, problem_statement, stage, progress, checklist_json, created_at
        FROM hackathon_projects
        WHERE user_id = ?
        ORDER BY id DESC
        """,
        (user_id,),
    )
    projects = [
        {
            "id": row[0],
            "title": row[1],
            "problem_statement": row[2],
            "stage": row[3],
            "progress": row[4],
            "checklist": _loads(row[5], []),
            "created_at": row[6],
        }
        for row in cursor.fetchall()
    ]
    connection.close()
    return projects


def scan_project(user_id, payload):
    text = " ".join(str(payload.get(field, "")) for field in ("title", "problem_statement", "description", "features", "technologies", "architecture", "dataset", "model", "deployment"))
    lower = text.lower()
    evidence = sum(bool(payload.get(field)) for field in ("github_url", "demo_url", "architecture", "deployment", "features"))
    buzzwords = sum(word in lower for word in ("ai-powered", "revolutionary", "blockchain", "next-gen", "fully automated"))
    implementation = min(100, 35 + evidence * 11 + (15 if len(text) > 450 else 0))
    technical_depth = min(100, 40 + (15 if payload.get("architecture") else 0) + (10 if payload.get("technologies") else 0) + (10 if payload.get("github_url") else 0))
    innovation = min(100, 55 + (10 if payload.get("dataset") else 0) + (10 if payload.get("model") else 0) - buzzwords * 4)
    feasibility = max(25, min(100, 78 - buzzwords * 7 + evidence * 4))
    demo = 80 if payload.get("demo_url") else 42
    docs = 78 if payload.get("github_url") else 45
    ai_auth = 72 if payload.get("model") or payload.get("dataset") else 52
    resume_value = round((technical_depth + implementation + innovation) / 3)
    overall = round((technical_depth + innovation + feasibility + implementation + ai_auth + resume_value + demo + docs) / 8)
    issues = []
    if buzzwords:
        issues.append("Description contains buzzword-heavy claims. Replace them with measurable implementation details.")
    if not payload.get("github_url"):
        issues.append("GitHub evidence is missing. Add a repository with README, setup steps, screenshots, and architecture notes.")
    if not payload.get("demo_url"):
        issues.append("Demo URL is missing. A hosted demo or recorded walkthrough improves credibility.")
    if not payload.get("architecture"):
        issues.append("Architecture details are thin. Explain modules, data flow, APIs, and deployment boundaries.")
    if not payload.get("deployment"):
        issues.append("Deployment details are missing. Add hosting, environment, and release notes.")
    recommendations = [
        "Add measurable results such as latency, accuracy, dataset size, user flows, or test coverage.",
        "Document what is implemented today versus what is planned.",
        "Include screenshots, demo credentials if safe, and a clear local setup guide.",
    ]
    result = {
        "overall": overall,
        "scores": {
            "technical_depth": technical_depth,
            "innovation": innovation,
            "feasibility": feasibility,
            "implementation": implementation,
            "ai_authenticity": ai_auth,
            "resume_value": resume_value,
            "demo_readiness": demo,
            "documentation": docs,
        },
        "issues": issues,
        "recommendations": recommendations,
    }
    connection = create_connection()
    cursor = connection.cursor()
    cursor.execute(
        """
        INSERT INTO project_credibility_scans(user_id, title, payload_json, result_json, score)
        VALUES(?,?,?,?,?)
        """,
        (user_id, payload.get("title") or "Untitled Project", json.dumps(payload), json.dumps(result), overall),
    )
    scan_id = cursor.lastrowid
    connection.commit()
    connection.close()
    xp_result = award_xp(user_id, "project_scan", 45, f"Scanned project credibility: {payload.get('title') or 'Untitled Project'}")
    return {"scan_id": scan_id, "result": result, "xp": xp_result}


def save_study_profile(user_id, data):
    connection = create_connection()
    cursor = connection.cursor()
    cursor.execute(
        """
        INSERT INTO study_profiles(
            user_id, subjects_json, skills_json, goals_json, study_time, learning_style,
            current_level, target_level, college, language, preference, availability, updated_at
        )
        VALUES(?,?,?,?,?,?,?,?,?,?,?,?,CURRENT_TIMESTAMP)
        ON CONFLICT(user_id) DO UPDATE SET
            subjects_json=excluded.subjects_json,
            skills_json=excluded.skills_json,
            goals_json=excluded.goals_json,
            study_time=excluded.study_time,
            learning_style=excluded.learning_style,
            current_level=excluded.current_level,
            target_level=excluded.target_level,
            college=excluded.college,
            language=excluded.language,
            preference=excluded.preference,
            availability=excluded.availability,
            updated_at=CURRENT_TIMESTAMP
        """,
        (
            user_id,
            _dumps(_as_list(data.get("subjects"))),
            _dumps(_as_list(data.get("skills"))),
            _dumps(_as_list(data.get("goals"))),
            data.get("study_time"),
            data.get("learning_style"),
            data.get("current_level"),
            data.get("target_level"),
            data.get("college"),
            data.get("language"),
            data.get("preference"),
            data.get("availability"),
        ),
    )
    connection.commit()
    connection.close()
    return award_xp(user_id, "study_profile", 35, "Updated study buddy profile")


def get_study_matches(user_id):
    connection = create_connection()
    cursor = connection.cursor()
    cursor.execute(
        """
        SELECT sp.user_id, u.name, sp.subjects_json, sp.skills_json, sp.goals_json, sp.study_time,
               sp.learning_style, sp.current_level, sp.target_level, sp.college, sp.language,
               sp.preference, sp.availability
        FROM study_profiles sp
        JOIN users u ON u.id = sp.user_id
        """
    )
    profiles = [
        {
            "user_id": row[0],
            "name": row[1],
            "subjects": _loads(row[2], []),
            "skills": _loads(row[3], []),
            "goals": _loads(row[4], []),
            "study_time": row[5],
            "learning_style": row[6],
            "current_level": row[7],
            "target_level": row[8],
            "college": row[9],
            "language": row[10],
            "preference": row[11],
            "availability": row[12],
        }
        for row in cursor.fetchall()
    ]
    connection.close()
    base = next((profile for profile in profiles if profile["user_id"] == user_id), None)
    if not base:
        return []
    matches = []
    for profile in profiles:
        if profile["user_id"] == user_id:
            continue
        profile_for_score = {**profile, "skills": profile["subjects"] + profile["skills"]}
        base_for_score = {**base, "skills": base["subjects"] + base["skills"]}
        matches.append({**profile, "compatibility": _compatibility(base_for_score, profile_for_score)})
    return sorted(matches, key=lambda item: item["compatibility"], reverse=True)[:8]


def send_study_connection(user_id, receiver_id):
    if user_id == receiver_id:
        raise ValueError("You cannot connect with yourself.")
    connection = create_connection()
    cursor = connection.cursor()
    cursor.execute(
        """
        INSERT OR IGNORE INTO study_connections(requester_id, receiver_id, status)
        VALUES(?,?,?)
        """,
        (user_id, receiver_id, "pending"),
    )
    connection.commit()
    connection.close()
    xp_result = award_xp(user_id, "study_connection", 25, "Sent a study buddy request")
    return {"success": True, "xp": xp_result}


def get_career_summary(user_id):
    xp = get_xp_profile(user_id)
    aptitude = get_aptitude_dashboard(user_id)
    projects = list_hackathon_projects(user_id)
    hackathon_matches = get_hackathon_matches(user_id)
    study_matches = get_study_matches(user_id)
    connection = create_connection()
    cursor = connection.cursor()
    cursor.execute(
        "SELECT COALESCE(MAX(score), 0), COUNT(*) FROM project_credibility_scans WHERE user_id = ?",
        (user_id,),
    )
    credibility_score, scan_count = cursor.fetchone()
    connection.close()
    return {
        "xp": xp,
        "aptitude": aptitude,
        "hackathon": {
            "active_projects": len(projects),
            "matches": len(hackathon_matches),
        },
        "project_scanner": {
            "best_score": credibility_score or 0,
            "scan_count": scan_count or 0,
        },
        "study_buddy": {
            "matches": len(study_matches),
        },
    }
