from flask import Blueprint, request, jsonify
from utils.prompt_builder import build_lab_prompt

from services.ai_service import (
    generate_experiment_reply,
    generate_reply,
    generate_title,
)

from services.conversation_service import (
    create_conversation,
    get_conversations,
    save_message,
    get_ai_messages,
    update_conversation_title,
    rename_conversation,
    delete_conversation,
)

chat = Blueprint("chat", __name__)


# ----------------------------------------
# Create New Conversation
# ----------------------------------------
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


# ----------------------------------------
# Rename Conversation
# ----------------------------------------
@chat.route("/conversation/<int:conversation_id>", methods=["PUT"])
def rename_chat(conversation_id):

    data = request.get_json()

    new_title = data.get("title", "").strip()

    if not new_title:
        return jsonify({
            "success": False,
            "message": "Title cannot be empty."
        }), 400

    rename_conversation(
        conversation_id,
        new_title
    )

    return jsonify({
        "success": True,
        "message": "Conversation renamed successfully."
    })


# ----------------------------------------
# Delete Conversation
# ----------------------------------------
@chat.route("/conversation/<int:conversation_id>", methods=["DELETE"])
def delete_chat(conversation_id):

    delete_conversation(conversation_id)

    return jsonify({
        "success": True,
        "message": "Conversation deleted."
    })


# ----------------------------------------
# Get All Conversations
# ----------------------------------------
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


# ----------------------------------------
# Get Messages
# ----------------------------------------
@chat.route("/messages/<int:conversation_id>", methods=["GET"])
def messages(conversation_id):

    message_list = get_ai_messages(conversation_id)

    formatted_messages = []
    current_user_message = None

    for message in message_list:

        if message["role"] == "user":
            current_user_message = message["content"]

        elif (
            message["role"] == "assistant"
            and current_user_message is not None
        ):

            formatted_messages.append({
                "user": current_user_message,
                "ai": message["content"]
            })

            current_user_message = None

    return jsonify({
        "success": True,
        "messages": formatted_messages
    })


# ----------------------------------------
# AI Chat
# ----------------------------------------
@chat.route("/chat", methods=["POST"])
def ai_chat():

    data = request.get_json()

    conversation_id = data.get("conversation_id")
    user_id = data.get("user_id")
    message = data.get("message", "")
    context = data.get("context", {})
    history = data.get("history", [])

    if not message.strip():
        return jsonify({
            "success": False,
            "message": "Message cannot be empty."
        }), 400

    if not conversation_id:
        question = data.get("message", "")
        prompt = build_lab_prompt(
            context,
            history,
            question
        )

        reply = generate_experiment_reply(
            prompt
        )

        return jsonify({
            "success": True,
            "reply": reply,
            "response": reply
        })

    # Save user's message
    save_message(
        conversation_id,
        "user",
        message.strip()
    )

    # Rename "New Chat" automatically
    conversation_list = get_conversations(user_id)

    current_conversation = next(
        (
            conversation
            for conversation in conversation_list
            if conversation[0] == conversation_id
        ),
        None,
    )

    if (
        current_conversation
        and current_conversation[1] == "New Chat"
    ):

        title = generate_title(message.strip())

        update_conversation_title(
            conversation_id,
            title
        )

    # Load full conversation history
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
