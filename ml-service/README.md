# CourseBridge AI ML Service

Python FastAPI service for academic planning and learning insights.

## Run locally

```bash
cd ml-service
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

Open http://localhost:8000/docs to explore the API.

## Deploy on Render

Create a new Web Service from the CourseBridge-AI GitHub repository. Select the repository root and use the settings in `render.yaml`, or set:
- Root Directory: `ml-service`
- Build Command: `pip install -r requirements.txt`
- Start Command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
- Instance: Free

After deployment, verify `/health`.

## Current implementation status

These endpoints are starter analytics and transparent heuristics, not trained machine-learning models:
- Assignment time baseline: `POST /predict/assignment-time`
- Workload analysis: `POST /analyze/workload`
- Quiz performance insights: `POST /quiz/insights`
- Learning performance summaries: `POST /learning/insights`
- Assignment priority suggestions: `POST /schedule/priorities`
- Performance-based study recommendations: `POST /recommendations`

Do not send student data to this service from the browser until an authenticated server-to-server integration is added. Before production use, restrict CORS to the exact deployed website origin, add request authentication and rate limiting, and validate Supabase ownership in the Next.js server route. Train and evaluate personalized models only after sufficient student-approved data has been collected.
