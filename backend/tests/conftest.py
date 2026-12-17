"""Pytest fixtures providing isolated async SQLite databases and HTTP test clients."""

from collections.abc import AsyncIterator
from pathlib import Path

import pytest
import pytest_asyncio
from httpx import ASGITransport, AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import Settings, get_settings
from app.core.database import Base, create_engine_and_sessionmaker, get_db
from app.main import create_app
from app.modules.governance.service import ensure_system_control_state


@pytest.fixture
def test_settings(tmp_path: Path) -> Settings:
    """Isolated test settings with temporary SQLite file."""
    db_path = tmp_path / "andromeda_test.db"
    return Settings(
        app_env="test",
        database_url=f"sqlite+aiosqlite:///{db_path}",
        jwt_secret_key="test-secret-key-at-least-32-bytes-long",
        access_token_expire_minutes=30,
        cors_origins=["http://localhost:3000"],
    )


@pytest_asyncio.fixture
async def client(test_settings: Settings) -> AsyncIterator[AsyncClient]:
    """Yield an AsyncClient wired to a fresh isolated database."""
    engine, session_factory = create_engine_and_sessionmaker(
        test_settings.database_url
    )
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    async with session_factory() as session:
        await ensure_system_control_state(session)

    app = create_app(
        custom_settings=test_settings,
        custom_engine=engine,
        custom_session_factory=session_factory,
    )

    async def _override_get_db() -> AsyncIterator[AsyncSession]:
        async with session_factory() as session:
            yield session

    app.dependency_overrides[get_db] = _override_get_db
    app.dependency_overrides[get_settings] = lambda: test_settings

    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://testserver") as ac:
        yield ac

    await engine.dispose()


async def register_and_login(
    client: AsyncClient,
    *,
    email: str,
    username: str,
    full_name: str,
    password: str = "StrongResearchPass!2026",
) -> tuple[dict, str]:
    """Helper to register a user and return (user_json, bearer_token)."""
    reg_resp = await client.post(
        "/api/v1/auth/register",
        json={
            "email": email,
            "username": username,
            "full_name": full_name,
            "password": password,
        },
    )
    assert reg_resp.status_code == 201, reg_resp.text
    login_resp = await client.post(
        "/api/v1/auth/login",
        json={"identifier": username, "password": password},
    )
    assert login_resp.status_code == 200, login_resp.text
    data = login_resp.json()
    return data["user"], data["access_token"]
