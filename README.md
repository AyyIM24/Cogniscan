# 🧠 Cogniscan

> **An Advanced AI-Powered Early Cognitive Decline Detection System**

![Cogniscan Version](https://img.shields.io/badge/version-2.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![React](https://img.shields.io/badge/Frontend-React_19-61dafb.svg?logo=react)
![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688.svg?logo=fastapi)

Cogniscan is a state-of-the-art multimodal assessment platform designed to detect early signs of cognitive decline. By combining standard neuropsychological tests with cutting-edge **vocal acoustic analysis** and **facial expression monitoring**, Cogniscan delivers comprehensive insights into cognitive health.

---

## ✨ Key Features

### 🧩 Comprehensive Cognitive Testing
- **Memory Task**: Visual working memory and recall.
- **Reaction Task**: Psychomotor processing speed.
- **Pattern Task**: Visuospatial functioning and logic.
- **Trail Making Task**: Executive functioning and task-switching.
- **Clock Drawing Task**: Traditional cognitive screening digitized.

### 🎙️ AI-Powered Multimodal Analysis
- **Acoustic Speech Analysis**: Language-agnostic voice analysis (pitch, pause intervals, spectral centroid).
- **Facial Expression Tracking**: Real-time affective monitoring (expressiveness, latency, variety).

### 👥 Multi-Role Dashboards
- **Patient Portal**: Take assessments, view history, and track progress over time.
- **Caregiver Portal**: Monitor patient status and receive high-risk behavioral alerts.
- **Clinical Dashboard**: Deep-dive analytics, predictive scoring, and PDF report generation for Doctors and Admins.

### 🎨 Premium User Experience
- Immersive **Three.js** 3D particle background.
- Liquid layout animations with micro-interactions.
- Fully responsive modern glass-morphism aesthetic.

---

## 🏗️ Technology Stack

**Frontend**
- React 19 + Vite
- React Router DOM
- Three.js (WebGL rendering)
- Vanilla CSS with CSS Variables / Dark Mode natively implemented

**Backend**
- Python 3.10+
- FastAPI framework
- SQLite (WAL mode)
- librosa & soundfile (acoustic analysis)
- deepface (facial expressiveness)
- PyJWT & Passlib (Auth)

---

## 🚀 Quick Start

### 1. Clone the repository
```bash
git clone https://github.com/AyyIM24/Cogniscan.git
cd Cogniscan
```

### 2. Backend Setup
```bash
cd Backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python main.py
```
> The API will be available at `http://localhost:8000`

### 3. Frontend Setup
```bash
cd ../Frontend
npm install
npm run dev
```
> The application will safely hot-reload at `http://localhost:5173`

---

## 🔒 Security & Privacy

Cogniscan implements strict role-based access control (RBAC) and securely hashes passwords. Given the medical nature of the application data, patient assessment metrics are strictly gated to linked caregivers and authorized clinical staff.

---

## 📄 License

This project is open-sourced under the **MIT License**. See the `LICENSE` file for details.

---
*Created for the Hackathon by team Nakshetra.*
