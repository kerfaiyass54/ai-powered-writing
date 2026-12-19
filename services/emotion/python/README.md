# Emotion Model Service

This service trains and serves **multi-label emotion classifiers**. It is not a
positive/negative sentiment classifier: one text may express several emotions.

## Real dataset

The built-in importer downloads the official Google Research
[GoEmotions](https://github.com/google-research/google-research/tree/master/goemotions)
train/dev/test TSV files. The dataset contains 58,009 English Reddit comments
annotated for 27 emotions plus neutral. The official files use a fixed split:
43,410 training, 5,426 validation and 5,427 test examples.

Labels include admiration, amusement, anger, annoyance, approval, caring,
confusion, curiosity, desire, disappointment, disapproval, disgust,
embarrassment, excitement, fear, gratitude, grief, joy, love, nervousness,
optimism, pride, realization, relief, remorse, sadness, surprise and neutral.

GoEmotions is multi-label. A text may have multiple emotion labels; do not force
it into a single mutually-exclusive class. The dataset is English-only and has
known Reddit-source and annotation limitations. Review the
[paper](https://aclanthology.org/2020.acl-main.372/) before using a trained model
outside experimentation.

## Local run

Install the dependencies in requirements.txt and run the Uvicorn application
emotion_service.main:app on port 8005. Set EMOTION_DATA_DIR=./data for local
artifacts. The repository Docker Compose stack configures persistent storage.

## Admin workflow

1. POST /api/v1/datasets/goemotions/import downloads the official split files.
2. POST /api/v1/training-jobs with logistic_regression, linear_svm, or
   multinomial_nb starts a background training experiment.
3. GET /api/v1/training-jobs reports job state and validation metrics.
4. GET /api/v1/models lists candidate models.
5. POST /api/v1/models/{id}/activate selects the model used for inference.
6. POST /api/v1/models/{id}/evaluate-test runs the untouched test split once,
   and only for the active model. The first final test evaluation locks the
   holdout to that model so it is not reused to compare candidates.
7. POST /api/v1/predict returns ranked emotion labels and scores. POST
   /api/v1/analyze also provides an AI-assisted conclusion when an
   OpenAI-compatible API key is configured.

Model selection should use validation Macro F1. The untouched test split is
reserved for a one-time final evaluation after the admin activates the selected
candidate; it is not used to rank training experiments.

## API

- Health: GET /health
- Dataset status/import: GET /api/v1/datasets,
  POST /api/v1/datasets/goemotions/import
- Training: POST /api/v1/training-jobs, GET /api/v1/training-jobs
- Registry: GET /api/v1/models, GET /api/v1/models/active,
  POST /api/v1/models/{id}/activate, POST /api/v1/models/{id}/evaluate-test
- Inference: POST /api/v1/predict, POST /api/v1/analyze

Models, jobs and dataset files are stored under EMOTION_DATA_DIR (default
/data in Docker). The service is published on loopback port 8005 for local
development. Protect model-management endpoints with administrator
authentication before exposing the service to other networks. Keep model
artifacts on persistent storage and use resource limits for production training.
