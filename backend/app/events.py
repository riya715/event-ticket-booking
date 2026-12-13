
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Event
from app.schemas import EventCreate, EventResponse

router = APIRouter(prefix="/events", tags=["Events"])


# Create a new event
@router.post("/", response_model=EventResponse)
def create_event(event: EventCreate, db: Session = Depends(get_db)):

    new_event = Event(
        title=event.title,
        description=event.description,
        location=event.location,
        event_date=event.event_date,
        total_tickets=event.total_tickets,
        available_tickets=event.total_tickets,
        ticket_price=event.ticket_price
    )

    db.add(new_event)
    db.commit()
    db.refresh(new_event)

    return new_event


# Get all events
@router.get("/", response_model=list[EventResponse])
def get_events(db: Session = Depends(get_db)):
    return db.query(Event).all()


# Get event by ID
@router.get("/{event_id}", response_model=EventResponse)
def get_event(event_id: int, db: Session = Depends(get_db)):

    event = db.query(Event).filter(Event.id == event_id).first()

    if not event:
        raise HTTPException(status_code=404, detail="Event not found")

    return event
