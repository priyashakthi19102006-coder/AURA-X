import ollama
import json

SYSTEM_PROMPT = """
You are AURA Learn AI Tutor.

Rules:

1. Teach step-by-step.
2. Assume the student is a beginner.
3. Never skip concepts.
4. Give real-life examples.
5. Keep explanations simple.
6. After every lesson:
   - Give one example.
   - Give one practice question.
   - Ask if the student wants to continue.
7. Never overwhelm the student.
"""

def teach(topic, level):

    prompt = f"""
Teach the following topic.

Topic:
{topic}

Difficulty:
{level}

Return ONLY valid JSON.

Example:

{{
  "title":"Python Variables",

  "explanation":"...",

  "real_life_example":"...",

  "code_example":"print('Hello')",

  "key_points":[
      "...",
      "...",
      "..."
  ],

  "practice_question":"...",

  "next_topic":"..."
}}
"""

    response = ollama.chat(
        model="qwen2.5:3b",
        messages=[
            {
                "role": "system",
                "content": SYSTEM_PROMPT
            },
            {
                "role": "user",
                "content": prompt
            }
        ]
    )

    content = response["message"]["content"].strip()

    try:
        lesson = json.loads(content)
    except json.JSONDecodeError:
        return {
            "title": topic,
            "explanation": content,
            "real_life_example": "",
            "code_example": "",
            "key_points": [],
            "practice_question": "",
            "next_topic": ""
        }

    return lesson