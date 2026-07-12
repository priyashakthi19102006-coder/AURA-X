from database.database import create_connection


def create_conversation(user_id, title):

    connection = create_connection()
    cursor = connection.cursor()

    cursor.execute(
        """
        INSERT INTO conversations(user_id, title)
        VALUES(?, ?)
        """,
        (user_id, title)
    )

    connection.commit()

    conversation_id = cursor.lastrowid

    connection.close()

    return conversation_id


def get_conversations(user_id):

    connection = create_connection()
    cursor = connection.cursor()

    cursor.execute(
        """
        SELECT id, title
        FROM conversations
        WHERE user_id = ?
        ORDER BY id DESC
        """,
        (user_id,)
    )

    conversations = cursor.fetchall()

    connection.close()

    return conversations


def save_message(conversation_id, role, content):

    connection = create_connection()
    cursor = connection.cursor()

    cursor.execute(
        """
        INSERT INTO messages(conversation_id, role, content)
        VALUES(?,?,?)
        """,
        (
            conversation_id,
            role,
            content
        )
    )

    connection.commit()

    connection.close()


def get_messages(conversation_id):

    connection = create_connection()
    cursor = connection.cursor()

    cursor.execute(
        """
        SELECT role, content
        FROM messages
        WHERE conversation_id = ?
        ORDER BY id ASC
        """,
        (conversation_id,)
    )

    messages = cursor.fetchall()

    connection.close()

    return messages
def get_ai_messages(conversation_id):

    connection = create_connection()
    cursor = connection.cursor()

    cursor.execute(
        """
        SELECT role, content
        FROM messages
        WHERE conversation_id = ?
        ORDER BY id ASC
        """,
        (conversation_id,)
    )

    messages = [
        {
            "role": role,
            "content": content
        }
        for role, content in cursor.fetchall()
    ]

    connection.close()

    return messages
def update_conversation_title(conversation_id, title):

    connection = create_connection()
    cursor = connection.cursor()

    cursor.execute(
        """
        UPDATE conversations
        SET title = ?
        WHERE id = ?
        """,
        (title, conversation_id)
    )

    connection.commit()
    connection.close()
def rename_conversation(conversation_id, new_title):

    connection = create_connection()
    cursor = connection.cursor()

    cursor.execute(
        """
        UPDATE conversations
        SET title = ?
        WHERE id = ?
        """,
        (new_title, conversation_id)
    )

    connection.commit()
    connection.close()


def delete_conversation(conversation_id):

    connection = create_connection()
    cursor = connection.cursor()

    # Delete messages first
    cursor.execute(
        """
        DELETE FROM messages
        WHERE conversation_id = ?
        """,
        (conversation_id,)
    )

    # Delete conversation
    cursor.execute(
        """
        DELETE FROM conversations
        WHERE id = ?
        """,
        (conversation_id,)
    )

    connection.commit()
    connection.close()