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
 
 
