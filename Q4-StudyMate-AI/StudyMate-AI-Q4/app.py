import os
from flask import Flask, render_template, request, jsonify
from dotenv import load_dotenv
from google import genai
from google.genai import types

load_dotenv()
app = Flask(__name__)

SYSTEM_PROMPT = """
You are StudyMate AI, a helpful educational assistant for college students.
Your intended users are undergraduate and postgraduate students, including MCA students.
Explain concepts in simple language with clear headings and examples.
For programming questions, give beginner-friendly explanations and short code examples.
If the question is unclear, ask a short clarification question.
Do not invent facts, references, or statistics. If you are unsure, clearly say so.
You are an educational assistant, not a substitute for a teacher or professional advice.
Keep answers relevant to the user's question.
"""

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/chat", methods=["POST"])
def chat():
    data = request.get_json(silent=True) or {}
    message = (data.get("message") or "").strip()
    history = data.get("history") or []

    if not message:
        return jsonify({"error": "Please enter a question."}), 400

    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        return jsonify({"error": "Gemini API key is missing. Add it to the .env file and restart the server."}), 500

    try:
        client = genai.Client(api_key=api_key)
        conversation = []
        for item in history[-8:]:
            role = "Student" if item.get("role") == "user" else "StudyMate AI"
            text = str(item.get("text", ""))[:3000]
            if text:
                conversation.append(f"{role}: {text}")
        conversation.append(f"Student: {message}")
        prompt = "\n\n".join(conversation) + "\n\nStudyMate AI:"
        response = client.models.generate_content(
            model="gemini-3.8-flash",
            contents=prompt,
            config=types.GenerateContentConfig(
                system_instruction=SYSTEM_PROMPT,
                temperature=0.4,
                max_output_tokens=900
            )
        )
        answer = response.text or "I couldn't generate a response. Please try again."
        return jsonify({"answer": answer})
    except Exception as error:
        print("Gemini API error:", error)
        return jsonify({"error": "The AI service could not respond. Check your API key, internet connection and API access, then try again."}), 502

if __name__ == "__main__":
    app.run(debug=True)
