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
