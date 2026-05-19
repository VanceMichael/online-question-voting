import asyncio
import logging

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import engine, Base
from app.routers import auth_router, vote_router, admin_router

logger = logging.getLogger("uvicorn.error")


@asynccontextmanager
async def lifespan(app: FastAPI):
    for attempt in range(10):
        try:
            async with engine.begin() as conn:
                await conn.run_sync(Base.metadata.create_all)
            logger.info("Database connected and tables created")
            break
        except Exception as e:
            logger.warning(f"Database connection attempt {attempt + 1}/10 failed: {e}")
            if attempt < 9:
                await asyncio.sleep(2)
            else:
                logger.error("Could not connect to database after 10 attempts")
                raise
    yield


app = FastAPI(title="Online Voting System", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router.router)
app.include_router(vote_router.router)
app.include_router(admin_router.router)


@app.get("/api/health")
async def health_check():
    return {"status": "ok"}
