from datetime import datetime
from pydantic import BaseModel, EmailStr


class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: int
    name: str
    email: EmailStr

    class Config:
        from_attributes = True
class UserLogin(BaseModel):
    email: EmailStr
    password: str
class EventCreate(BaseModel):
    title: str
    description: str
    location: str
    event_date: datetime
    total_tickets: int
    ticket_price: int


class EventResponse(BaseModel):
    id: int
    title: str
    description: str
    location: str
    event_date: datetime
    total_tickets: int
    available_tickets: int
    ticket_price: int

    class Config:
        from_attributes = True
class BookingCreate(BaseModel):
    event_id: int
    number_of_tickets: int


class BookingResponse(BaseModel):
    id: int
    user_id: int
    event_id: int
    number_of_tickets: int
    total_amount: int
    status: str

    class Config:
        from_attributes = True