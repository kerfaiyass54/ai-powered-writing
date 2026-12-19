"""Admin-managed multi-label emotion training and inference service.

The built-in dataset importer uses the official Google Research GoEmotions
train/dev/test TSV files. Models predict multiple emotions per text.
"""
from __future__ import annotations

import csv
import json
import os
import threading
import urllib.request
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import joblib
import numpy as np
from fastapi import BackgroundTasks, FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import f1_score, precision_score, recall_score
from sklearn.multiclass import OneVsRestClassifier
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import Pipeline
from sklearn.svm import LinearSVC

DATA_DIR = Path(os.getenv("EMOTION_DATA_DIR", "/data"))
DATASET_DIR = DATA_DIR / "goemotions"
MODEL_DIR = DATA_DIR / "models"
JOB_DIR = DATA_DIR / "jobs"
for directory in (DATASET_DIR, MODEL_DIR, JOB_DIR):
    directory.mkdir(parents=True, exist_ok=True)

GOEMOTIONS_BASE = "https://raw.githubusercontent.com/google-research/google-research/master/goemotions/data"
EMOTIONS = [
    "admiration", "amusement", "anger", "annoyance", "approval", "caring",
    "confusion", "curiosity", "desire", "disappointment", "disapproval",
    "disgust", "embarrassment", "excitement", "fear", "gratitude", "grief",
    "joy", "love", "nervousness", "optimism", "pride", "realization",
    "relief", "remorse", "sadness", "surprise", "neutral",
]
DATASET_INFO = {
    "id": "goemotions",
    "name": "GoEmotions (Google Research)",
    "source": "https://github.com/google-research/google-research/tree/master/goemotions",
    "paper": "https://aclanthology.org/2020.acl-main.372/",
    "language": "English",
    "task": "multi-label emotion classification",
    "labels": EMOTIONS,
    "status": "not_imported",
}

app = FastAPI(title="Emotion Model Service", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("CORS_ORIGINS", "http://localhost:4200").split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

_lock = threading.Lock()


def now() -> str:
    return datetime.now(timezone.utc).isoformat()


def read_json(path: Path, default: Any = None) -> Any:
    if not path.exists():
        return default
    return json.loads(path.read_text(encoding="utf-8"))


def write_json(path: Path, payload: Any) -> None:
    path.write_text(json.dumps(payload, indent=2), encoding="utf-8")


def dataset_ready() -> bool:
    return all((DATASET_DIR / name).exists() for name in ("train.tsv", "dev.tsv", "test.tsv"))


def parse_tsv(path: Path) -> tuple[list[str], list[list[str]]]:
    texts: list[str] = []
    labels: list[list[str]] = []
    with path.open(encoding="utf-8") as handle:
        reader = csv.reader(handle, delimiter="\t")
        for row in reader:
            if len(row) < 2:
                continue
            text = row[0].strip()
            if not text:
                continue
            try:
                indexes = [int(value) for value in row[1].split(",") if value.strip()]
            except ValueError:
                continue
            selected = [EMOTIONS[index] for index in indexes if 0 <= index < len(EMOTIONS)]
            if not selected:
                selected = ["neutral"]
            texts.append(text)
            labels.append(selected)
    return texts, labels


def load_splits() -> dict[str, tuple[list[str], list[list[str]]]]:
    if not dataset_ready():
        raise HTTPException(status_code=409, detail="Import the GoEmotions dataset before training.")
    return {split: parse_tsv(DATASET_DIR / f"{split}.tsv") for split in ("train", "dev", "test")}


def build_estimator(algorithm: str) -> Pipeline:
    if algorithm == "logistic_regression":
        classifier = OneVsRestClassifier(
            LogisticRegression(max_iter=1000, class_weight="balanced", solver="liblinear")
        )
    elif algorithm == "linear_svm":
        classifier = OneVsRestClassifier(LinearSVC(class_weight="balanced"))
    elif algorithm == "multinomial_nb":
        classifier = OneVsRestClassifier(MultinomialNB(alpha=0.5))
    else:
        raise HTTPException(status_code=400, detail="Unsupported algorithm.")
    return Pipeline([
        ("tfidf", TfidfVectorizer(ngram_range=(1, 2), min_df=2, max_features=180000, sublinear_tf=True)),
        ("classifier", classifier),
    ])


def score_matrix(model: Pipeline, texts: list[str]) -> np.ndarray:
    vector = model.named_steps["tfidf"].transform(texts)
    classifier = model.named_steps["classifier"]
    if hasattr(classifier, "predict_proba"):
        return np.asarray(classifier.predict_proba(vector), dtype=float)
    decision = np.asarray(classifier.decision_function(vector), dtype=float)
    if decision.ndim == 1:
        decision = decision.reshape(-1, 1)
    return 1.0 / (1.0 + np.exp(-np.clip(decision, -30, 30)))


def threshold_predictions(scores: np.ndarray, threshold: float = 0.35) -> np.ndarray:
    predicted = np.asarray(scores >= threshold, dtype=int)
    neutral_index = EMOTIONS.index("neutral")
    for row_index, row in enumerate(predicted):
        # Neutral is exclusive in GoEmotions; keep it only when no other label fires.
        if np.any(row[:neutral_index]):
            row[neutral_index] = 0
        if not np.any(row):
            row[int(np.argmax(scores[row_index]))] = 1
    return predicted


def score_model(model: Pipeline, texts: list[str], labels: list[list[str]]) -> dict[str, Any]:
    # Evaluation uses the same score threshold and neutral handling as inference.
    scores = score_matrix(model, texts)
    predicted = threshold_predictions(scores)
    from sklearn.preprocessing import MultiLabelBinarizer
    encoder = MultiLabelBinarizer(classes=EMOTIONS)
    expected = encoder.fit_transform(labels)
    return {
        "macroF1": round(float(f1_score(expected, predicted, average="macro", zero_division=0)), 4),
        "microF1": round(float(f1_score(expected, predicted, average="micro", zero_division=0)), 4),
        "weightedF1": round(float(f1_score(expected, predicted, average="weighted", zero_division=0)), 4),
        "macroPrecision": round(float(precision_score(expected, predicted, average="macro", zero_division=0)), 4),
        "macroRecall": round(float(recall_score(expected, predicted, average="macro", zero_division=0)), 4),
        "subsetAccuracy": round(float(np.mean(np.all(expected == predicted, axis=1))), 4),
        "examples": len(texts),
    }

def run_training(job_id: str, algorithm: str) -> None:
    job_path = JOB_DIR / f"{job_id}.json"
    job = read_json(job_path, {})
    job.update({"status": "running", "startedAt": now()})
    write_json(job_path, job)
    try:
        splits = load_splits()
        train_x, train_y = splits["train"]
        dev_x, dev_y = splits["dev"]
        if not train_x or not dev_x:
            raise ValueError("The imported training or validation split is empty.")
        from sklearn.preprocessing import MultiLabelBinarizer
        encoder = MultiLabelBinarizer(classes=EMOTIONS)
        train_matrix = encoder.fit_transform(train_y)
        estimator = build_estimator(algorithm)
        estimator.fit(train_x, train_matrix)
        validation = score_model(estimator, dev_x, dev_y)
        model_id = str(uuid.uuid4())
        artifact = MODEL_DIR / f"{model_id}.joblib"
        joblib.dump({"pipeline": estimator, "labels": EMOTIONS}, artifact)
        model = {
            "id": model_id,
            "name": f"GoEmotions {algorithm.replace('_', ' ').title()}",
            "algorithm": algorithm,
            "version": now(),
            "artifactPath": str(artifact),
            "labels": EMOTIONS,
            "validationMetrics": validation,
            "selectionMetric": "validationMetrics.macroF1",
            "status": "candidate",
            "createdAt": now(),
        }
        write_json(MODEL_DIR / f"{model_id}.json", model)
        job.update({
            "status": "completed", "modelId": model_id, "validationMetrics": validation,
            "completedAt": now(),
        })
    except Exception as exc:
        job.update({"status": "failed", "error": str(exc), "completedAt": now()})
    write_json(job_path, job)


class TrainRequest(BaseModel):
    algorithm: str = Field(pattern="^(logistic_regression|linear_svm|multinomial_nb)$")


class PredictRequest(BaseModel):
    text: str = Field(min_length=1, max_length=20000)
    threshold: float = Field(default=0.35, ge=0.05, le=0.95)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/api/v1/datasets")
def list_datasets() -> dict[str, Any]:
    info = dict(DATASET_INFO)
    info["status"] = "ready" if dataset_ready() else "not_imported"
    if dataset_ready():
        info["splits"] = {
            split: sum(1 for _ in (DATASET_DIR / f"{split}.tsv").open(encoding="utf-8"))
            for split in ("train", "dev", "test")
        }
    return {"items": [info]}


@app.post("/api/v1/datasets/goemotions/import")
def import_goemotions() -> dict[str, Any]:
    with _lock:
        try:
            for split in ("train", "dev", "test"):
                target = DATASET_DIR / f"{split}.tsv"
                request = urllib.request.Request(
                    f"{GOEMOTIONS_BASE}/{split}.tsv",
                    headers={"User-Agent": "AI-Powered-Writing-Emotion-Service/1.0"},
                )
                with urllib.request.urlopen(request, timeout=60) as response:
                    target.write_bytes(response.read())
            (DATASET_DIR / "emotions.txt").write_text("\n".join(EMOTIONS), encoding="utf-8")
        except Exception as exc:
            raise HTTPException(status_code=502, detail=f"Could not import official GoEmotions files: {exc}") from exc
    return {"dataset": DATASET_INFO, "status": "ready", "splits": {
        split: sum(1 for _ in (DATASET_DIR / f"{split}.tsv").open(encoding="utf-8"))
        for split in ("train", "dev", "test")
    }}


@app.post("/api/v1/training-jobs", status_code=202)
def create_training_job(payload: TrainRequest, background_tasks: BackgroundTasks) -> dict[str, Any]:
    if not dataset_ready():
        raise HTTPException(status_code=409, detail="Import GoEmotions before starting a training job.")
    job_id = str(uuid.uuid4())
    job = {
        "id": job_id, "algorithm": payload.algorithm, "datasetId": "goemotions",
        "status": "queued", "createdAt": now(),
    }
    write_json(JOB_DIR / f"{job_id}.json", job)
    background_tasks.add_task(run_training, job_id, payload.algorithm)
    return job


@app.get("/api/v1/training-jobs")
def list_training_jobs() -> dict[str, Any]:
    items = [read_json(path) for path in JOB_DIR.glob("*.json")]
    return {"items": sorted(items, key=lambda item: item.get("createdAt", ""), reverse=True)}


@app.get("/api/v1/training-jobs/{job_id}")
def get_training_job(job_id: str) -> dict[str, Any]:
    job = read_json(JOB_DIR / f"{job_id}.json")
    if not job:
        raise HTTPException(status_code=404, detail="Training job not found.")
    return job


@app.get("/api/v1/models")
def list_models() -> dict[str, Any]:
    items = [read_json(path) for path in MODEL_DIR.glob("*.json")]
    active = read_json(DATA_DIR / "active-model.json", {})
    for item in items:
        item["status"] = "active" if item["id"] == active.get("modelId") else "candidate"
    final_test = read_json(DATA_DIR / "final-test-evaluation.json", {})
    return {"items": sorted(items, key=lambda item: item.get("createdAt", ""), reverse=True),
            "activeModelId": active.get("modelId"), "finalTestModelId": final_test.get("modelId")}


@app.post("/api/v1/models/{model_id}/activate")
def activate_model(model_id: str) -> dict[str, Any]:
    model = read_json(MODEL_DIR / f"{model_id}.json")
    if not model or not Path(model.get("artifactPath", "")).exists():
        raise HTTPException(status_code=404, detail="Model or model artifact not found.")
    write_json(DATA_DIR / "active-model.json", {"modelId": model_id, "activatedAt": now()})
    return {"modelId": model_id, "status": "active", "activatedAt": now()}


@app.get("/api/v1/models/active")
def active_model() -> dict[str, Any]:
    active = read_json(DATA_DIR / "active-model.json")
    if not active:
        raise HTTPException(status_code=404, detail="No active emotion model has been selected.")
    model = read_json(MODEL_DIR / f"{active['modelId']}.json")
    if not model:
        raise HTTPException(status_code=404, detail="Active model metadata is missing.")
    return model


@app.post("/api/v1/models/{model_id}/evaluate-test")
def evaluate_final_test(model_id: str) -> dict[str, Any]:
    """Evaluate the admin-selected active candidate on the untouched test split once."""
    active = read_json(DATA_DIR / "active-model.json")
    if not active or active.get("modelId") != model_id:
        raise HTTPException(status_code=409, detail="Activate the selected model before final test evaluation.")
    marker_path = DATA_DIR / "final-test-evaluation.json"
    previous = read_json(marker_path)
    if previous:
        if previous.get("modelId") != model_id:
            raise HTTPException(status_code=409, detail="The holdout test split has already been used for another model.")
        return previous
    model_info = read_json(MODEL_DIR / f"{model_id}.json")
    if not model_info:
        raise HTTPException(status_code=404, detail="Model not found.")
    test_x, test_y = load_splits()["test"]
    bundle = joblib.load(model_info["artifactPath"])
    metrics = score_model(bundle["pipeline"], test_x, test_y)
    result = {"modelId": model_id, "metrics": metrics, "evaluatedAt": now()}
    model_info["testMetrics"] = metrics
    model_info["testEvaluatedAt"] = result["evaluatedAt"]
    write_json(MODEL_DIR / f"{model_id}.json", model_info)
    write_json(marker_path, result)
    return result


@app.post("/api/v1/predict")
def predict(payload: PredictRequest) -> dict[str, Any]:
    active = read_json(DATA_DIR / "active-model.json")
    if not active:
        raise HTTPException(status_code=409, detail="No active emotion model has been selected.")
    model_info = read_json(MODEL_DIR / f"{active['modelId']}.json")
    if not model_info:
        raise HTTPException(status_code=409, detail="Active model metadata is missing.")
    bundle = joblib.load(model_info["artifactPath"])
    pipeline: Pipeline = bundle["pipeline"]
    scores = score_matrix(pipeline, [payload.text])[0]
    ranked = sorted(
        [{"emotion": label, "score": round(float(score), 4)}
         for label, score in zip(EMOTIONS, scores)],
        key=lambda item: item["score"], reverse=True,
    )
    selected = [item for item in ranked if item["score"] >= payload.threshold]
    if any(item["emotion"] != "neutral" for item in selected):
        selected = [item for item in selected if item["emotion"] != "neutral"]
    if not selected and ranked:
        selected = ranked[:1]
    return {
        "modelId": model_info["id"], "modelName": model_info["name"],
        "predictions": selected, "allScores": ranked,
        "multiLabel": True, "threshold": payload.threshold,
        "notice": "Emotion labels are model estimates, not definitive statements about a person's feelings.",
    }


class AnalyzeRequest(BaseModel):
    text: str = Field(min_length=1, max_length=20000)
    threshold: float = Field(default=0.35, ge=0.05, le=0.95)


@app.post("/api/v1/analyze")
def analyze(payload: AnalyzeRequest) -> dict[str, Any]:
    """Combine the active ML model's multi-label scores with an optional LLM explanation."""
    prediction = predict(PredictRequest(text=payload.text, threshold=payload.threshold))
    key = os.getenv("OPENAI_API_KEY", "").strip()
    if not key:
        labels = ", ".join(item["emotion"] for item in prediction["predictions"]) or "no clear emotion"
        return {
            **prediction,
            "agentUsed": False,
            "agentConclusion": f"The model detected these possible expressed emotions: {labels}. Treat these as text-based estimates, not facts about the writer.",
        }

    model_name = os.getenv("EMOTION_AGENT_MODEL", "gpt-4o-mini")
    base_url = os.getenv("EMOTION_AGENT_BASE_URL", "https://api.openai.com/v1").rstrip("/")
    prompt = {
        "text": payload.text[:8000],
        "modelPredictions": prediction["predictions"],
        "instruction": (
            "Explain the model's emotion predictions in 2-4 sentences. Describe only what the text "
            "communicates; do not claim to know the writer's actual internal feelings. Do not change "
            "or add emotion labels. Mention ambiguity when appropriate. Return plain text only."
        ),
    }
    request = urllib.request.Request(
        f"{base_url}/chat/completions",
        data=json.dumps({
            "model": model_name,
            "temperature": 0.2,
            "messages": [
                {"role": "system", "content": "You are a careful text-emotion analysis assistant. The classifier is the source of emotion labels; you explain its output without overstating certainty."},
                {"role": "user", "content": json.dumps(prompt)},
            ],
        }).encode("utf-8"),
        headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(request, timeout=30) as response:
            result = json.loads(response.read().decode("utf-8"))
        conclusion = result["choices"][0]["message"]["content"].strip()
        if not conclusion:
            raise ValueError("The explanation model returned an empty response.")
        return {**prediction, "agentUsed": True, "agentConclusion": conclusion}
    except Exception:
        labels = ", ".join(item["emotion"] for item in prediction["predictions"]) or "no clear emotion"
        return {
            **prediction,
            "agentUsed": False,
            "agentConclusion": f"The model detected these possible expressed emotions: {labels}. The AI explanation was unavailable, so this is a basic model summary.",
        }
