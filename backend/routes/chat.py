from flask import Blueprint, request, jsonify
from services.ai_service import generate_reply

chat = Blueprint("chat", __name__)

conversation_history = []


@chat.route("/chat", methods=["POST"])
def ai_chat():

    global conversation_history

    data = request.get_json()
    message = data.get("message", "")

    conversation_history.append({
        "role": "user",
        "content": message
    })

    reply = generate_reply(conversation_history)

    conversation_history.append({
        "role": "assistant",
        "content": reply
    })

    return jsonify({
        "success": True,
        "reply": reply
    })