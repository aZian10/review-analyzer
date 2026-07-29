# Review Analyzer

A desktop-style web application that processes thousands of product reviews stored in Excel files and extracts the main technical problem using an AI model.

## Features

- **Upload Modes**: Upload a single Excel file or an entire folder of Excel files
- **Token Optimization**: Optionally translate reviews to English before AI analysis to reduce token usage
- **AI Analysis**: Extract error type, affected component, severity, and summary from each review
- **Dashboard**: Real-time statistics including files, reviews, tokens, costs, and savings
- **Results Table**: Searchable, paginated data table with sticky headers and severity badges
- **Export**: Export results as Excel (.xlsx) or JSON

## Architecture

```
Frontend (HTML/CSS/JS)  ----HTTP---->  Backend (FastAPI)
                                            |
                                      [Services Layer]
                                      [Analyzer / Translator / Excel]
```

- **Frontend**: Served as static files, communicates with backend via REST API
- **Backend**: FastAPI with modular services for analysis, translation, and Excel handling
- **AI**: Configurable LLM integration (OpenAI API or fallback keyword-based analysis)
- **Data**: Pandas + openpyxl for Excel processing

## Folder Structure

```
review-analyzer/
├── frontend/
│   ├── index.html
│   ├── css/
│   │   ├── reset.css
│   │   ├── variables.css
│   │   ├── layout.css
│   │   ├── components.css
│   │   └── dashboard.css
│   ├── js/
│   │   ├── app.js
│   │   ├── api.js
│   │   ├── uploader.js
│   │   ├── dashboard.js
│   │   ├── table.js
│   │   └── utils.js
│   └── assets/
├── backend/
│   ├── main.py
│   ├── routes.py
│   ├── services.py
│   ├── analyzer.py
│   ├── translator.py
│   ├── excel.py
│   ├── uploads/
│   └── exports/
├── requirements.txt
└── README.md
```

## Prerequisites

- **Python 3.10+** installed from [python.org](https://python.org) (not the Microsoft Store)

## Installation

```bash
# Clone the repository
git clone <repo-url>
cd review-analyzer

# Create a virtual environment
python -m venv .venv

# Activate it
# Windows (Command Prompt):
.venv\Scripts\activate
# Windows (PowerShell):
.venv\Scripts\Activate.ps1
# macOS / Linux:
source .venv/bin/activate

# Install backend dependencies
pip install -r requirements.txt
```

> **Windows note:** If `python` opens the Microsoft Store, use `py` instead:
> ```bash
> py -m venv .venv
> .venv\Scripts\activate
> pip install -r requirements.txt
> ```
> Or disable the Microsoft Store alias in **Settings → Apps → Advanced app settings → App execution aliases**.

## Running Backend

```bash
# Using the virtual environment (recommended):
python backend/main.py

# Or using the launcher script:
# Windows (Command Prompt):
run.bat
# Windows (PowerShell):
.\run.ps1
```

The API server starts at `http://localhost:8000`.

Optionally set environment variables for LLM integration:
```bash
# Windows (Command Prompt):
set OPENAI_API_KEY=sk-your-key
set TRANSLATION_API_URL=https://api.deepl.com/v2/translate
set TRANSLATION_API_KEY=your-key

# Windows (PowerShell):
$env:OPENAI_API_KEY = "sk-your-key"
$env:TRANSLATION_API_URL = "https://api.deepl.com/v2/translate"
$env:TRANSLATION_API_KEY = "your-key"

# macOS / Linux:
export OPENAI_API_KEY=sk-your-key
export TRANSLATION_API_URL=https://api.deepl.com/v2/translate
export TRANSLATION_API_KEY=your-key
```

## Running Frontend

Open `frontend/index.html` in a browser, or serve it with any static server:

```bash
# Using Python
cd frontend
python -m http.server 3000
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/upload` | Upload Excel file(s) |
| POST | `/api/analyze` | Run AI analysis on reviews |
| POST | `/api/export` | Export results |
| GET | `/api/stats` | Get current statistics |
| GET | `/api/download/{filename}` | Download exported file |

## Screenshots

*Screenshots would be added here after running the application.*

## Future Improvements

- Real-time streaming analysis with WebSocket
- User authentication and multi-tenant support
- Advanced filtering and chart visualizations
- Support for more file formats (PDF, DOCX)
- Batch processing with progress tracking via WebSocket
- Integration with cloud storage providers
