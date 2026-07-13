from flask import Flask
from flask_cors import CORS

from database.database import (
    create_users_table,
    create_chat_table,
    create_conversations_table,
    create_messages_table,
)
from routes.chat import chat
from routes.auth import auth
from routes.resume import resume


app = Flask(__name__)

create_users_table()
create_chat_table()
create_conversations_table()
create_messages_table()

CORS(app)
app.register_blueprint(auth)
app.register_blueprint(chat)
app.register_blueprint(resume)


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
