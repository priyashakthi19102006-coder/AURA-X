from database.database import create_connection


def save_interview(
    user_id,
    company,
    interview_type,
    difficulty,
    score,
    report
):

    connection = create_connection()
    cursor = connection.cursor()

    cursor.execute(
        """
        INSERT INTO interviews(

            user_id,
            company,
            interview_type,
            difficulty,
            score,
            report

        )

        VALUES(?,?,?,?,?,?)
        """,
        (
            user_id,
            company,
            interview_type,
            difficulty,
            score,
            report
        )
    )

    connection.commit()
    connection.close()


def get_interview_history(user_id):

    connection = create_connection()
    cursor = connection.cursor()

    cursor.execute(
        """
        SELECT

            id,
            company,
            interview_type,
            difficulty,
            score,
            created_at

        FROM interviews

        WHERE user_id=?

        ORDER BY id DESC
        """,
        (user_id,)
    )

    history = cursor.fetchall()

    connection.close()

    return history


def get_latest_interview(user_id):

    connection = create_connection()
    cursor = connection.cursor()

    cursor.execute(
        """
        SELECT

            id,
            company,
            interview_type,
            difficulty,
            score,
            report,
            created_at

        FROM interviews

        WHERE user_id=?

        ORDER BY id DESC

        LIMIT 1
        """,
        (user_id,)
    )

    interview = cursor.fetchone()

    connection.close()

    return interview