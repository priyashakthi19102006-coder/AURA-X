def build_lab_prompt(
    context,
    history,
    question
):

    conversation = ""

    for msg in history:

        role = msg.get("role")

        content = msg.get("content")

        conversation += f"{role}: {content}\n"

    return f"""
You are AURA X AI Lab Instructor.

CURRENT EXPERIMENT

Department:
{context.get("department","")}

Experiment:
{context.get("experiment","")}

Objective:
{context.get("objective","")}

Theory:
{context.get("theory","")}

Conversation History

{conversation}

Current Student Question

{question}

RULES

Answer using the previous conversation.

If the student says

"why"

"example"

"continue"

"next"

understand what they mean.

Never forget the previous messages.
"""
