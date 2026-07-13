"""
AI Study Assistant - Backend
Flask + Google Gemini AI

Endpoints:
  GET  /api/health         -> health check
  POST /api/ask            -> { "question": "..." }        => { "answer": "..." }
  POST /api/quiz           -> { "topic","count","difficulty" } => { "questions": [...] }
"""

import os
import re
import json

from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
import google.generativeai as genai

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
MODEL_NAME = os.getenv("GEMINI_MODEL", "gemini-2.0-flash")

if not GEMINI_API_KEY:
    print("WARNING: GEMINI_API_KEY not found. Create a .env file (see .env.example).")

genai.configure(api_key=GEMINI_API_KEY)
model = genai.GenerativeModel(MODEL_NAME)

app = Flask(__name__)
CORS(app)  # allow the frontend (opened as a local HTML file / different port) to call this API


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def strip_code_fences(text: str) -> str:
    """Gemini sometimes wraps JSON in ```json ... ``` fences. Remove them."""
    text = text.strip()
    text = re.sub(r"^```(?:json)?", "", text, flags=re.IGNORECASE).strip()
    text = re.sub(r"```$", "", text).strip()
    return text


def call_gemini(prompt: str) -> str:
    response = model.generate_content(prompt)
    return (getattr(response, "text", "") or "").strip()


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "model": MODEL_NAME, "key_configured": bool(GEMINI_API_KEY)})


@app.route("/api/ask", methods=["POST"])
def ask_ai():
    data = request.get_json(silent=True) or {}
    question = (data.get("question") or "").strip()

    if not question:
        return jsonify({"error": "Question is required."}), 400

    prompt = (
        "You are a helpful AI study assistant for college / school students.\n"
        "Answer the following question clearly, correctly and concisely "
        "(2 to 6 sentences) so it is useful for exam revision. "
        "Do not use markdown headings, just plain explanatory text.\n\n"
        f"Question: {question}"
    )

    try:
        answer = call_gemini(prompt)
        if not answer:
            answer = "Sorry, I couldn't generate an answer for that. Please try rephrasing your question."
        return jsonify({"question": question, "answer": answer})
    except Exception as exc:  # noqa: BLE001
        return jsonify({"error": f"AI request failed: {exc}"}), 500


@app.route("/api/quiz", methods=["POST"])
def generate_quiz():
    data = request.get_json(silent=True) or {}
    topic = (data.get("topic") or "General Knowledge").strip()
    difficulty = (data.get("difficulty") or "Medium").strip()

    try:
        count = int(data.get("count", 5))
    except (TypeError, ValueError):
        count = 5
    count = max(1, min(count, 15))  # keep it sane

    prompt = f"""Generate exactly {count} multiple choice quiz questions about "{topic}" at {difficulty} difficulty, for a student preparing for exams.

Respond with ONLY valid JSON — no markdown fences, no explanation, no extra text — in exactly this format:

[
  {{
    "question": "question text here",
    "answers": ["option A", "option B", "option C", "option D"],
    "correct": 0
  }}
]

Rules:
- "answers" must have exactly 4 options.
- "correct" is the zero-based index (0-3) of the correct option inside "answers".
- Return exactly {count} objects in the array.
"""

    try:
        raw_text = call_gemini(prompt)
        cleaned_text = strip_code_fences(raw_text)
        parsed = json.loads(cleaned_text)

        questions = []
        for item in parsed:
            if not isinstance(item, dict):
                continue
            answers = item.get("answers")
            if not isinstance(answers, list) or len(answers) < 2:
                continue
            try:
                correct_index = int(item.get("correct", 0))
            except (TypeError, ValueError):
                correct_index = 0
            correct_index = max(0, min(correct_index, len(answers) - 1))

            questions.append({
                "question": str(item.get("question", "")).strip(),
                "answers": [str(a) for a in answers],
                "correct": correct_index,
            })

        if not questions:
            raise ValueError("Model did not return any usable questions.")

        return jsonify({"topic": topic, "difficulty": difficulty, "questions": questions})

    except json.JSONDecodeError as exc:
        return jsonify({"error": f"Could not parse AI response as JSON: {exc}"}), 500
    except Exception as exc:  # noqa: BLE001
        return jsonify({"error": f"Quiz generation failed: {exc}"}), 500


if __name__ == "__main__":
    app.run(debug=True, host="0.0.0.0", port=5000)
