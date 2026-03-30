# 🤝 Contributing to Cogniscan

Thank you for your interest in contributing to **Cogniscan**! We welcome contributions from the community to make early cognitive decline detection more accessible.

## 📋 Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Workflow](#development-workflow)
- [Pull Request Process](#pull-request-process)
- [Coding Guidelines](#coding-guidelines)

## 📜 Code of Conduct

This project follows the [Contributor Covenant Code of Conduct](https://www.contributor-covenant.org/version/2/1/code_of_conduct/). By contributing, you agree to uphold a respectful and inclusive environment.

## 🚀 Getting Started

1. **Fork** the repository
2. **Clone** your fork:
   ```bash
   git clone https://github.com/<your-username>/cogniscan.git
   cd cogniscan
   ```
3. **Set up the backend:**
   ```bash
   cd Backend
   python -m venv venv
   source venv/bin/activate   # Windows: venv\Scripts\activate
   pip install -r requirements.txt
   ```
4. **Set up the frontend:**
   ```bash
   cd Frontend
   npm install
   ```

## 🔄 Development Workflow

1. Create a new branch for your feature or fix:
   ```bash
   git checkout -b feat/your-feature-name
   ```
2. Make your changes and test them locally
3. Commit with a descriptive message following [Conventional Commits](https://www.conventionalcommits.org/):
   ```
   feat: add voice analysis filtering
   fix: resolve PDF download timeout
   docs: update API endpoint documentation
   ```
4. Push your branch and open a Pull Request

## 🔀 Pull Request Process

1. Ensure your code builds and runs without errors
2. Update documentation if you've changed APIs
3. Provide a clear description of your changes
4. Link any related issues
5. Request review from maintainers

## 📐 Coding Guidelines

### Frontend (React + Vite)
- Use functional components with hooks
- Follow the existing file structure in `src/screens/` and `src/components/`
- Maintain consistent CSS variable usage from `index.css`

### Backend (FastAPI + Python)
- Follow PEP 8 style guidelines
- Add docstrings to all functions
- Use Pydantic models for request/response validation
- Keep database operations in `models.py`

### General
- Keep commits atomic and focused
- Write meaningful commit messages
- Test changes before submitting PRs

---

**Questions?** Open an issue or reach out to the maintainers. We're happy to help! 🧠
