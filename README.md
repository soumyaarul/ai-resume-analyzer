# ResumePulse AI — Smart ATS & Resume Analyzer

A fast, modern, privacy-first **AI Resume Analyzer** that runs 100% in the browser with zero backend setup required.

## Features
- **PDF, DOCX, TXT & Markdown Upload** — client-side parsing via `pdf.js` & `mammoth.js`
- **ATS Score Gauge (0–100)** — weighted breakdown across JD keyword match, sections, action verbs, quantified impact, and formatting
- **Matched vs Missing Keywords** — normalized skill matching across Tech, Data/AI, Cloud, HR, Business & Soft Skills
- **Contact & Section Audits** — detects email, phone, LinkedIn, GitHub/portfolio, and core resume sections
- **Action Verb & Impact Audit** — flags passive phrases and counts measurable achievements
- **Optional Gemini AI Deep Review** — plug in a free Google Gemini API key (stored locally in `localStorage`) for recruiter critique, bullet rewrites, tailored summary, and 5 interview questions
- **Export & Print** — download a Markdown report or print/save as PDF, plus local scan history

## Run Locally (Python)
```powershell
python -m http.server 8000
```
Open `http://localhost:8000` in your browser.
