from database.database import create_connection


def get_dashboard_stats(user_id):

    connection = create_connection()
    cursor = connection.cursor()

    # Latest ATS Score
    cursor.execute("""
        SELECT ats_score
        FROM resumes
        WHERE user_id = ?
        ORDER BY id DESC
        LIMIT 1
    """, (user_id,))

    ats = cursor.fetchone()

    latest_ats = ats[0] if ats else 0

    # Resume Count
    cursor.execute("""
        SELECT COUNT(*)
        FROM resumes
        WHERE user_id = ?
    """, (user_id,))

    resume_count = cursor.fetchone()[0]

    # Interview Count
    try:
        cursor.execute("""
            SELECT COUNT(*)
            FROM interviews
            WHERE user_id = ?
        """, (user_id,))

        interview_count = cursor.fetchone()[0]

    except Exception:
        interview_count = 0

    connection.close()

    return {
        "latest_ats_score": latest_ats,
        "resume_count": resume_count,
        "interview_count": interview_count,
        "latest_job_match": 0
    }