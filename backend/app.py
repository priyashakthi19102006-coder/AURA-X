from flask import Flask
from flask_cors import CORS
from routes.cover_letter import cover
from database.database import (
    create_users_table,
    create_chat_table,
    create_conversations_table,
    create_messages_table,
    update_resume_table,
    create_interviews_table,
    create_learning_roadmaps_table,
    create_learning_progress_table,
    create_quiz_tables,
    create_playground_tables,
)
from routes.chat import chat
from routes.auth import auth
from routes.resume import resume
from routes.interview import interview
from routes.job import job
from routes.dashboard import dashboard
from routes.learning import learning
from routes.roadmap import roadmap
from routes.learning_progress import learning_progress
from routes.quiz import quiz
from routes.playground import playground

app = Flask(__name__)

create_users_table()
create_chat_table()
create_conversations_table()
create_messages_table()
update_resume_table()
create_interviews_table()
create_learning_roadmaps_table()
create_learning_progress_table()
create_quiz_tables()
create_playground_tables()
 


CORS(app)
app.register_blueprint(auth)
app.register_blueprint(playground, url_prefix="/playground")
app.register_blueprint(chat)
app.register_blueprint(resume)
app.register_blueprint(interview)
app.register_blueprint(job)
app.register_blueprint(dashboard)
app.register_blueprint(cover)
app.register_blueprint(
    learning,
    url_prefix="/learning"
)
app.register_blueprint(
    roadmap,
    url_prefix="/roadmap"
)
app.register_blueprint(learning_progress)
app.register_blueprint(
    quiz,
    url_prefix="/quiz"
)


@app.route("/")
def home():
    return {
        "project": "AURA X",
        "version": "1.0",
        "status": "Running",
        "message": "Welcome to AURA X Backend"
    }


if __name__ == "__main__":
    app.run(debug=True)
