# Multi-stage production container for CHURNIQ Backend
FROM python:3.12-slim AS builder

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    libpq-dev \
    && rm -rf /var/lib/apt/lists/*

COPY backend/requirements.txt .
RUN pip install --no-cache-dir --user -r requirements.txt

FROM python:3.12-slim AS runner

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    libpq5 \
    curl \
    && rm -rf /var/lib/apt/lists/*

COPY --from=builder /root/.local /root/.local
ENV PATH=/root/.local/bin:$PATH

# Copy backend code and dataset
COPY backend /app/backend
COPY WA_Fn-UseC_-Telco-Customer-Churn.csv /app/WA_Fn-UseC_-Telco-Customer-Churn.csv

WORKDIR /app/backend

# Generate or verify ML model artifacts on build
RUN python train_models.py

ENV PORT=8000
ENV ENVIRONMENT=production
ENV JWT_SECRET_KEY=churniq-production-secret-token-2026-key
ENV DATASET_PATH=/app/WA_Fn-UseC_-Telco-Customer-Churn.csv
ENV ARTIFACTS_DIR=/app/backend/artifacts

EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD curl -f http://localhost:8000/api/health || exit 1

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
