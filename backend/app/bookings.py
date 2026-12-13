
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Booking, Event
from app.schemas import BookingCreate, BookingResponse
from app.auth import get_current_user
from app.models import User

router = APIRouter(prefix="/bookings", tags=["Bookings"])


@router.post("/", response_model=BookingResponse)
def create_booking(
    booking: BookingCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Validate ticket quantity
    if booking.number_of_tickets <= 0:
        raise HTTPException(
            status_code=400,
            detail="Number of tickets must be greater than zero"
        )

    # Find event
    event = db.query(Event).filter(Event.id == booking.event_id).first()

    if not event:
        raise HTTPException(status_code=404, detail="Event not found")

    # Check ticket availability
    if booking.number_of_tickets > event.available_tickets:
        raise HTTPException(
            status_code=400,
            detail="Not enough tickets available"
        )

    # Calculate amount
    total_amount = booking.number_of_tickets * event.ticket_price

    # Create booking
    new_booking = Booking(
        user_id=current_user.id,
        event_id=event.id,
        number_of_tickets=booking.number_of_tickets,
        total_amount=total_amount
    )

    # Reduce available tickets
    event.available_tickets -= booking.number_of_tickets

    db.add(new_booking)
    db.commit()
    db.refresh(new_booking)

    return new_booking


@router.get("/", response_model=list[BookingResponse])
def get_my_bookings(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(Booking).filter(
        Booking.user_id == current_user.id
    ).all()

@router.delete("/{booking_id}")
def cancel_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    booking = db.query(Booking).filter(
        Booking.id == booking_id,
        Booking.user_id == current_user.id
    ).first()

    if not booking:
        raise HTTPException(
            status_code=404,
            detail="Booking not found"
        )

    if booking.status == "Cancelled":
        raise HTTPException(
            status_code=400,
            detail="Booking already cancelled"
        )

    event = db.query(Event).filter(
        Event.id == booking.event_id
    ).first()

    if event:
        event.available_tickets += booking.number_of_tickets

    booking.status = "Cancelled"

    db.commit()

    return {"message": "Booking cancelled successfully"}
