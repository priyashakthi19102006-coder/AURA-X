from database.database import (
    create_virtual_lab_instructor_experiment,
    delete_virtual_lab_instructor_experiment,
    get_virtual_lab_student_reports,
    get_virtual_lab_student_analytics,
    list_virtual_lab_instructor_experiments,
    save_virtual_lab_quiz_attempt,
    save_viva_attempt,
    update_virtual_lab_instructor_experiment,
)


def save_viva_response(question, answer, score):
    save_viva_attempt(question, answer, score)


def save_quiz_score(
    user_id,
    experiment_id,
    experiment_title,
    score,
    total_questions,
    percentage
):
    return save_virtual_lab_quiz_attempt(
        user_id,
        experiment_id,
        experiment_title,
        score,
        total_questions,
        percentage
    )


def list_instructor_experiments():
    return list_virtual_lab_instructor_experiments()


def create_instructor_experiment(
    department,
    slug,
    title,
    difficulty,
    duration,
    experiment_json
):
    return create_virtual_lab_instructor_experiment(
        department,
        slug,
        title,
        difficulty,
        duration,
        experiment_json
    )


def update_instructor_experiment(
    experiment_id,
    department,
    slug,
    title,
    difficulty,
    duration,
    experiment_json
):
    return update_virtual_lab_instructor_experiment(
        experiment_id,
        department,
        slug,
        title,
        difficulty,
        duration,
        experiment_json
    )


def delete_instructor_experiment(experiment_id):
    return delete_virtual_lab_instructor_experiment(experiment_id)


def get_student_reports():
    return get_virtual_lab_student_reports()


def get_student_analytics(user_id=None):
    return get_virtual_lab_student_analytics(user_id)
