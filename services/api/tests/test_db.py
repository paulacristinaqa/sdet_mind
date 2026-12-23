import asyncio
from unittest.mock import AsyncMock, Mock, patch

from sqlalchemy.exc import SQLAlchemyError

from sdet_mind_api.db import close_engine, database_ready, get_engine


class ConnectionContext:
    def __init__(self, connection: AsyncMock | None = None, error: Exception | None = None):
        self.connection = connection
        self.error = error

    async def __aenter__(self) -> AsyncMock:
        if self.error is not None:
            raise self.error
        assert self.connection is not None
        return self.connection

    async def __aexit__(self, *_: object) -> None:
        return None


def test_database_ready_when_query_succeeds() -> None:
    connection = AsyncMock()
    engine = Mock()
    engine.connect.return_value = ConnectionContext(connection=connection)

    with patch("sdet_mind_api.db.get_engine", return_value=engine):
        result = asyncio.run(database_ready())

    assert result is True
    connection.execute.assert_awaited_once()


def test_database_ready_when_connection_fails() -> None:
    engine = Mock()
    engine.connect.return_value = ConnectionContext(error=SQLAlchemyError("database unavailable"))

    with patch("sdet_mind_api.db.get_engine", return_value=engine):
        result = asyncio.run(database_ready())

    assert result is False


def test_close_engine_disposes_cached_engine() -> None:
    get_engine.cache_clear()
    get_engine()

    asyncio.run(close_engine())

    assert get_engine.cache_info().currsize == 0
