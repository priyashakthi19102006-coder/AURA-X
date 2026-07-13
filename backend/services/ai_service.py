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


def analyze_resume(resume_text):

    prompt = f"""
You are an expert ATS Resume Reviewer.

Analyze the following resume.

Calculate a realistic ATS score between 0 and 100.

Return ONLY valid JSON.

Example:

{{
  "ats_score": 82,
  "strengths": [
    "Strong Python"
  ],
  "weaknesses": [
    "Missing GitHub"
  ],
  "missing_skills": [
    "Docker"
  ],
  "suggestions": [
    "Add measurable achievements"
  ]
}}

Do not include any explanation before or after the JSON.

Resume:

{resume_text}
"""

    response = ollama.chat(
        model="qwen2.5:3b",
        messages=[
            {
                "role": "system",
                "content": "You are an expert resume reviewer."
            },
            {
                "role": "user",
                "content": prompt
            }
        ]
    )

    return response["message"]["content"]