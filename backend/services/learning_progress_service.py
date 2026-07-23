import json

from database.database import create_connection


def calculate_progress(completed_topics, total_topics):
    if not total_topics:
        return 0

    return round((len(completed_topics) / total_topics) * 100)


def save_progress(
    user_id,
    roadmap_id,
    stage_index=0,
    topic_index=0,
    completed_topics=None,
    completed_stages=None,
    progress=0
):
    completed_topics = completed_topics or []
    completed_stages = completed_stages or []

    connection = create_connection()
    cursor = connection.cursor()

    cursor.execute(
        """
        SELECT id FROM learning_progress
        WHERE user_id = ? AND roadmap_id = ?
        """,
        (user_id, roadmap_id)
    )
    saved_progress = cursor.fetchone()

    if saved_progress:
        cursor.execute(
            """
            UPDATE learning_progress
            SET stage_index = ?, topic_index = ?, completed_topics = ?,
                completed_stages = ?, progress = ?, updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
            """,
            (
                stage_index,
                topic_index,
                json.dumps(completed_topics),
                json.dumps(completed_stages),
                progress,
                saved_progress[0]
            )
        )
        progress_id = saved_progress[0]
    else:
        cursor.execute(
            """
            INSERT INTO learning_progress(
                user_id, roadmap_id, stage_index, topic_index,
                completed_topics, completed_stages, progress
            )
            VALUES(?,?,?,?,?,?,?)
            """,
            (
                user_id,
                roadmap_id,
                stage_index,
                topic_index,
                json.dumps(completed_topics),
                json.dumps(completed_stages),
                progress
            )
        )
        progress_id = cursor.lastrowid

    connection.commit()
    connection.close()

    return progress_id


def load_progress(user_id, roadmap_id=None):
    connection = create_connection()
    cursor = connection.cursor()

    query = """
        SELECT id, user_id, roadmap_id, stage_index, topic_index,
               completed_topics, completed_stages, progress, updated_at
        FROM learning_progress
        WHERE user_id = ?
    """
    values = [user_id]

    if roadmap_id is not None:
        query += " AND roadmap_id = ?"
        values.append(roadmap_id)

    query += " ORDER BY updated_at DESC"
    cursor.execute(query, values)
    rows = cursor.fetchall()
    connection.close()

    return [
        {
            "id": row[0],
            "user_id": row[1],
            "roadmap_id": row[2],
            "stage_index": row[3],
            "topic_index": row[4],
            "completed_topics": json.loads(row[5]),
            "completed_stages": json.loads(row[6]),
            "progress": row[7],
            "updated_at": row[8]
        }
        for row in rows
    ]


def mark_topic_complete(user_id, roadmap_id, stage_index, topic_index, total_topics):
    saved_progress = load_progress(user_id, roadmap_id)
    progress_data = saved_progress[0] if saved_progress else {}
    completed_topics = progress_data.get("completed_topics", [])
    completed_stages = progress_data.get("completed_stages", [])
    topic_key = f"{stage_index}:{topic_index}"

    if topic_key not in completed_topics:
        completed_topics.append(topic_key)

    progress = calculate_progress(completed_topics, total_topics)
    save_progress(
        user_id,
        roadmap_id,
        stage_index,
        topic_index,
        completed_topics,
        completed_stages,
        progress
    )

    return load_progress(user_id, roadmap_id)[0]


def mark_stage_complete(user_id, roadmap_id, stage_index):
    saved_progress = load_progress(user_id, roadmap_id)
    progress_data = saved_progress[0] if saved_progress else {}
    completed_topics = progress_data.get("completed_topics", [])
    completed_stages = progress_data.get("completed_stages", [])

    if stage_index not in completed_stages:
        completed_stages.append(stage_index)

    save_progress(
        user_id,
        roadmap_id,
        stage_index,
        progress_data.get("topic_index", 0),
        completed_topics,
        completed_stages,
        progress_data.get("progress", 0)
    )

    return load_progress(user_id, roadmap_id)[0]
