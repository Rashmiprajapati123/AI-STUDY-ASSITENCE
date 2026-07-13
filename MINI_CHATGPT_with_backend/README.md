# AI Study Assistant — Flask + Gemini Backend

Ye package tumhare `MINI CHATGPT` frontend ke liye ek **real Python Flask backend** add karta hai jo **Google Gemini AI** use karke:

- **Ask AI** page ke questions ka real jawab deta hai
- **Quiz Generator** page ke liye real MCQ quiz banata hai

Agar backend chalu nahi hai / API key nahi hai, to frontend automatically pehle wale offline/dummy answers pe fallback kar jaata hai — app kabhi crash nahi hoga.

## Folder Structure

```
project/
├── backend/
│   ├── app.py            <- Flask server (Gemini API calls)
│   ├── requirements.txt
│   └── .env.example       <- copy to .env and add your key
└── frontend/               <- tumhara original MINI CHATGPT project (script.js updated)
    ├── index.html
    ├── ask-ai.html
    ├── quiz-generator.html
    ├── script.js           <- ab backend ko fetch() karta hai
    └── ...
```

## Setup Steps

### 1. Gemini API Key lo
1. https://aistudio.google.com/app/apikey pe jao
2. "Create API Key" karo (free tier available hai)
3. Key copy kar lo

### 2. Backend setup karo

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows par: venv\Scripts\activate

pip install -r requirements.txt

cp .env.example .env            # Windows par: copy .env.example .env
```

Ab `.env` file open karke apni key daalo:

```
GEMINI_API_KEY=AIzaSy....yahan_apni_key_daalo
```

### 3. Backend run karo

```bash
python app.py
```

Server chalu ho jayega yahan: `http://127.0.0.1:5000`

Check karne ke liye browser me open karo: `http://127.0.0.1:5000/api/health` — agar `"status": "ok"` dikhe to sab sahi hai.

### 4. Frontend open karo

`frontend/index.html` file ko browser me kholo (double-click ya Live Server extension se).
Login karke Ask AI ya Quiz Generator pe jao — ab wo real Gemini AI response denge.

> Note: Backend **alag terminal me chalu rehna chahiye** jab tak tum frontend use kar rahe ho.

## API Endpoints

### `GET /api/health`
Backend aur model check karne ke liye.

### `POST /api/ask`
```json
{ "question": "What is an Operating System?" }
```
Response:
```json
{ "question": "...", "answer": "..." }
```

### `POST /api/quiz`
```json
{ "topic": "Data Structures", "count": 5, "difficulty": "Medium" }
```
Response:
```json
{
  "topic": "Data Structures",
  "difficulty": "Medium",
  "questions": [
    {
      "question": "What is main purpose of a stack?",
      "answers": ["LIFO data storage", "...", "...", "..."],
      "correct": 0
    }
  ]
}
```

## Troubleshooting

- **CORS error browser console me** → `flask-cors` installed hai ya nahi check karo (`pip install -r requirements.txt`).
- **"AI backend unavailable" console warning** → matlab backend chalu nahi hai ya key galat hai; app offline dummy answers use kar lega.
- **Quiz JSON parse error** → kabhi kabhi model extra text bhej deta hai; retry karo, backend already fences (```) handle karta hai.
- Production me deploy karne se pehle `debug=True` hata dena `app.py` me, aur `API_BASE` ko apne deployed backend URL se update kar dena `script.js` me.
