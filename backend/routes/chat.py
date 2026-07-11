from flask import Blueprint, request, jsonify
from services.ai_service import generate_reply
from services.conversation_service import (
    create_conversation,
    get_conversations,
    save_message,
)

chat = Blueprint("chat", __name__)

conversation_history = []


@chat.route("/conversation", methods=["POST"])
def new_conversation():

    data = request.get_json()

    user_id = data.get("user_id")
    title = data.get("title", "New Chat")

    conversation_id = create_conversation(
        user_id,
        title
    )

    return jsonify({
        "success": True,
        "conversation_id": conversation_id
    })


@chat.route("/conversations/<int:user_id>", methods=["GET"])
def conversations(user_id):

    conversation_list = get_conversations(user_id)

    return jsonify({
        "success": True,
        "conversations": [
            {
                "id": conversation[0],
                "title": conversation[1]
            }
            for conversation in conversation_list
        ]
    })


@chat.route("/chat", methods=["POST"])
def ai_chat():

    global conversation_history

    data = request.get_json()

    conversation_id = data.get("conversation_id")
    message = data.get("message", "")

    conversation_history.append({
        "role": "user",
        "content": message
    })

    save_message(
        conversation_id,
        "user",
        message
    )

    reply = generate_reply(conversation_history)

    conversation_history.append({
        "role": "assistant",
        "content": reply
    })

    save_message(
        conversation_id,
        "assistant",
        reply
    )

    return jsonify({
        "success": True,
        "reply": reply
    })