import os
from collections.abc import Iterator
from pathlib import Path

from dotenv import load_dotenv
from fastapi import Request
from psycopg import Connection
from psycopg_pool import ConnectionPool


def create_pool() -> ConnectionPool:
    load_dotenv(Path(__file__).with_name(".env"))
    url = os.getenv("SUPABASE_URL", "").strip()
    if not url.startswith(("postgresql://", "postgres://")):
        raise RuntimeError("Set SUPABASE_URL to the PostgreSQL connection URI")

    return ConnectionPool(
        url,
        kwargs={"sslmode": "require", "connect_timeout": 5, "prepare_threshold": None},
        min_size=1,
        max_size=5,
        timeout=5,
        open=False,
    )


def get_db(request: Request) -> Iterator[Connection]:
    with request.app.state.pool.connection() as connection:
        yield connection
