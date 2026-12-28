# CourseBridge AI

CourseBridge AI is a student-built academic workspace for high-school and college students. It brings courses, assignments, notes, study support, learning analytics, and transparent ML experiments together.

## Student features
- Course, assignment, calendar, notes, and grade management.
- AI Study Buddy, syllabus organization, quizzes, flashcards, and study planning.
- **Student Insights:** progress trends and topic-level learning records.
- **Personalized recommendations:** highlights topics with lower recorded performance.
- **Adaptive practice:** quiz generation receives learning-history guidance and adjusts its focus.
- **Workload analysis:** surfaces deadlines and potentially heavy periods.
- **Assignment-time estimation:** a transparent starter baseline, then a student-history K-nearest-neighbors (KNN) regressor after at least three real completion-time examples.
- **Research & Experiments:** documents model methods, limitations, sample sizes, and evaluation plans.

## Machine-learning methodology
The personalized assignment-time endpoint uses KNN regression. Features are assignment type, difficulty, and estimated workload; the target is the student's recorded actual completion time. The model uses up to five nearest examples with distance weighting. It requires at least three examples and should be evaluated on held-out records using mean absolute error (MAE). The app labels the initial estimate as a baseline until enough personal examples exist.

Other features are deliberately labeled separately:
- Workload risk is deadline/effort rule-based analysis.
- Learning analytics summarize recorded scores.
- Quiz guidance uses recorded topic performance as adaptive prompting, not a separately trained deep-learning model.

Do not claim accuracy or improvement until experiments have been run and results recorded. Collect only learning data the student has permission to use.

## Technology
- Next.js 15 / React 19
- Supabase authentication and workspace persistence
- Google Gemini for study assistance and quiz generation
- FastAPI ML service hosted on Render
- KNN regression implemented in the ML service
- Vercel, GitHub

## Environment
Set the existing Supabase and Gemini variables as documented in `env.example`. For personalized time prediction, set the server-side Vercel environment variable `ML_SERVICE_URL` to the deployed Render service URL (for example, `https://your-service.onrender.com`). Do not prefix this URL with `NEXT_PUBLIC_`.

## Local development
```bash
npm install
npm run dev
```

The ML service can be run from `ml-service` with `pip install -r requirements.txt` and `uvicorn main:app --reload`.

---
*CourseBridge AI — Connecting students to smarter learning.*
