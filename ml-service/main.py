from datetime import date, datetime
import os
from typing import Literal, Optional

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(
    title="CourseBridge AI ML Service",
    version="0.1.0",
    description="A privacy-conscious API for academic planning and learning insights.",
)

# Configure CORS_ORIGINS in Render with comma-separated deployed app origins.
# Local development origins remain available for localhost testing.
configured_origins = [
    origin.strip().rstrip("/")
    for origin in os.getenv("CORS_ORIGINS", "https://coursebridge-ai.vercel.app").split(",")
    if origin.strip()
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=list(dict.fromkeys([
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        *configured_origins,
    ])),
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type", "Authorization"],
)


class AssignmentEstimateRequest(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    subject: str = Field(min_length=1, max_length=100)
    assignment_type: Literal["homework", "quiz", "test", "project", "essay", "reading", "other"] = "other"
    difficulty: int = Field(default=3, ge=1, le=5)
    estimated_workload: int = Field(default=3, ge=1, le=5)
    prior_minutes: Optional[int] = Field(default=None, ge=5, le=1440)


class WorkloadItem(BaseModel):
    title: str
    due_date: date
    estimated_minutes: int = Field(ge=5, le=1440)
    is_complete: bool = False


class WorkloadRequest(BaseModel):
    assignments: list[WorkloadItem] = Field(default_factory=list, max_length=200)


class QuizSignal(BaseModel):
    topic: str
    correct: bool
    response_seconds: Optional[int] = Field(default=None, ge=1, le=3600)


class QuizInsightsRequest(BaseModel):
    answers: list[QuizSignal] = Field(default_factory=list, max_length=500)


class LearningSignal(BaseModel):
    subject: str
    topic: str
    score_percent: float = Field(ge=0, le=100)
    attempts: int = Field(default=1, ge=1, le=1000)


class LearningInsightsRequest(BaseModel):
    signals: list[LearningSignal] = Field(default_factory=list, max_length=1000)


class ScheduleItem(BaseModel):
    id: str
    title: str
    due_date: date
    estimated_minutes: int = Field(ge=5, le=1440)
    difficulty: int = Field(default=3, ge=1, le=5)


@app.get("/")
def root():
    return {"service": "CourseBridge AI ML Service", "status": "ok", "version": "0.1.0"}


@app.get("/health")
def health():
    return {"status": "healthy"}


@app.post("/predict/assignment-time")
def predict_assignment_time(payload: AssignmentEstimateRequest):
    """Transparent starter estimate; not a trained ML prediction yet."""
    base_minutes = {
        "homework": 35,
        "quiz": 25,
        "test": 60,
        "project": 150,
        "essay": 120,
        "reading": 40,
        "other": 45,
    }[payload.assignment_type]
    estimate = round(base_minutes * (0.75 + payload.difficulty * 0.18) * (0.75 + payload.estimated_workload * 0.15))
    if payload.prior_minutes is not None:
        estimate = round((estimate + payload.prior_minutes) / 2)
    return {
        "estimated_minutes": max(10, estimate),
        "method": "transparent_baseline",
        "message": "Starter estimate only. It will become personalized when enough student-approved completion history is available.",
    }


@app.post("/analyze/workload")
def analyze_workload(payload: WorkloadRequest):
    today = date.today()
    upcoming = [
        item for item in payload.assignments
        if not item.is_complete and item.due_date >= today
    ]
    total_minutes = sum(item.estimated_minutes for item in upcoming)
    by_day: dict[str, int] = {}
    for item in upcoming:
        key = item.due_date.isoformat()
        by_day[key] = by_day.get(key, 0) + item.estimated_minutes
    overloaded = [
        {"date": day, "estimated_minutes": minutes}
        for day, minutes in sorted(by_day.items()) if minutes >= 180
    ]
    return {
        "upcoming_assignment_count": len(upcoming),
        "total_estimated_minutes": total_minutes,
        "total_estimated_hours": round(total_minutes / 60, 1),
        "daily_workload": [
            {"date": day, "estimated_minutes": minutes}
            for day, minutes in sorted(by_day.items())
        ],
        "potentially_heavy_days": overloaded,
        "method": "rule_based_analysis",
    }


@app.post("/quiz/insights")
def quiz_insights(payload: QuizInsightsRequest):
    totals: dict[str, dict[str, int]] = {}
    for answer in payload.answers:
        entry = totals.setdefault(answer.topic, {"correct": 0, "attempts": 0})
        entry["attempts"] += 1
        entry["correct"] += int(answer.correct)
    topics = [
        {
            "topic": topic,
            "attempts": values["attempts"],
            "accuracy_percent": round(values["correct"] / values["attempts"] * 100),
            "suggested_difficulty": (
                "increase" if values["correct"] / values["attempts"] >= 0.85 and values["attempts"] >= 3
                else "review" if values["correct"] / values["attempts"] < 0.6
                else "maintain"
            ),
        }
        for topic, values in sorted(totals.items())
    ]
    return {"topics": topics, "method": "performance_rules", "note": "Difficulty guidance is a starter heuristic, not a trained adaptive model."}


@app.post("/learning/insights")
def learning_insights(payload: LearningInsightsRequest):
    by_subject: dict[str, list[float]] = {}
    by_topic: dict[str, list[float]] = {}
    for signal in payload.signals:
        by_subject.setdefault(signal.subject, []).append(signal.score_percent)
        by_topic.setdefault(signal.topic, []).append(signal.score_percent)
    average = lambda values: round(sum(values) / len(values), 1) if values else None
    return {
        "subject_averages": [
            {"subject": key, "average_score_percent": average(values)}
            for key, values in sorted(by_subject.items())
        ],
        "topics_to_review": [
            {"topic": key, "average_score_percent": average(values)}
            for key, values in sorted(by_topic.items()) if average(values) < 70
        ],
        "method": "descriptive_analytics",
        "note": "Pattern recognition will require enough historical data before clustering or personalized trend models are enabled.",
    }


@app.post("/schedule/priorities")
def schedule_priorities(items: list[ScheduleItem]):
    today = date.today()
    ranked = sorted(
        items,
        key=lambda item: (
            item.due_date,
            -item.difficulty,
            -item.estimated_minutes,
        ),
    )
    return {
        "priorities": [
            {
                **item.model_dump(mode="json"),
                "days_until_due": (item.due_date - today).days,
                "priority_rank": index + 1,
            }
            for index, item in enumerate(ranked)
        ],
        "method": "deadline_and_effort_heuristic",
        "note": "This creates editable priority suggestions; it does not schedule calendar availability yet.",
    }


@app.post("/recommendations")
def recommendations(payload: LearningInsightsRequest):
    weak = [
        signal for signal in payload.signals
        if signal.score_percent < 70
    ]
    return {
        "recommendations": [
            {
                "subject": signal.subject,
                "topic": signal.topic,
                "reason": f"Recent recorded score: {signal.score_percent:.0f}%.",
                "suggested_action": "Review notes, complete a short practice set, then retry a quiz.",
            }
            for signal in weak[:10]
        ],
        "method": "performance_based_rules",
        "note": "Recommendations are based only on the signals submitted in this request.",
    }


class TimeTrainingExample(BaseModel):
    assignment_type: Literal["homework", "quiz", "test", "project", "essay", "reading", "other"]
    difficulty: int = Field(ge=1, le=5)
    estimated_workload: int = Field(ge=1, le=5)
    actual_minutes: int = Field(ge=5, le=1440)


class PersonalizedTimeRequest(BaseModel):
    assignment_type: Literal["homework", "quiz", "test", "project", "essay", "reading", "other"]
    difficulty: int = Field(ge=1, le=5)
    estimated_workload: int = Field(ge=1, le=5)
    training_examples: list[TimeTrainingExample] = Field(min_length=3, max_length=500)


@app.post("/predict/personalized-time")
def personalized_time(payload: PersonalizedTimeRequest):
    """K-nearest-neighbors regression over student-provided completion history."""
    # Assignment type is categorical, not ordinal. Treating the category index
    # as a number would falsely imply that some assignment types are inherently closer.
    ranked = []
    for example in payload.training_examples:
        type_distance = 0.0 if example.assignment_type == payload.assignment_type else 1.0
        difficulty_distance = (payload.difficulty - example.difficulty) / 4
        workload_distance = (payload.estimated_workload - example.estimated_workload) / 4
        distance = (
            type_distance ** 2
            + difficulty_distance ** 2
            + workload_distance ** 2
        ) ** 0.5
        ranked.append((distance, example.actual_minutes))
    neighbors = sorted(ranked, key=lambda item: item[0])[:min(5, len(ranked))]
    weights = [1 / (distance + 0.25) for distance, _ in neighbors]
    estimate = round(sum(weight * minutes for weight, (_, minutes) in zip(weights, neighbors)) / sum(weights))
    return {
        "estimated_minutes": max(5, min(1440, estimate)),
        "method": "student_history_knn_regression",
        "training_examples": len(payload.training_examples),
        "neighbors_used": len(neighbors),
        "note": "Personalized estimate from the student's own recorded completion history; evaluate with held-out examples and MAE."
    }
