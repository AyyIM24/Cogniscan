from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, EmailStr
from passlib.context import CryptContext
from jose import jwt, JWTError
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from datetime import datetime, timedelta
from models import get_db

router = APIRouter(prefix="/api/auth", tags=["auth"])

SECRET_KEY = "cogniscan-hackathon-secret-2026"
ALGORITHM = "HS256"
TOKEN_EXPIRE_HOURS = 24

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()


class RegisterRequest(BaseModel):
    name: str
    email: str
    password: str
    role: str = "Patient"
    age: int | None = None
    gender: str | None = None
    phone: str | None = None


class LoginRequest(BaseModel):
    email: str
    password: str


class UpdateProfileRequest(BaseModel):
    name: str | None = None
    age: int | None = None
    gender: str | None = None
    medical_history: str | None = None
    phone: str | None = None
    linked_caregiver_id: int | None = None


def create_token(user_id: int, role: str):
    expire = datetime.utcnow() + timedelta(hours=TOKEN_EXPIRE_HOURS)
    payload = {"sub": str(user_id), "role": role, "exp": expire}
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = int(payload.get("sub"))
    except (JWTError, ValueError):
        raise HTTPException(status_code=401, detail="Invalid token")

    db = get_db()
    user = db.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
    db.close()
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return dict(user)


@router.post("/register")
def register(req: RegisterRequest):
    db = get_db()
    existing = db.execute("SELECT id FROM users WHERE email = ?", (req.email,)).fetchone()
    if existing:
        db.close()
        raise HTTPException(status_code=400, detail="Email already registered")

    hashed = pwd_context.hash(req.password)
    cursor = db.execute(
        "INSERT INTO users (name, email, password_hash, role, age, gender, phone) VALUES (?, ?, ?, ?, ?, ?, ?)",
        (req.name, req.email, hashed, req.role, req.age, req.gender, req.phone)
    )
    db.commit()
    user_id = cursor.lastrowid
    db.close()

    return {"success": True, "message": "Account created successfully"}


@router.post("/login")
def login(req: LoginRequest):
    db = get_db()
    user = db.execute("SELECT * FROM users WHERE email = ?", (req.email,)).fetchone()
    db.close()

    if not user or not pwd_context.verify(req.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    token = create_token(user["id"], user["role"])
    return {
        "success": True,
        "token": token,
        "user": {
            "id": user["id"],
            "name": user["name"],
            "email": user["email"],
            "role": user["role"],
            "age": user["age"],
            "gender": user["gender"],
        }
    }


@router.get("/me")
def get_me(user=Depends(get_current_user)):
    return {
        "id": user["id"],
        "name": user["name"],
        "email": user["email"],
        "role": user["role"],
        "age": user["age"],
        "gender": user["gender"],
        "medical_history": user["medical_history"],
        "phone": user["phone"],
        "linked_caregiver_id": user["linked_caregiver_id"],
        "created_at": user["created_at"],
    }


@router.put("/profile")
def update_profile(req: UpdateProfileRequest, user=Depends(get_current_user)):
    db = get_db()
    updates = []
    values = []
    for field in ["name", "age", "gender", "medical_history", "phone", "linked_caregiver_id"]:
        val = getattr(req, field, None)
        if val is not None:
            updates.append(f"{field} = ?")
            values.append(val)

    if updates:
        values.append(user["id"])
        db.execute(f"UPDATE users SET {', '.join(updates)} WHERE id = ?", values)
        db.commit()
    db.close()
    return {"success": True, "message": "Profile updated"}


@router.get("/users")
def get_all_users(user=Depends(get_current_user)):
    if user["role"] not in ("Admin", "Doctor"):
        raise HTTPException(status_code=403, detail="Admin or Doctor access required")
    db = get_db()
    users = db.execute("SELECT id, name, email, role, age, gender, phone, created_at FROM users").fetchall()
    db.close()
    return [dict(u) for u in users]


@router.get("/patients")
def get_patients(user=Depends(get_current_user)):
    db = get_db()
    if user["role"] == "Caregiver":
        patients = db.execute(
            "SELECT id, name, email, age, gender, phone, created_at FROM users WHERE linked_caregiver_id = ?",
            (user["id"],)
        ).fetchall()
    elif user["role"] in ("Doctor", "Admin"):
        patients = db.execute(
            "SELECT id, name, email, age, gender, phone, created_at FROM users WHERE role = 'Patient'"
        ).fetchall()
    else:
        db.close()
        raise HTTPException(status_code=403, detail="Access denied")
    db.close()
    return [dict(p) for p in patients]
