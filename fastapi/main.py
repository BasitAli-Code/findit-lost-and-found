from contextlib import asynccontextmanager

from fastapi import FastAPI
from starlette.concurrency import run_in_threadpool

from database import create_pool
from reports import router
from photos import router as photos_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    pool = create_pool()
    try:
        await run_in_threadpool(pool.open, wait=True, timeout=10)
        app.state.pool = pool
        yield
    finally:
        await run_in_threadpool(pool.close)


app = FastAPI(lifespan=lifespan)
app.include_router(router)
app.include_router(photos_router)


@app.get("/")
def home():
    return {"message": "FastAPI is running!"} 
