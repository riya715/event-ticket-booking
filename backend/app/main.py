

from fastapi import FastAPI

app = FastAPI(
    title="Event Ticket Booking System",
    description="API for managing events and ticket bookings",
    version="1.0.0"
)


@app.get("/health")
def health_check():
    return {
        "message": "Event Ticket Booking API is running!"
    }

