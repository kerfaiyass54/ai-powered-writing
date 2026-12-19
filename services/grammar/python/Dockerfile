FROM python:3.13-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt && useradd --system --uid 10001 app
COPY grammar_service ./grammar_service
USER 10001
EXPOSE 8004
CMD ["uvicorn", "grammar_service.main:app", "--host", "0.0.0.0", "--port", "8004"]
