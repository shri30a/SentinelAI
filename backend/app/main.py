from io import BytesIO
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas


import fitz
import asyncio
import json
import os
import re

from google import genai
from dotenv import load_dotenv
from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware

load_dotenv()

app = FastAPI(title="SentinelAI API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
print("Gemini key loaded:", bool(GEMINI_API_KEY))

client = genai.Client(api_key=GEMINI_API_KEY) if GEMINI_API_KEY else None



@app.get("/")
def root():
    return {"message": "SentinelAI backend is running"}


@app.get("/health")
def health_check():
    return {"status": "ok"}

class ReportRequest(BaseModel):
    filename: str
    threat_level: str
    confidence: int
    mitre_technique: str
    status: str
    summary: str
    iocs: list[str]
    recommendations: list[str]

def extract_iocs(text: str):
    domains = re.findall(r"\b(?:[a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}\b", text)
    ips = re.findall(r"\b(?:\d{1,3}\.){3}\d{1,3}\b", text)
    emails = re.findall(r"\b[\w\.-]+@[\w\.-]+\.\w+\b", text)
    urls = re.findall(r"https?://[^\s]+", text)

    iocs = list(dict.fromkeys(urls + domains + ips + emails))
    return iocs[:8]


def fallback_analysis(filename: str, text: str):
    lower = text.lower()
    iocs = extract_iocs(text)

    phishing_keywords = [
        "verify your password",
        "account suspension",
        "urgent security alert",
        "credential",
        "password submission",
        "click link",
        "login",
        "suspicious-login",
    ]

    brute_force_keywords = [
        "failed login",
        "login_attempt",
        "authentication failure",
        "invalid password",
        "brute force",
        "multiple failed",
    ]

    powershell_keywords = [
        "powershell",
        "encodedcommand",
        "invoke-webrequest",
        "downloadstring",
        "cmd.exe",
        "script execution",
    ]

    if any(keyword in lower for keyword in phishing_keywords):
        return {
            "filename": filename,
            "file_size": len(text.encode("utf-8")),
            "threat_level": "High",
            "confidence": 92,
            "mitre_technique": "T1566 - Phishing",
            "status": "Investigated",
            "summary": (
                "Gemini quota was unavailable, so SentinelAI used its fallback analyzer. "
                "The uploaded evidence contains phishing indicators including urgency language, "
                "credential-related wording, suspicious login activity, and possible credential harvesting behavior."
            ),
            "iocs": iocs or ["suspicious-login.com"],
            "recommendations": [
                "Block the suspicious domain at the email gateway and DNS layer.",
                "Reset credentials for any potentially affected users.",
                "Review authentication logs for unusual sign-in activity.",
                "Enable or verify multi-factor authentication for targeted accounts.",
            ],
        }

    if any(keyword in lower for keyword in brute_force_keywords):
        return {
            "filename": filename,
            "file_size": len(text.encode("utf-8")),
            "threat_level": "Medium",
            "confidence": 86,
            "mitre_technique": "T1110 - Brute Force",
            "status": "Investigated",
            "summary": (
                "Gemini quota was unavailable, so SentinelAI used its fallback analyzer. "
                "The uploaded evidence suggests repeated authentication failures consistent "
                "with brute-force or password-spraying behavior."
            ),
            "iocs": iocs or ["Multiple failed login events"],
            "recommendations": [
                "Temporarily lock or monitor affected accounts.",
                "Review source IP addresses for repeated failed authentication patterns.",
                "Enforce stronger password and lockout policies.",
                "Verify MFA coverage for users with repeated failed login attempts.",
            ],
        }

    if any(keyword in lower for keyword in powershell_keywords):
        return {
            "filename": filename,
            "file_size": len(text.encode("utf-8")),
            "threat_level": "High",
            "confidence": 90,
            "mitre_technique": "T1059 - Command and Scripting Interpreter",
            "status": "Investigated",
            "summary": (
                "Gemini quota was unavailable, so SentinelAI used its fallback analyzer. "
                "The evidence contains suspicious command-line or PowerShell activity that "
                "may indicate script-based execution or payload retrieval."
            ),
            "iocs": iocs or ["powershell.exe", "cmd.exe"],
            "recommendations": [
                "Isolate the affected endpoint from the network.",
                "Review command-line execution history and parent-child process chains.",
                "Search for similar PowerShell activity across other endpoints.",
                "Block suspicious scripts, URLs, or downloaded payloads.",
            ],
        }

    return {
        "filename": filename,
        "file_size": len(text.encode("utf-8")),
        "threat_level": "Low",
        "confidence": 65,
        "mitre_technique": "No clear ATT&CK mapping",
        "status": "Investigated",
        "summary": (
            "Gemini quota was unavailable, so SentinelAI used its fallback analyzer. "
            "The uploaded evidence does not contain strong indicators of phishing, brute-force, "
            "suspicious scripting, or malware behavior based on the current rule-based analysis."
        ),
        "iocs": iocs or ["No clear indicators detected"],
        "recommendations": [
            "Review the artifact manually for context not captured by automated rules.",
            "Upload additional logs or related evidence if available.",
            "Monitor related users, devices, and domains for unusual behavior.",
            "Escalate only if new suspicious indicators appear.",
        ],
    }


def clean_json_response(response_text: str):
    cleaned = response_text.strip()

    if cleaned.startswith("```json"):
        cleaned = cleaned.replace("```json", "", 1).strip()

    if cleaned.startswith("```"):
        cleaned = cleaned.replace("```", "", 1).strip()

    if cleaned.endswith("```"):
        cleaned = cleaned[:-3].strip()

    return json.loads(cleaned)


async def analyze_with_gemini(filename: str, text: str):
    if not client:
        return fallback_analysis(filename, text)

    

    prompt = f"""
You are SentinelAI, an AI security operations analyst.

Analyze the uploaded security evidence and return ONLY valid JSON.

Do not include markdown.
Do not include explanations outside JSON.
Do not wrap the JSON in triple backticks.

Return this exact JSON structure:
{{
  "filename": "{filename}",
  "file_size": 0,
  "threat_level": "Low | Medium | High",
  "confidence": 0,
  "mitre_technique": "MITRE technique ID and name, or No clear ATT&CK mapping",
  "status": "Investigated",
  "summary": "A concise SOC analyst-style explanation of what the evidence suggests.",
  "iocs": ["indicator 1", "indicator 2"],
  "recommendations": [
    "recommended action 1",
    "recommended action 2",
    "recommended action 3",
    "recommended action 4"
  ]
}}

Rules:
- confidence must be an integer from 0 to 100.
- threat_level must be exactly Low, Medium, or High.
- iocs should include domains, URLs, IPs, emails, hashes, file names, or suspicious commands if present.
- recommendations should be practical incident response actions.
- If evidence is benign, return Low and No clear ATT&CK mapping.
- Keep summary under 90 words.

Uploaded filename:
{filename}

Uploaded evidence:
{text[:12000]}
"""

    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=prompt,
    )

    parsed = clean_json_response(response.text)

    parsed["filename"] = filename
    parsed["file_size"] = len(text.encode("utf-8"))
    parsed["status"] = "Investigated"

    if not parsed.get("iocs"):
      parsed["iocs"] = extract_iocs(text) or ["No clear indicators detected"]

    return parsed


@app.post("/analyze")
async def analyze_file(file: UploadFile = File(...)):
    raw_content = await file.read()
    await asyncio.sleep(2)

    text = raw_content.decode("utf-8", errors="ignore")
    filename = file.filename or "uploaded_file"

    try:
        return await analyze_with_gemini(filename, text)
    except Exception as error:
        print("Gemini analysis failed:", error)
        return fallback_analysis(filename, text)
@app.post("/report")
async def generate_report(data: ReportRequest):
    buffer = BytesIO()
    pdf = canvas.Canvas(buffer, pagesize=letter)
    width, height = letter

    y = height - 50

    pdf.setFont("Helvetica-Bold", 18)
    pdf.drawString(50, y, "SentinelAI Incident Report")

    y -= 35
    pdf.setFont("Helvetica", 10)
    pdf.drawString(50, y, f"Filename: {data.filename}")

    y -= 18
    pdf.drawString(50, y, f"Threat Level: {data.threat_level}")

    y -= 18
    pdf.drawString(50, y, f"Confidence: {data.confidence}%")

    y -= 18
    pdf.drawString(50, y, f"MITRE ATT&CK: {data.mitre_technique}")

    y -= 30
    pdf.setFont("Helvetica-Bold", 13)
    pdf.drawString(50, y, "Executive Summary")

    y -= 20
    pdf.setFont("Helvetica", 10)
    for line in data.summary.split(". "):
        pdf.drawString(50, y, line[:95])
        y -= 15

    y -= 15
    pdf.setFont("Helvetica-Bold", 13)
    pdf.drawString(50, y, "Indicators of Compromise")

    y -= 20
    pdf.setFont("Helvetica", 10)
    for ioc in data.iocs:
        pdf.drawString(65, y, f"- {ioc}")
        y -= 15

    y -= 15
    pdf.setFont("Helvetica-Bold", 13)
    pdf.drawString(50, y, "Recommended Actions")

    y -= 20
    pdf.setFont("Helvetica", 10)
    for action in data.recommendations:
        pdf.drawString(65, y, f"- {action[:95]}")
        y -= 15

    pdf.showPage()
    pdf.save()
    buffer.seek(0)

    return StreamingResponse(
        buffer,
        media_type="application/pdf",
        headers={
            "Content-Disposition": "attachment; filename=sentinelai_incident_report.pdf"
        },
    )