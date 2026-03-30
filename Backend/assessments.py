"""
Assessment CRUD endpoints
"""
import json
import uuid
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from auth import get_current_user
from models import get_db

router = APIRouter(prefix="/api/assessments", tags=["assessments"])


class SaveAssessmentRequest(BaseModel):
    session_id: str | None = None
    memory_score: float | None = None
    reaction_score: float | None = None
    pattern_score: float | None = None
    trail_score: float | None = None
    clock_score: float | None = None
    cognitive_score: float | None = None
    speech_score: float | None = None
    facial_score: float | None = None
    final_score: float | None = None
    risk_level: str | None = None
    speech_skipped: bool = False
    facial_skipped: bool = False
    memory_details: str | None = None
    reaction_details: str | None = None
    pattern_details: str | None = None
    speech_details: str | None = None
    facial_details: str | None = None
    trail_details: str | None = None
    clock_details: str | None = None
    test_variant: int = 0
    notes: str | None = None


@router.post("/save")
def save_assessment(req: SaveAssessmentRequest, user=Depends(get_current_user)):
    db = get_db()
    session_id = req.session_id or f"session_{uuid.uuid4().hex[:12]}"

    cursor = db.execute("""
        INSERT INTO assessments (
            user_id, session_id, memory_score, reaction_score, pattern_score,
            trail_score, clock_score, cognitive_score, speech_score, facial_score,
            final_score, risk_level, speech_skipped, facial_skipped,
            memory_details, reaction_details, pattern_details,
            speech_details, facial_details, trail_details, clock_details,
            test_variant, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        user["id"], session_id, req.memory_score, req.reaction_score, req.pattern_score,
        req.trail_score, req.clock_score, req.cognitive_score, req.speech_score, req.facial_score,
        req.final_score, req.risk_level, int(req.speech_skipped), int(req.facial_skipped),
        req.memory_details, req.reaction_details, req.pattern_details,
        req.speech_details, req.facial_details, req.trail_details, req.clock_details,
        req.test_variant, req.notes
    ))
    db.commit()
    assessment_id = cursor.lastrowid

    # Auto-create caregiver alert if risk is Medium or High
    if req.risk_level in ("Medium", "High"):
        caregiver = db.execute(
            "SELECT linked_caregiver_id FROM users WHERE id = ?", (user["id"],)
        ).fetchone()
        if caregiver and caregiver["linked_caregiver_id"]:
            db.execute("""
                INSERT INTO caregiver_alerts (caregiver_id, patient_id, assessment_id, message, risk_level)
                VALUES (?, ?, ?, ?, ?)
            """, (
                caregiver["linked_caregiver_id"],
                user["id"],
                assessment_id,
                f"{user['name']} scored {req.final_score}/100 — {req.risk_level} risk detected",
                req.risk_level
            ))
            db.commit()

    db.close()
    return {"success": True, "assessment_id": assessment_id, "session_id": session_id}


@router.get("/history")
def get_history(user=Depends(get_current_user)):
    db = get_db()
    if user["role"] == "Patient":
        rows = db.execute(
            "SELECT * FROM assessments WHERE user_id = ? ORDER BY created_at DESC", (user["id"],)
        ).fetchall()
    elif user["role"] in ("Doctor", "Admin"):
        rows = db.execute("""
            SELECT a.*, u.name as patient_name, u.age as patient_age
            FROM assessments a JOIN users u ON a.user_id = u.id
            ORDER BY a.created_at DESC LIMIT 100
        """).fetchall()
    elif user["role"] == "Caregiver":
        rows = db.execute("""
            SELECT a.*, u.name as patient_name, u.age as patient_age
            FROM assessments a JOIN users u ON a.user_id = u.id
            WHERE u.linked_caregiver_id = ?
            ORDER BY a.created_at DESC
        """, (user["id"],)).fetchall()
    else:
        rows = []
    db.close()
    return [dict(r) for r in rows]


@router.get("/history/{patient_id}")
def get_patient_history(patient_id: int, user=Depends(get_current_user)):
    if user["role"] not in ("Doctor", "Admin", "Caregiver"):
        raise HTTPException(status_code=403, detail="Access denied")
    db = get_db()
    rows = db.execute(
        "SELECT * FROM assessments WHERE user_id = ? ORDER BY created_at DESC", (patient_id,)
    ).fetchall()
    db.close()
    return [dict(r) for r in rows]


@router.get("/stats")
def get_stats(user=Depends(get_current_user)):
    if user["role"] not in ("Doctor", "Admin"):
        raise HTTPException(status_code=403, detail="Access denied")
    db = get_db()
    total = db.execute("SELECT COUNT(*) as c FROM assessments").fetchone()["c"]
    high_risk = db.execute("SELECT COUNT(*) as c FROM assessments WHERE risk_level = 'High'").fetchone()["c"]
    avg_score = db.execute("SELECT AVG(final_score) as a FROM assessments").fetchone()["a"] or 0
    total_patients = db.execute("SELECT COUNT(*) as c FROM users WHERE role = 'Patient'").fetchone()["c"]
    total_users = db.execute("SELECT COUNT(*) as c FROM users").fetchone()["c"]

    recent = db.execute("""
        SELECT a.*, u.name as patient_name
        FROM assessments a JOIN users u ON a.user_id = u.id
        ORDER BY a.created_at DESC LIMIT 10
    """).fetchall()

    db.close()
    return {
        "total_assessments": total,
        "high_risk_count": high_risk,
        "average_score": round(avg_score, 1),
        "total_patients": total_patients,
        "total_users": total_users,
        "recent_assessments": [dict(r) for r in recent],
    }


@router.get("/alerts")
def get_alerts(user=Depends(get_current_user)):
    db = get_db()
    if user["role"] == "Caregiver":
        rows = db.execute("""
            SELECT ca.*, u.name as patient_name
            FROM caregiver_alerts ca JOIN users u ON ca.patient_id = u.id
            WHERE ca.caregiver_id = ?
            ORDER BY ca.created_at DESC
        """, (user["id"],)).fetchall()
    elif user["role"] in ("Doctor", "Admin"):
        rows = db.execute("""
            SELECT ca.*, u.name as patient_name, c.name as caregiver_name
            FROM caregiver_alerts ca
            JOIN users u ON ca.patient_id = u.id
            JOIN users c ON ca.caregiver_id = c.id
            ORDER BY ca.created_at DESC LIMIT 50
        """).fetchall()
    else:
        rows = []
    db.close()
    return [dict(r) for r in rows]
