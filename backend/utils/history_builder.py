def build_history(history):

    conversation = []

    for msg in history:

        role = msg.get("role", "user")

        content = msg.get("content", "")

        conversation.append(
            f"{role.upper()}: {content}"
        )

    return "\n".join(conversation)
