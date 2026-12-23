FROM python:3.12-slim AS runtime

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1

WORKDIR /app

COPY pyproject.toml README.md ./
COPY services/api/src ./services/api/src

RUN python -m pip install --upgrade pip && \
    python -m pip install .

RUN addgroup --system app && adduser --system --ingroup app app
USER app

EXPOSE 8000

CMD ["uvicorn", "sdet_mind_api.main:app", "--host", "0.0.0.0", "--port", "8000"]

