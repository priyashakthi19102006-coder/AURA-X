from flask import Blueprint, request, jsonify

from services.ai_service import (
    generate_reply,
    generate_title,
)
from services.conversation_service import (
    create_conversation,
    get_conversations,
    save_message,
    get_ai_messages,
    update_conversation_title,
)

chat = Blueprint("chat", __name__)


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


@chat.route("/messages/<int:conversation_id>", methods=["GET"])
def messages(conversation_id):

    message_list = get_ai_messages(conversation_id)

    formatted_messages = []
    current_user_message = None

    for message in message_list:

        if message["role"] == "user":
            current_user_message = message["content"]

        elif message["role"] == "assistant" and current_user_message is not None:

            formatted_messages.append({
                "user": current_user_message,
                "ai": message["content"]
            })

            current_user_message = None

    return jsonify({
        "success": True,
        "messages": formatted_messages
    })


@chat.route("/chat", methods=["POST"])
def ai_chat():

    data = request.get_json()

    conversation_id = data.get("conversation_id")
    message = data.get("message", "").strip()

    if not conversation_id:
        return jsonify({
            "success": False,
            "message": "Conversation ID is required."
        }), 400

    if not message:
        return jsonify({
            "success": False,
            "message": "Message cannot be empty."
        }), 400

    # Save user's message
    save_message(
        conversation_id,
        "user",
        message
    )

    # Automatically rename "New Chat" using the first message
    conversation_list = get_conversations(data.get("user_id"))

    current_conversation = next(
        (
            conversation
            for conversation in conversation_list
            if conversation[0] == conversation_id
        ),
        None,
    )

    if current_conversation and current_conversation[1] == "New Chat":

        title = generate_title(message)

        update_conversation_title(
            conversation_id,
            title
        )

    # Load complete conversation history from SQLite
    messages = get_ai_messages(conversation_id)

    # Generate AI reply
    reply = generate_reply(messages)

    # Save AI reply
    save_message(
        conversation_id,
        "assistant",
        reply
    )

    return jsonify({
        "success": True,
        "reply": reply
    })