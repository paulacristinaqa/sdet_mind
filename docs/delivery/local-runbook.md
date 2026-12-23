# Runbook local do backend

## Pré-requisitos

- Python 3.12+
- Docker com Compose para o PostgreSQL

## Preparação

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -e ".[dev]"
Copy-Item .env.example .env
docker compose up -d postgres
```

## Executar e validar

```powershell
.\.venv\Scripts\python.exe -m uvicorn sdet_mind_api.main:app --reload
.\.venv\Scripts\ruff.exe check .
.\.venv\Scripts\mypy.exe
.\.venv\Scripts\pytest.exe
```

Endpoints:

- `GET http://localhost:8000/health/live`
- `GET http://localhost:8000/health/ready`
- `GET http://localhost:8000/docs`

O endpoint `ready` responde `503 application/problem+json` quando o PostgreSQL
não está disponível. Isso é esperado e não significa que o processo da API caiu.

## Diagnóstico

```powershell
docker compose ps
docker compose logs postgres
```

Não registre `.env`, credenciais, tokens ou conteúdo real de evidências.

## Limpeza local

Parar os contêineres preservando dados:

```powershell
docker compose down
```

Remover o volume local é destrutivo e deve ser uma decisão explícita; o runbook
não automatiza essa ação.

