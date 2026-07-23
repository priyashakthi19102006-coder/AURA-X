import ollama
import json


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


def optimize_resume(resume_text):

    prompt = f"""
You are an expert ATS Resume Writer.

Rewrite the resume professionally.

Return ONLY valid JSON.

Example:

{{
    "optimized_resume":"Complete rewritten resume here.",

    "improvements":[
        "Improved grammar",
        "Added ATS keywords",
        "Used stronger action verbs",
        "Better formatting",
        "Improved readability"
    ]
}}

Resume:

{resume_text}
"""

    response = ollama.chat(
        model="qwen2.5:3b",
        messages=[
            {
                "role": "system",
                "content": "You are an expert ATS Resume Writer."
            },
            {
                "role": "user",
                "content": prompt
            }
        ]
    )

    import json

    return json.loads(
        response["message"]["content"]
    )


def generate_interview_questions(
    resume_text,
    interview_type,
    company,
    difficulty,
    question_count
):

    prompt = f"""
You are a senior interviewer at {company}.

Interview Type:
{interview_type}

Difficulty:
{difficulty}

Generate exactly {question_count} interview questions.

Rules:

- Return ONLY valid JSON.
- Return a JSON array.
- Do not number the questions.
- No explanations.

Example:

[
    "Tell me about yourself.",
    "Explain your biggest project."
]

Resume:

{resume_text}
"""

    response = ollama.chat(
        model="qwen2.5:3b",
        messages=[
            {
                "role": "system",
                "content": "You are an interview expert."
            },
            {
                "role": "user",
                "content": prompt
            }
        ]
    )

    return json.loads(response["message"]["content"])


def evaluate_interview_answer(question, answer):

    prompt = f"""
You are an expert technical interviewer.

Evaluate the candidate's answer.

Return ONLY valid JSON.

Example:

{{
    "score": 8.5,
    "strengths": [
        "Good explanation",
        "Clear communication"
    ],
    "weaknesses": [
        "Missing technical details"
    ],
    "suggestions": [
        "Mention algorithms",
        "Explain challenges"
    ]
}}

Question:
{question}

Candidate Answer:
{answer}
"""

    response = ollama.chat(
        model="qwen2.5:3b",
        messages=[
            {
                "role": "system",
                "content": "You are an interview evaluator."
            },
            {
                "role": "user",
                "content": prompt
            }
        ]
    )

    return json.loads(response["message"]["content"])


def generate_interview_report(
    evaluations,
    average_score,
    company,
    interview_type,
    difficulty
):

    prompt = f"""
You are a senior interview coach.

Generate a professional interview report.

Interview:

Company: {company}

Type: {interview_type}

Difficulty: {difficulty}

Average Score: {average_score}

Evaluations:

{evaluations}

Return ONLY valid JSON.

Example:

{{
    "communication": 8.5,
    "technical": 9,
    "problem_solving": 8,
    "confidence": 8.5,
    "strengths":[
        "...",
        "..."
    ],
    "weaknesses":[
        "...",
        "..."
    ],
    "recommendation":"..."
}}
"""

    response = ollama.chat(
        model="qwen2.5:3b",
        messages=[
            {
                "role": "system",
                "content": "You are an interview coach."
            },
            {
                "role": "user",
                "content": prompt
            }
        ]
    )

    return json.loads(
        response["message"]["content"]
    )
def match_resume_to_job(resume_text, job_description):

    prompt = f"""
You are an ATS Job Match Expert.

Compare the resume with the job description.

Return ONLY valid JSON.

Example:

{{
    "match_score": 87,

    "matched_skills":[
        "Python",
        "Flask",
        "SQL"
    ],

    "missing_skills":[
        "Docker",
        "AWS"
    ],

    "suggestions":[
        "Mention REST APIs",
        "Add Docker experience",
        "Quantify achievements"
    ]
}}

Resume:

{resume_text}

Job Description:

{job_description}
"""

    response = ollama.chat(
        model="qwen2.5:3b",
        messages=[
            {
                "role": "system",
                "content": "You are an ATS Job Matching Expert."
            },
            {
                "role": "user",
                "content": prompt
            }
        ]
    )

    return json.loads(
        response["message"]["content"]
    )
def generate_cover_letter(
    resume_text,
    job_description,
    company_name,
    job_role
):

    prompt = f"""
You are a professional career coach and HR expert.

Write a personalized cover letter.

Rules:

1. Use information ONLY from the resume.
2. Never invent experience.
3. Keep the tone professional.
4. Mention the company name.
5. Mention the job role.
6. Keep it around 300–400 words.
7. Return ONLY the cover letter.

Resume:

{resume_text}

Company:

{company_name}

Job Role:

{job_role}

Job Description:

{job_description}
"""

    response = ollama.chat(
        model="qwen2.5:3b",
        messages=[
            {
                "role": "system",
                "content": "You are an expert cover letter writer."
            },
            {
                "role": "user",
                "content": prompt
            }
        ]
    )

    return response["message"]["content"]    