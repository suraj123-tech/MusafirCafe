from pathlib import Path
import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles


# =========================================================
# ROUTERS
# =========================================================

from app.routers.users import router as users_router
from app.routers.orders import router as orders_router
from app.routers.booking import router as booking_router
from app.routers.admin_routes import router as admin_router


# =========================================================
# PATHS
# =========================================================

BASE_DIR = Path(__file__).resolve().parent

UPLOAD_DIR = BASE_DIR / "uploads"

UPLOAD_DIR.mkdir(
    parents=True,
    exist_ok=True
)


# =========================================================
# LOGGING
# =========================================================

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(message)s"
)

logger = logging.getLogger("musafir-cafe")


# =========================================================
# FASTAPI APP
# =========================================================

app = FastAPI(
    title="Musafir Cafe API",
    description="Musafir Cafe Backend API",
    version="1.0.0"
)


# =========================================================
# CORS
# =========================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# =========================================================
# STATIC / UPLOADS
# =========================================================

app.mount(
    "/uploads",
    StaticFiles(directory=str(UPLOAD_DIR)),
    name="uploads"
)


# =========================================================
# BASIC ROUTES
# =========================================================

@app.get("/")
def root():

    return {
        "success": True,
        "message": "Musafir Cafe Backend Running",
        "version": "1.0.0"
    }


@app.get("/health")
def health():

    return {
        "success": True,
        "status": "ok"
    }


# =========================================================
# LOAD ROUTERS
# =========================================================

app.include_router(users_router)

app.include_router(orders_router)

app.include_router(booking_router)

app.include_router(admin_router)


# =========================================================
# STARTUP
# =========================================================

@app.on_event("startup")
async def startup_event():

    logger.info("----------------------------------------")
    logger.info("Musafir Cafe Backend Starting...")
    logger.info("----------------------------------------")

    logger.info(
        "Upload directory: %s",
        UPLOAD_DIR
    )

    logger.info(
        "API Docs: http://127.0.0.1:8000/docs"
    )

    logger.info(
        "Users API: /api/users"
    )

    logger.info(
        "Orders API: /api/orders"
    )

    logger.info(
        "Bookings API: /api/bookings"
    )

    logger.info(
        "Admin API: /api/admin"
    )

    logger.info("----------------------------------------")


# =========================================================
# SHUTDOWN
# =========================================================

@app.on_event("shutdown")
async def shutdown_event():

    logger.info("----------------------------------------")
    logger.info("Musafir Cafe Backend Stopped")
    logger.info("----------------------------------------")