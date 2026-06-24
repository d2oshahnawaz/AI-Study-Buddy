from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import google.generativeai as genai
import PyPDF2
import os

# =========================
# FastAPI App
# =========================

app = FastAPI(title="AI Study Buddy API")

# =========================
# CORS
# =========================

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# =========================
# Gemini Setup
# =========================

load_dotenv()

genai.configure(
    api_key=os.getenv("GEMINI_API_KEY")
)

model = genai.GenerativeModel("gemini-2.5-flash")

# =========================
# PDF Text Extraction
# =========================

def extract_pdf_text(file):
    text = ""

    try:
        pdf_reader = PyPDF2.PdfReader(file.file)

        for page in pdf_reader.pages:
            extracted = page.extract_text()

            if extracted:
                text += extracted + "\n"

        text = text.strip()

        if not text:
            raise Exception(
                "No readable text found in PDF."
            )

        return text[:12000]

    except Exception as e:
        raise Exception(
            f"PDF Extraction Error: {str(e)}"
        )

# =========================
# Gemini Helper
# =========================

def generate_ai_response(prompt):
    try:
        response = model.generate_content(prompt)
        return response.text

    except Exception as e:
        raise Exception(str(e))

# =========================
# Home Route
# =========================

@app.get("/")
def home():
    return {
        "message": "AI Study Buddy Running Successfully 🚀"
    }

# =========================
# Summary API
# =========================

@app.post("/summarize")
async def summarize(
    file: UploadFile = File(...)
):
    try:
        text = extract_pdf_text(file)

        prompt = f"""
Create professional university-style study notes from the provided notes.

Output Structure:

## Introduction

Brief academic overview.

## Main Topic 1

Explanation paragraph.

### Important Concepts

* Key Point 1
* Key Point 2
* Key Point 3

## Main Topic 2

Explanation paragraph.

### Important Concepts

* Key Point 1
* Key Point 2

## Key Takeaways

* Important revision point 1
* Important revision point 2
* Important revision point 3

Rules:

* DO NOT generate a document title (# Heading)
* Start directly with ## Introduction
* Use only ## for major sections
* Use ### for sub-sections
* Use bullet points where appropriate
* Use short academic paragraphs
* Maintain university lecture notes style
* Keep content concise and exam-focused
* No AI references
* No emojis
* No phrases like "Here is the summary"
* No conclusion paragraph unless important
* Format similar to professional Google Docs, MS Word notes, research handouts, and study guides
* Preserve important technical terms and definitions
* Highlight important terms using **bold**

Notes:

{text}
"""

        result = generate_ai_response(prompt)

        return {
            "summary": result
        }

    except Exception as e:
        return {
            "summary": "",
            "error": str(e)
        }

# =========================
# Quiz API
# =========================

@app.post("/quiz")
async def quiz(
    file: UploadFile = File(...)
):
    try:
        text = extract_pdf_text(file)

        prompt = f"""
Generate 10 MCQs from these notes.

Format:

## Q1. Question

A) Option
B) Option
C) Option
D) Option

**Answer:** Correct Answer

Use Markdown formatting.

Notes:

{text}
"""

        result = generate_ai_response(prompt)

        return {
            "quiz": result
        }

    except Exception as e:
        return {
            "quiz": "",
            "error": str(e)
        }

# =========================
# Flashcards API
# =========================

@app.post("/flashcards")
async def flashcards(
    file: UploadFile = File(...)
):
    try:
        text = extract_pdf_text(file)

        prompt = f"""
Create 15 flashcards.

Format:

### Question
Question Here

### Answer
Answer Here

Use Markdown formatting.

Notes:

{text}
"""

        result = generate_ai_response(prompt)

        return {
            "flashcards": result
        }

    except Exception as e:
        return {
            "flashcards": "",
            "error": str(e)
        }

# =========================
# Keywords API
# =========================

@app.post("/keywords")
async def keywords(
    file: UploadFile = File(...)
):
    try:
        text = extract_pdf_text(file)

        prompt = f"""
Extract Top 20 Important Exam Keywords.

Rules:
- Return only bullet points
- Use Markdown bullets
- No explanations
- One keyword per line

Notes:

{text}
"""

        result = generate_ai_response(prompt)

        return {
            "keywords": result
        }

    except Exception as e:
        return {
            "keywords": "",
            "error": str(e)
        }

# =========================
# Health Check
# =========================

@app.get("/health")
def health():
    return {
        "status": "running",
        "service": "AI Study Buddy"
    }