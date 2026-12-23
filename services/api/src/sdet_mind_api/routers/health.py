from typing import Annotated, Literal

from fastapi import APIRouter, Depends
from fastapi.responses import JSONResponse
from pydantic import BaseModel

from sdet_mind_api.db import database_ready

router = APIRouter(prefix="/health", tags=["health"])


class HealthResponse(BaseModel):
    status: Literal["ok"] = "ok"


@router.get("/live", response_model=HealthResponse)
async def liveness() -> HealthResponse:
    """Confirm that the API process is responsive."""

    return HealthResponse()


@router.get(
    "/ready",
    response_model=HealthResponse,
    responses={503: {"content": {"application/problem+json": {}}}},
)
async def readiness(
    is_database_ready: Annotated[bool, Depends(database_ready)],
) -> HealthResponse | JSONResponse:
    """Confirm that required infrastructure is available."""

    if is_database_ready:
        return HealthResponse()

    return JSONResponse(
        status_code=503,
        media_type="application/problem+json",
        content={
            "type": "https://sdet-mind.dev/problems/dependency-unavailable",
            "title": "Required dependency is unavailable",
            "status": 503,
            "detail": "The database readiness check failed.",
        },
    )

