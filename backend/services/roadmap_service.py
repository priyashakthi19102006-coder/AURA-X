import json
import ollama


def generate_learning_roadmap(goal, level, study_time):

    prompt = f"""
You are an AI Career Mentor.

Create a personalized learning roadmap.

Career Goal:
{goal}

Current Level:
{level}

Study Time:
{study_time}

Return ONLY valid JSON.

Example:

{{
    "goal":"AI Engineer",
    "estimated_duration":"8 Months",
    "stages":[
        {{
            "title":"Python Basics",
            "duration":"3 Weeks",
            "topics":[
                "Variables",
                "Loops",
                "Functions",
                "OOP"
            ],
            "project":"Calculator"
        }}
    ]
}}
"""

    response = ollama.chat(
        model="qwen2.5:3b",
        messages=[
            {
                "role": "system",
                "content": "You are an expert AI mentor."
            },
            {
                "role": "user",
                "content": prompt
            }
        ]
    )

    return json.loads(response["message"]["content"])
