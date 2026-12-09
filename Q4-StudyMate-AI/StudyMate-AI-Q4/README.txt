STUDYMATE AI — Q4 PRACTICAL
============================

REQUIREMENTS
- Python 3.10 or newer
- VS Code
- Internet connection
- Gemini API key from Google AI Studio

SETUP ON WINDOWS (PowerShell terminal in this folder)
1. Create virtual environment:
   py -m venv venv
2. Activate it:
   .\venv\Scripts\Activate.ps1
   If PowerShell blocks activation, use:
   .\venv\Scripts\python.exe -m pip install -r requirements.txt
   and then run:
   .\venv\Scripts\python.exe app.py
3. Install packages:
   python -m pip install -r requirements.txt
4. Copy .env.example and rename the copy to .env.
5. Open .env and replace the placeholder with your real Gemini API key:
   GEMINI_API_KEY=your_real_key
   Do not share this key or upload .env.
6. Start the server:
   python app.py
7. Open browser:
   http://127.0.0.1:5000

GET AN API KEY
Visit https://aistudio.google.com/app/apikey, sign in, create an API key, and copy it into .env.
Never paste the key into app.py, script.js, screenshots, or public GitHub repositories.

FEATURES
- Student-focused AI chat assistant.
- Educational system prompt and context.
- Gemini model generates responses.
- Three suggested prompt examples.
- Conversation context is sent for follow-up questions.
- New conversation button.
- Error handling for missing key / API problems.

Q4 EXAM TASK MAPPING
a) Problem statement: help college students understand academic concepts.
   Intended users: undergraduate and postgraduate students.
b) Prompt/context: SYSTEM_PROMPT in app.py.
c) Implementation: Flask /chat endpoint + browser chat UI.
d) Test with at least three inputs and record outputs.
e) Limitation: AI may hallucinate or provide outdated/incorrect information.
   Improvement: verify answers using textbooks and trusted academic sources; add source-grounded retrieval in a future version.

SECURITY NOTE
The API key is stored in the backend .env file and is not sent to browser JavaScript.
This is a local practical prototype; debug mode is for development only.
