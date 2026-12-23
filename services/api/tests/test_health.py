from collections.abc import Iterator

from fastapi import FastAPI
from fastapi.testclient import TestClient
from pytest import fixture

from sdet_mind_api.db import database_ready
from sdet_mind_api.main import create_app


@fixture
def app() -> FastAPI:
    return create_app()


@fixture
def client(app: FastAPI) -> Iterator[TestClient]:
    with TestClient(app) as test_client:
        yield test_client


def test_liveness(client: TestClient) -> None:
    response = client.get("/health/live")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_readiness_when_database_is_available(app: FastAPI, client: TestClient) -> None:
    async def database_is_available() -> bool:
        return True

    app.dependency_overrides[database_ready] = database_is_available

    response = client.get("/health/ready")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_readiness_when_database_is_unavailable(app: FastAPI, client: TestClient) -> None:
    async def database_is_unavailable() -> bool:
        return False

    app.dependency_overrides[database_ready] = database_is_unavailable

    response = client.get("/health/ready")

    assert response.status_code == 503
    assert response.headers["content-type"] == "application/problem+json"
    assert response.json() == {
        "type": "https://sdet-mind.dev/problems/dependency-unavailable",
        "title": "Required dependency is unavailable",
        "status": 503,
        "detail": "The database readiness check failed.",
    }

