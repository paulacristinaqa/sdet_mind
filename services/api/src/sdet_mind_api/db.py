from functools import lru_cache

from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.ext.asyncio import AsyncEngine, create_async_engine

from sdet_mind_api.config import get_settings


@lru_cache
def get_engine() -> AsyncEngine:
    database_url = get_settings().database_url.get_secret_value()
    return create_async_engine(database_url, pool_pre_ping=True)


async def database_ready() -> bool:
    """Return whether the database accepts a simple query."""

    try:
        async with get_engine().connect() as connection:
            await connection.execute(text("SELECT 1"))
    except SQLAlchemyError:
        return False
    return True


async def close_engine() -> None:
    if get_engine.cache_info().currsize:
        await get_engine().dispose()
        get_engine.cache_clear()

