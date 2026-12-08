# DEEPSHIELD
### AI-Based Submarine Pressure Risk Prediction and Structural Failure Early Warning System

> **Academic Simulation Disclaimer:** DEEPSHIELD is an MCA final-year academic research and decision-support prototype. All datasets, telemetry, and model predictions are synthetic demonstrations of software workflows. It is **not** a certified submarine safety system and cannot prevent real submarine implosion or certify a vessel as safe.

---

## Project Structure

```
DeepShield/
├── frontend/               # React + Vite + Tailwind + Three.js / R3F + Framer Motion
├── backend/                # Django + DRF + JWT + ReportLab PDF + PyMySQL
├── ml_engine/              # Synthetic dataset generator, Scikit-learn & XGBoost pipelines
├── datasets/               # Generated synthetic academic CSV dataset
├── documentation/          # Architecture & academic documentation
└── README.md
```

---

## 1. Dataset Preparation & AI Model Training

From the project root:

```powershell
# Generate synthetic academic dataset (2,400 records)
$env:PYTHONPATH="."
backend\.venv\Scripts\python.exe -m ml_engine.generate_dataset

# Train Random Forest, Logistic Regression, XGBoost, and Isolation Forest
backend\.venv\Scripts\python.exe -m ml_engine.train_models
```

Trained model pipelines and `model_metrics.json` are saved to `ml_engine/artifacts/`.

---

## 2. Database Configuration (MySQL / Local SQLite)

Copy `backend/.env.example` to `backend/.env` and configure MySQL:

```env
DB_ENGINE=mysql
MYSQL_DATABASE=deepshield_db
MYSQL_USER=root
MYSQL_PASSWORD=your_mysql_password
MYSQL_HOST=127.0.0.1
MYSQL_PORT=3306
```

Create the MySQL database:
```sql
CREATE DATABASE deepshield_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

*(If `DB_ENGINE` is omitted or set to `sqlite`, Django uses `backend/db.sqlite3` for instant local academic testing.)*

Run migrations and seed initial simulated data:

```powershell
cd backend
.\.venv\Scripts\python.exe manage.py makemigrations
.\.venv\Scripts\python.exe manage.py migrate
.\.venv\Scripts\python.exe manage.py seed_deepshield
```

Seeded demo accounts:
- **Admin:** `admin` / `DeepShield@2026`
- **Researcher:** `researcher` / `Research@2026`

---

## 3. Application Startup Commands

### Backend (Django REST API)
```powershell
cd backend
.\.venv\Scripts\python.exe manage.py runserver 8000
```

### Frontend (React + Vite)
```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.
