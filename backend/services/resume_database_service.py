from database.database import create_connection


def save_resume(user_id, resume_text, analysis=None, ats_score=None):

    connection = create_connection()
    cursor = connection.cursor()

    cursor.execute(
        """
        INSERT INTO resumes(
            user_id,
            resume_text,
            analysis,
            ats_score
        )
        VALUES(?,?,?,?)
        """,
        (
            user_id,
            resume_text,
            analysis,
            ats_score
        )
    )

    connection.commit()
    connection.close()


def get_latest_resume(user_id):

    connection = create_connection()
    cursor = connection.cursor()

    cursor.execute(
        """
        SELECT resume_text
        FROM resumes

        WHERE user_id=?

        ORDER BY id DESC

        LIMIT 1
        """,
        (user_id,)
    )

    resume = cursor.fetchone()

    connection.close()

    if resume:
        return resume[0]

    return None


def get_resume_history(user_id):

    connection = create_connection()
    cursor = connection.cursor()

    cursor.execute(
        """
        SELECT
            id,
            ats_score,
            uploaded_at
        FROM resumes

        WHERE user_id = ?

        ORDER BY uploaded_at DESC
        """,
        (user_id,)
    )

    resumes = cursor.fetchall()

    connection.close()

    return resumes


def get_resume_by_id(resume_id):

    connection = create_connection()
    cursor = connection.cursor()

    cursor.execute(
        """
        SELECT
            id,
            ats_score,
            analysis,
            uploaded_at
        FROM resumes

        WHERE id = ?
        """,
        (resume_id,)
    )

    resume = cursor.fetchone()

    connection.close()

    return resume


def delete_resume(resume_id):

    connection = create_connection()
    cursor = connection.cursor()

    cursor.execute(
        """
        DELETE FROM resumes
        WHERE id = ?
        """,
        (resume_id,)
    )

    connection.commit()
    connection.close()
