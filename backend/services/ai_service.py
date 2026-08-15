import ollama
import json


class AIServiceError(Exception):
    """Raised when the local AI service cannot produce a usable response."""


def _message_content(response):
    return response.get("message", {}).get("content", "")


def _extract_json_text(content):
    text = (content or "").strip()

    if text.startswith("```"):
        lines = text.splitlines()
        if lines and lines[0].strip().startswith("```"):
            lines = lines[1:]
        if lines and lines[-1].strip().startswith("```"):
            lines = lines[:-1]
        text = "\n".join(lines).strip()

    start = min(
        [index for index in [text.find("{"), text.find("[")] if index != -1],
        default=-1,
    )

    if start == -1:
        raise AIServiceError("AI response did not include JSON.")

    opener = text[start]
    closer = "}" if opener == "{" else "]"
    end = text.rfind(closer)

    if end == -1 or end <= start:
        raise AIServiceError("AI response JSON was incomplete.")

    return text[start:end + 1]


def _parse_json_response(content, expected_type=dict):
    try:
        parsed = json.loads(_extract_json_text(content))
    except (TypeError, json.JSONDecodeError) as error:
        raise AIServiceError("AI response could not be parsed as JSON.") from error

    if expected_type and not isinstance(parsed, expected_type):
        raise AIServiceError("AI response had an unexpected JSON shape.")

    return parsed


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

    return _message_content(response)


def generate_experiment_reply(prompt):

    response = ollama.chat(
        model="qwen2.5:3b",
        messages=[
            {
                "role": "system",
                "content": "You are AURA X AI Lab Instructor."
            },
            {
                "role": "user",
                "content": prompt
            }
        ]
    )

    return _message_content(response)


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

    return _message_content(response).strip()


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

    analysis = _parse_json_response(_message_content(response), dict)

    return json.dumps({
        "ats_score": analysis.get("ats_score", 0),
        "strengths": analysis.get("strengths", []),
        "weaknesses": analysis.get("weaknesses", []),
        "missing_skills": analysis.get("missing_skills", []),
        "suggestions": analysis.get("suggestions", []),
    })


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
    ],
    "keyword_analysis":[
        "Relevant technical keywords are present but need stronger placement"
    ],
    "missing_keywords":[
        "SQL",
        "React"
    ],
    "formatting_issues":[
        "Use consistent section headings"
    ],
    "section_recommendations":[
        "Add measurable impact to project bullets"
    ],
    "bullet_suggestions":[
        "Built an AI learning module using React and Flask"
    ],
    "skills_recommendations":[
        "Group programming languages, frameworks and tools"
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

    result = _parse_json_response(_message_content(response), dict)

    optimized_resume = result.get("optimized_resume", "").strip()

    if not optimized_resume:
        raise AIServiceError("AI response did not include an optimized resume.")

    return {
        "optimized_resume": optimized_resume,
        "improvements": result.get("improvements", []),
        "keyword_analysis": result.get("keyword_analysis", []),
        "missing_keywords": result.get("missing_keywords", []),
        "formatting_issues": result.get("formatting_issues", []),
        "section_recommendations": result.get("section_recommendations", []),
        "bullet_suggestions": result.get("bullet_suggestions", []),
        "skills_recommendations": result.get("skills_recommendations", []),
    }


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

    return _parse_json_response(_message_content(response), list)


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

    return _parse_json_response(_message_content(response), dict)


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

    return _parse_json_response(_message_content(response), dict)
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

    result = _parse_json_response(_message_content(response), dict)

    return {
        "match_score": result.get("match_score", 0),
        "matched_skills": result.get("matched_skills", []),
        "missing_skills": result.get("missing_skills", []),
        "experience_match": result.get("experience_match", ""),
        "keyword_match": result.get("keyword_match", ""),
        "recommended_skills": result.get("recommended_skills", []),
        "resume_improvements": result.get("resume_improvements", []),
        "suggestions": result.get("suggestions", []),
    }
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

    return _message_content(response).strip()
