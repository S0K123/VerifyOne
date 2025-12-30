# VerifyOne — Simple Product Fraud Check

VerifyOne is a lightweight, full‑stack tool for assessing potential fraud risk on e‑commerce product pages and manual transaction scenarios. It scrapes public product information, runs a multi‑factor analysis, and presents a clear score with reasons and a simple chat assistant.

## Features

- Analyze product links and compute a risk score with reasons
- Overview and Fraud Analysis views
- Dashboard with charts and data completeness indicator
- Compare view to contrast two prior analyses
- Manual Risk Check form (transaction simulation)
- Chat assistant that answers questions about price, seller, rating, risk level, and reasons

## Architecture

- Frontend (React, Create React App)
  - Pages: Home, Product, Dashboard, Compare, RiskCheck
  - Calls `/api/*` endpoints exposed by the backend
- Backend (Express, port 5000)
  - `/api/analyze` → scrape product + call ML
  - `/api/chat` → proxy chat to ML
  - `/api/risk-check` → manual risk computation via ML
- ML Service (Flask, port 5001)
  - `/analyze` → compute multi-factor risk from product data
  - `/chat` → answer product/risk questions (OpenAI optional)
  - `/risk-check` → manual transaction risk

## Prerequisites

- Node.js 18+
- Python 3.10+
- Git

## Quick Start

1. ML service (port 5001):

```bash
cd ML
pip install -r requirements.txt
python app.py
```

2. Backend (port 5000):

```bash
cd Backend
npm install
npm start
```

3. Frontend (port 3000 by default):

```bash
cd Frontend
npm install
npm start
```

- If port 3000 is busy, CRA will offer the next port automatically. On Windows PowerShell you can also set a port explicitly:

```powershell
$env:PORT=3001; npm start
```

## Configuration

- Backend
  - `ML_URL` (optional): defaults to `http://localhost:5001`
  - `MONGO_URI` (optional): only used if you enable DB features
- ML Service
  - `OPENAI_API_KEY` (optional): enables LLM responses for `/chat`
  - `OPENAI_MODEL` (optional): defaults to `gpt-4o-mini`
- Frontend
  - `REACT_APP_API_URL` (optional for deployments). Locally, the client falls back to `http://localhost:5000` if needed.

## Usage

- Home: paste a product URL and click “Analyze Product”
- Product page:
  - Overview: product title, seller, price, rating, images
  - Fraud Analysis: risk level, final score, reasons, data completeness
  - Chat: ask “price”, “seller”, “rating”, “risk”, “reviews”, “summary”, etc.
- Dashboard: explore charts and metrics
- Compare: select two items from local analysis history
- Risk Check: simulate order/transaction signals and run risk evaluation

## API Overview

- POST `/api/analyze`
  - Body: `{ "productLink": "https://..." }`
  - Returns: product + analysis (scores, `risk_level`, reasons)
- POST `/api/chat`
  - Body: `{ analysis, product, question }`
  - Returns: `{ answer }`
- POST `/api/risk-check`
  - Body: transaction fields (e.g., `orderValue`, `paymentAttempts`, etc.)
  - Returns: risk summary and probabilities

## Project Structure

```
fraud-detection-frontend/
├─ Frontend/           # React app
│  ├─ src/components/  # UI widgets & charts
│  ├─ src/pages/       # Home, Product, Dashboard, Compare, RiskCheck
│  └─ src/api/         # client.js
├─ Backend/            # Express server
│  ├─ src/controllers/ # analyze, chat, risk
│  ├─ src/routes/      # /api routes
│  └─ src/services/    # scraper, ML proxy
└─ ML/                 # Flask ML service
   └─ app.py           # endpoints & scoring
```

## Troubleshooting

- Frontend cache/ENOSPC issues:
  - Clear CRA cache or run with caching disabled:
  - PowerShell: `$env:BABEL_DISABLE_CACHE='1'; npm start`
- Ports in use:
  - Frontend: choose next port or set `$env:PORT=3001`
  - Backend: ensure 5000 is free
  - ML: ensure 5001 is free
- ML service not reachable:
  - Confirm `http://127.0.0.1:5001` responds
  - Ensure backend `ML_URL` points to the correct ML URL

## Security

- Do not commit secrets (.env, API keys)
- Use environment variables for sensitive configuration

## License

Add a LICENSE file (e.g., MIT) to declare project licensing.
