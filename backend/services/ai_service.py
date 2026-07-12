import ollama


SYSTEM_PROMPT = """
You are AURA X.

You are an intelligent AI operating system.

Always be:

- Helpful
- Friendly
- Accurate
- Professional
- Concise
"""


def generate_reply(messages):

    response = ollama.chat(
        model="qwen2.5:3b",
        messages=[
            {
                "role": "system",
                "content": SYSTEM_PROMPT
            },
            *messages
        ]
    )

    return response["message"]["content"]
def generate_title(first_message):

    response = ollama.chat(
        model="qwen2.5:3b",
        messages=[
            {
                "role": "system",
                "content": (
                    "Generate a short conversation title "
                    "using at most 4 words. "
                    "Do not use quotes or punctuation."
                )
            },
            {
                "role": "user",
                "content": first_message
            }
        ]
    )

    return response["message"]["content"].strip()