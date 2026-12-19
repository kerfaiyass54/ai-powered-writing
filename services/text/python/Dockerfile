FROM python:3.13-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1

WORKDIR /app
RUN addgroup --system app && adduser --system --ingroup app app && mkdir -p /data/emotion && chown -R app:app /data

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY text_service ./text_service

USER app
EXPOSE 8003
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8003/health/live', timeout=3)"
CMD ["uvicorn", "text_service.main:app", "--host", "0.0.0.0", "--port", "8003"]
