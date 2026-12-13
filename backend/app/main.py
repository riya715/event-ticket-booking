from fastapi.middleware.cors import CORSMiddleware
from app.bookings import router as bookings_router
from app.events import router as events_router
from fastapi import FastAPI
from app.events import router as events_router

from app.database import Base, engine
from app import models
from app.auth import router as auth_router

app = FastAPI(
    title="Event Ticket Booking System",
    description="API for managing events and ticket bookings",
    version="1.0.0"
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)

app.include_router(auth_router)
app.include_router(events_router)
app.include_router(bookings_router)


@app.get("/health")
def health_check():
    return {
        "message": "Event Ticket Booking API is running!"
    }