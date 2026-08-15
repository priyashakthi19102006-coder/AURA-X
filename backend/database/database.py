import sqlite3

DATABASE_NAME = "database/aurax.db"


def create_connection():
    connection = sqlite3.connect(DATABASE_NAME)
    return connection


def create_users_table():

    connection = create_connection()
    cursor = connection.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS users(

            id INTEGER PRIMARY KEY AUTOINCREMENT,

            name TEXT NOT NULL,

            email TEXT UNIQUE NOT NULL,

            password TEXT NOT NULL

        )
    """)

    connection.commit()
    connection.close()


def create_chat_table():

    connection = create_connection()
    cursor = connection.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS chat_history(

            id INTEGER PRIMARY KEY AUTOINCREMENT,

            user_id INTEGER NOT NULL,

            role TEXT NOT NULL,

            message TEXT NOT NULL,

            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

            FOREIGN KEY(user_id) REFERENCES users(id)

        )
    """)

    connection.commit()
    connection.close()


def create_conversations_table():

    connection = create_connection()
    cursor = connection.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS conversations(

            id INTEGER PRIMARY KEY AUTOINCREMENT,

            user_id INTEGER NOT NULL,

            title TEXT NOT NULL,

            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

            FOREIGN KEY(user_id) REFERENCES users(id)

        )
    """)

    connection.commit()
    connection.close()


def create_messages_table():

    connection = create_connection()
    cursor = connection.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS messages(

            id INTEGER PRIMARY KEY AUTOINCREMENT,

            conversation_id INTEGER NOT NULL,

            role TEXT NOT NULL,

            content TEXT NOT NULL,

            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

            FOREIGN KEY(conversation_id) REFERENCES conversations(id)

        )
    """)
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS resumes (

            id INTEGER PRIMARY KEY AUTOINCREMENT,

            user_id INTEGER NOT NULL,

            resume_text TEXT NOT NULL,

            uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

            FOREIGN KEY(user_id) REFERENCES users(id)

        )
    """)

    connection.commit()
    connection.close()


def update_resume_table():

    connection = create_connection()
    cursor = connection.cursor()

    try:
        cursor.execute("""
            ALTER TABLE resumes
            ADD COLUMN analysis TEXT
        """)
    except sqlite3.OperationalError:
        pass

    try:
        cursor.execute("""
            ALTER TABLE resumes
            ADD COLUMN ats_score INTEGER
        """)
    except sqlite3.OperationalError:
        pass

    connection.commit()
    connection.close()


def create_interviews_table():

    connection = create_connection()
    cursor = connection.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS interviews(

            id INTEGER PRIMARY KEY AUTOINCREMENT,

            user_id INTEGER NOT NULL,

            company TEXT,

            interview_type TEXT,

            difficulty TEXT,

            score REAL,

            report TEXT,

            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

            FOREIGN KEY(user_id) REFERENCES users(id)

        )
    """)

    connection.commit()
    connection.close()


def create_learning_roadmaps_table():

    conn = create_connection()
    cursor = conn.cursor()

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS learning_roadmaps(

        id INTEGER PRIMARY KEY AUTOINCREMENT,

        user_id INTEGER NOT NULL,

        goal TEXT,

        level TEXT,

        study_time TEXT,

        roadmap_json TEXT,

        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    conn.commit()
    conn.close()


def create_learning_progress_table():

    conn = create_connection()
    cursor = conn.cursor()

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS learning_progress(

        id INTEGER PRIMARY KEY AUTOINCREMENT,

        user_id INTEGER NOT NULL,

        roadmap_id INTEGER NOT NULL,

        stage_index INTEGER DEFAULT 0,

        topic_index INTEGER DEFAULT 0,

        completed_topics TEXT DEFAULT '[]',

        completed_stages TEXT DEFAULT '[]',

        progress INTEGER DEFAULT 0,

        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    conn.commit()
    conn.close()


def create_quiz_tables():

    conn = create_connection()
    cursor = conn.cursor()

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS quizzes(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        lesson TEXT,
        difficulty TEXT,
        quiz_json TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS quiz_attempts(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        quiz_id INTEGER,
        user_id INTEGER,
        score INTEGER,
        total_questions INTEGER,
        attempted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    conn.commit()
    conn.close()


def create_playground_tables():
    conn = create_connection()
    cursor = conn.cursor()
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS playground_solutions(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        language TEXT NOT NULL,
        code TEXT NOT NULL,
        output TEXT,
        challenge_id TEXT,
        difficulty TEXT,
        passed INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    # These columns are intentionally additive so existing saved playground
    # solutions remain readable as the feature grows from static to AI-generated
    # challenges.
    for column, definition in (
        ("challenge_json", "TEXT"),
        ("submitted_code", "TEXT"),
        ("score", "INTEGER"),
        ("feedback_json", "TEXT"),
        ("submitted_at", "TIMESTAMP"),
    ):
        try:
            cursor.execute(
                f"ALTER TABLE playground_solutions ADD COLUMN {column} {definition}"
            )
        except sqlite3.OperationalError:
            pass
    conn.commit()
    conn.close()


def create_viva_attempts_table():

    connection = create_connection()
    cursor = connection.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS viva_attempts(

            id INTEGER PRIMARY KEY AUTOINCREMENT,

            question TEXT NOT NULL,

            answer TEXT NOT NULL,

            score REAL NOT NULL,

            timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP

        )
    """)

    connection.commit()
    connection.close()


def get_user_by_email(email):
    connection = create_connection()
    cursor = connection.cursor()
    cursor.execute(
        "SELECT * FROM users WHERE email = ?",
        (email,)
    )
    user = cursor.fetchone()
    connection.close()
    return user


def save_chat_message(user_id, role, message):

    connection = create_connection()
    cursor = connection.cursor()

    cursor.execute(
        """
        INSERT INTO chat_history(user_id, role, message)
        VALUES(?,?,?)
        """,
        (user_id, role, message)
    )

    connection.commit()
    connection.close()


def get_chat_history(user_id):

    connection = create_connection()
    cursor = connection.cursor()

    cursor.execute(
        """
        SELECT role, message
        FROM chat_history
        WHERE user_id = ?
        ORDER BY id ASC
        """,
        (user_id,)
    )

    history = cursor.fetchall()

    connection.close()

    return history


def save_viva_attempt(question, answer, score):

    connection = create_connection()
    cursor = connection.cursor()

    cursor.execute(
        """
        INSERT INTO viva_attempts(
            question,
            answer,
            score
        )
        VALUES(?,?,?)
        """,
        (question, answer, score)
    )

    connection.commit()
    connection.close()


def create_virtual_lab_instructor_tables():

    connection = create_connection()
    cursor = connection.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS virtual_lab_experiments(
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            department TEXT NOT NULL,
            slug TEXT UNIQUE NOT NULL,
            title TEXT NOT NULL,
            difficulty TEXT,
            duration TEXT,
            experiment_json TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS virtual_lab_quiz_attempts(
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            experiment_id TEXT NOT NULL,
            experiment_title TEXT NOT NULL,
            score INTEGER NOT NULL,
            total_questions INTEGER NOT NULL,
            percentage INTEGER NOT NULL,
            attempted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    connection.commit()
    connection.close()


def create_dbms_lab_security_tables():
    connection = create_connection()
    cursor = connection.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS dbms_test_sessions(
            id TEXT PRIMARY KEY,
            user_id INTEGER NOT NULL,
            experiment_id TEXT NOT NULL,
            experiment_title TEXT NOT NULL,
            started_at REAL NOT NULL,
            expires_at REAL,
            duration_seconds INTEGER NOT NULL,
            status TEXT NOT NULL DEFAULT 'active',
            current_question TEXT,
            question_order TEXT,
            answers_json TEXT,
            violations INTEGER DEFAULT 0,
            mcq_score INTEGER DEFAULT 0,
            coding_score INTEGER DEFAULT 0,
            score INTEGER,
            invalidated INTEGER DEFAULT 0,
            submitted_at REAL
        )
    """)

    for column, definition in (
        ("expires_at", "REAL"),
        ("current_question", "TEXT"),
        ("question_order", "TEXT"),
        ("answers_json", "TEXT"),
        ("violations", "INTEGER DEFAULT 0"),
        ("mcq_score", "INTEGER DEFAULT 0"),
        ("coding_score", "INTEGER DEFAULT 0"),
    ):
        try:
            cursor.execute(
                f"ALTER TABLE dbms_test_sessions ADD COLUMN {column} {definition}"
            )
        except sqlite3.OperationalError:
            pass

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS dbms_malpractice_events(
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            session_id TEXT NOT NULL,
            user_id INTEGER NOT NULL,
            test_id TEXT NOT NULL,
            question_id TEXT,
            event_type TEXT NOT NULL,
            event_count INTEGER NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS dbms_certificates(
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            certificate_id TEXT UNIQUE NOT NULL,
            user_id INTEGER NOT NULL,
            experiment_id TEXT NOT NULL,
            experiment_title TEXT NOT NULL,
            student_name TEXT NOT NULL,
            score INTEGER NOT NULL,
            issue_date TEXT NOT NULL,
            session_id TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    connection.commit()
    connection.close()


def create_career_universe_tables():
    connection = create_connection()
    cursor = connection.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS aura_xp_profiles(
            user_id INTEGER PRIMARY KEY,
            xp INTEGER DEFAULT 0,
            level INTEGER DEFAULT 1,
            streak INTEGER DEFAULT 0,
            last_activity_date TEXT,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(user_id) REFERENCES users(id)
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS aura_xp_transactions(
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            activity_type TEXT NOT NULL,
            description TEXT,
            xp INTEGER NOT NULL,
            metadata_json TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(user_id) REFERENCES users(id)
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS aura_achievements(
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            code TEXT NOT NULL,
            title TEXT NOT NULL,
            description TEXT,
            unlocked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(user_id, code),
            FOREIGN KEY(user_id) REFERENCES users(id)
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS aptitude_questions(
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            topic TEXT NOT NULL,
            difficulty TEXT NOT NULL,
            question TEXT NOT NULL,
            options_json TEXT NOT NULL,
            answer_index INTEGER NOT NULL,
            explanation TEXT NOT NULL
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS aptitude_attempts(
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            topic TEXT NOT NULL,
            difficulty TEXT NOT NULL,
            score INTEGER NOT NULL,
            total INTEGER NOT NULL,
            accuracy REAL NOT NULL,
            xp_awarded INTEGER NOT NULL,
            answers_json TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(user_id) REFERENCES users(id)
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS hackathon_profiles(
            user_id INTEGER PRIMARY KEY,
            name TEXT,
            college TEXT,
            skills_json TEXT,
            languages_json TEXT,
            preferred_role TEXT,
            experience_level TEXT,
            availability TEXT,
            interests_json TEXT,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(user_id) REFERENCES users(id)
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS hackathon_projects(
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            title TEXT NOT NULL,
            problem_statement TEXT,
            stage TEXT DEFAULT 'Idea',
            progress INTEGER DEFAULT 0,
            checklist_json TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(user_id) REFERENCES users(id)
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS project_credibility_scans(
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            title TEXT NOT NULL,
            payload_json TEXT NOT NULL,
            result_json TEXT NOT NULL,
            score INTEGER NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(user_id) REFERENCES users(id)
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS study_profiles(
            user_id INTEGER PRIMARY KEY,
            subjects_json TEXT,
            skills_json TEXT,
            goals_json TEXT,
            study_time TEXT,
            learning_style TEXT,
            current_level TEXT,
            target_level TEXT,
            college TEXT,
            language TEXT,
            preference TEXT,
            availability TEXT,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(user_id) REFERENCES users(id)
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS study_connections(
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            requester_id INTEGER NOT NULL,
            receiver_id INTEGER NOT NULL,
            status TEXT NOT NULL DEFAULT 'pending',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(requester_id, receiver_id),
            FOREIGN KEY(requester_id) REFERENCES users(id),
            FOREIGN KEY(receiver_id) REFERENCES users(id)
        )
    """)

    cursor.execute("SELECT COUNT(*) FROM aptitude_questions")
    if cursor.fetchone()[0] == 0:
        seed_questions = [
            ("Percentages", "Easy", "A value increases from 80 to 100. What is the percentage increase?", '["20%","25%","30%","40%"]', 1, "The increase is 20. 20/80 x 100 = 25%."),
            ("Profit & Loss", "Easy", "A book is bought for 200 and sold for 250. Find the profit percentage.", '["20%","25%","30%","50%"]', 1, "Profit is 50. 50/200 x 100 = 25%."),
            ("Time & Work", "Medium", "A can finish a task in 12 days and B in 18 days. How many days together?", '["6.2","7.2","8.4","9"]', 1, "Combined rate is 1/12 + 1/18 = 5/36, so time is 36/5 = 7.2 days."),
            ("Probability", "Medium", "One card is drawn from a standard deck. Probability of a king?", '["1/13","1/26","4/13","1/4"]', 0, "There are 4 kings in 52 cards, so 4/52 = 1/13."),
            ("Logical Reasoning", "Easy", "Find the next term: 2, 6, 12, 20, 30, ?", '["36","40","42","44"]', 2, "Differences are 4, 6, 8, 10, so next difference is 12."),
            ("Number Systems", "Hard", "How many integers from 1 to 100 are divisible by 3 or 5?", '["47","46","45","44"]', 0, "Multiples: floor(100/3)+floor(100/5)-floor(100/15)=33+20-6=47."),
            ("Ratios", "Easy", "If A:B = 3:5 and B:C = 10:7, find A:C.", '["3:7","6:7","9:14","15:7"]', 1, "Scale A:B to 6:10, so A:B:C = 6:10:7."),
            ("Averages", "Medium", "Average of five numbers is 24. If one number 30 is removed, new average?", '["21.5","22.5","23","24"]', 1, "Total is 120. Removing 30 leaves 90 across 4 numbers, average 22.5."),
        ]
        cursor.executemany(
            """
            INSERT INTO aptitude_questions(topic, difficulty, question, options_json, answer_index, explanation)
            VALUES(?,?,?,?,?,?)
            """,
            seed_questions
        )

    connection.commit()
    connection.close()


def save_virtual_lab_quiz_attempt(
    user_id,
    experiment_id,
    experiment_title,
    score,
    total_questions,
    percentage
):
    connection = create_connection()
    cursor = connection.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS virtual_lab_quiz_attempts(
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            experiment_id TEXT NOT NULL,
            experiment_title TEXT NOT NULL,
            score INTEGER NOT NULL,
            total_questions INTEGER NOT NULL,
            percentage INTEGER NOT NULL,
            attempted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    cursor.execute(
        """
        INSERT INTO virtual_lab_quiz_attempts(
            user_id,
            experiment_id,
            experiment_title,
            score,
            total_questions,
            percentage
        )
        VALUES(?,?,?,?,?,?)
        """,
        (
            user_id,
            experiment_id,
            experiment_title,
            score,
            total_questions,
            percentage
        )
    )

    attempt_id = cursor.lastrowid
    connection.commit()
    connection.close()

    return attempt_id


def list_virtual_lab_instructor_experiments():
    connection = create_connection()
    cursor = connection.cursor()

    cursor.execute("""
        SELECT
            id,
            department,
            slug,
            title,
            difficulty,
            duration,
            experiment_json,
            created_at,
            updated_at
        FROM virtual_lab_experiments
        ORDER BY updated_at DESC, id DESC
    """)

    rows = cursor.fetchall()
    connection.close()

    return rows


def create_virtual_lab_instructor_experiment(
    department,
    slug,
    title,
    difficulty,
    duration,
    experiment_json
):
    connection = create_connection()
    cursor = connection.cursor()

    cursor.execute(
        """
        INSERT INTO virtual_lab_experiments(
            department,
            slug,
            title,
            difficulty,
            duration,
            experiment_json
        )
        VALUES(?,?,?,?,?,?)
        """,
        (
            department,
            slug,
            title,
            difficulty,
            duration,
            experiment_json
        )
    )

    experiment_id = cursor.lastrowid
    connection.commit()
    connection.close()

    return experiment_id


def update_virtual_lab_instructor_experiment(
    experiment_id,
    department,
    slug,
    title,
    difficulty,
    duration,
    experiment_json
):
    connection = create_connection()
    cursor = connection.cursor()

    cursor.execute(
        """
        UPDATE virtual_lab_experiments
        SET
            department = ?,
            slug = ?,
            title = ?,
            difficulty = ?,
            duration = ?,
            experiment_json = ?,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
        """,
        (
            department,
            slug,
            title,
            difficulty,
            duration,
            experiment_json,
            experiment_id
        )
    )

    updated = cursor.rowcount
    connection.commit()
    connection.close()

    return updated


def delete_virtual_lab_instructor_experiment(experiment_id):
    connection = create_connection()
    cursor = connection.cursor()

    cursor.execute(
        "DELETE FROM virtual_lab_experiments WHERE id = ?",
        (experiment_id,)
    )

    deleted = cursor.rowcount
    connection.commit()
    connection.close()

    return deleted


def get_virtual_lab_student_reports():
    connection = create_connection()
    cursor = connection.cursor()

    cursor.execute("""
        SELECT
            user_id,
            experiment_id,
            experiment_title,
            score,
            total_questions,
            percentage,
            attempted_at
        FROM virtual_lab_quiz_attempts
        ORDER BY attempted_at DESC, id DESC
        LIMIT 25
    """)
    quiz_rows = cursor.fetchall()

    cursor.execute("""
        SELECT
            question,
            answer,
            score,
            timestamp
        FROM viva_attempts
        ORDER BY timestamp DESC, id DESC
        LIMIT 25
    """)
    viva_rows = cursor.fetchall()

    connection.close()

    return {
        "quiz_attempts": quiz_rows,
        "viva_attempts": viva_rows
    }


def get_virtual_lab_student_analytics(user_id=None):
    connection = create_connection()
    cursor = connection.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS virtual_lab_quiz_attempts(
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            experiment_id TEXT NOT NULL,
            experiment_title TEXT NOT NULL,
            score INTEGER NOT NULL,
            total_questions INTEGER NOT NULL,
            percentage INTEGER NOT NULL,
            attempted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    quiz_filter = ""
    quiz_params = ()

    if user_id is not None:
        quiz_filter = "WHERE user_id = ?"
        quiz_params = (user_id,)

    cursor.execute(
        f"""
        SELECT
            COUNT(DISTINCT experiment_id),
            COALESCE(AVG(percentage), 0),
            COUNT(*)
        FROM virtual_lab_quiz_attempts
        {quiz_filter}
        """,
        quiz_params
    )
    completed_experiments, average_quiz_score, quiz_attempt_count = cursor.fetchone()

    cursor.execute("""
        SELECT
            COALESCE(AVG(score), 0),
            COUNT(*)
        FROM viva_attempts
    """)
    average_viva_score, viva_attempt_count = cursor.fetchone()

    cursor.execute(
        f"""
        SELECT
            date(attempted_at) AS activity_date,
            COUNT(*)
        FROM virtual_lab_quiz_attempts
        {quiz_filter}
        GROUP BY date(attempted_at)
        ORDER BY activity_date DESC
        LIMIT 7
        """,
        quiz_params
    )
    quiz_activity = cursor.fetchall()

    cursor.execute("""
        SELECT
            date(timestamp) AS activity_date,
            COUNT(*)
        FROM viva_attempts
        GROUP BY date(timestamp)
        ORDER BY activity_date DESC
        LIMIT 7
    """)
    viva_activity = cursor.fetchall()

    connection.close()

    weekly_activity = {}

    for activity_date, count in quiz_activity:
        weekly_activity[activity_date] = weekly_activity.get(activity_date, 0) + count

    for activity_date, count in viva_activity:
        weekly_activity[activity_date] = weekly_activity.get(activity_date, 0) + count

    activity_items = [
        {
            "date": activity_date,
            "count": weekly_activity[activity_date]
        }
        for activity_date in sorted(weekly_activity.keys())
    ]

    estimated_time_minutes = int((quiz_attempt_count or 0) * 5 + (viva_attempt_count or 0) * 2)

    return {
        "completed_experiments": completed_experiments or 0,
        "average_quiz_score": round(float(average_quiz_score or 0), 1),
        "average_viva_score": round(float(average_viva_score or 0), 1),
        "quiz_attempts": quiz_attempt_count or 0,
        "viva_attempts": viva_attempt_count or 0,
        "time_spent_minutes": estimated_time_minutes,
        "weekly_activity": activity_items
    }
 
 
