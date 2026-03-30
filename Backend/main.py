"""
Cogniscan Backend — FastAPI Main Application
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from models import init_db
import auth
import speech_analyzer
import facial_analyzer
import assessments

app = FastAPI(
    title="Cogniscan API",
    description="AI-Based Early Cognitive Decline Detection System",
    version="2.0.0",
)

# CORS — allow frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router)
app.include_router(speech_analyzer.router)
app.include_router(facial_analyzer.router)
app.include_router(assessments.router)


@app.on_event("startup")
def startup():
    init_db()
    print("✅ Cogniscan Backend started — DB initialized")


@app.get("/")
def root():
    return {
        "name": "Cogniscan API",
        "version": "2.0.0",
        "status": "running",
        "endpoints": {
            "auth": "/api/auth",
            "speech": "/api/analysis/speech",
            "facial": "/api/analysis/facial",
            "assessments": "/api/assessments",
            "docs": "/docs",
        }
    }


@app.get("/health")
def health():
    return {"status": "ok"}
