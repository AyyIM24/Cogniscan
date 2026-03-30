import sqlite3
import os
from datetime import datetime

DB_PATH = os.path.join(os.path.dirname(__file__), "cogniscan.db")


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL")
    return conn


def init_db():
    conn = get_db()
    conn.executescript("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            role TEXT NOT NULL DEFAULT 'Patient',
            age INTEGER,
            gender TEXT,
            medical_history TEXT DEFAULT '',
            phone TEXT DEFAULT '',
            linked_caregiver_id INTEGER,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (linked_caregiver_id) REFERENCES users(id)
        );

        CREATE TABLE IF NOT EXISTS assessments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            session_id TEXT UNIQUE NOT NULL,
            memory_score REAL,
            reaction_score REAL,
            pattern_score REAL,
            trail_score REAL,
            clock_score REAL,
            cognitive_score REAL,
            speech_score REAL,
            facial_score REAL,
            final_score REAL,
            risk_level TEXT,
            speech_skipped INTEGER DEFAULT 0,
            facial_skipped INTEGER DEFAULT 0,
            memory_details TEXT,
            reaction_details TEXT,
            pattern_details TEXT,
            speech_details TEXT,
            facial_details TEXT,
            trail_details TEXT,
            clock_details TEXT,
            test_variant INTEGER DEFAULT 0,
            notes TEXT,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id)
        );

        CREATE TABLE IF NOT EXISTS caregiver_alerts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            caregiver_id INTEGER NOT NULL,
            patient_id INTEGER NOT NULL,
            assessment_id INTEGER NOT NULL,
            message TEXT NOT NULL,
            risk_level TEXT NOT NULL,
            is_read INTEGER DEFAULT 0,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (caregiver_id) REFERENCES users(id),
            FOREIGN KEY (patient_id) REFERENCES users(id),
            FOREIGN KEY (assessment_id) REFERENCES assessments(id)
        );
    """)
    conn.commit()
    conn.close()


if __name__ == "__main__":
    init_db()
    print("Database initialized successfully.")
