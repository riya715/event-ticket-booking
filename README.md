# Event Ticket Booking System

A backend application built using **FastAPI** and **SQLite** that allows users to register, log in, explore events, book tickets, view their bookings, and cancel bookings.

## Features

- User registration and login
- Password hashing
- JWT-based authentication
- Create and view events
- Book tickets for events
- View personal bookings
- Cancel bookings
- Ticket availability management
- Input validation and error handling
- Automated API tests using Pytest

## Tech Stack

- Python
- FastAPI
- SQLite
- SQLAlchemy
- Pydantic
- JWT Authentication
- Pytest

## Project Structure

```text
event-ticket-booking/
├── backend/
│   ├── app/
│   │   ├── auth.py
│   │   ├── bookings.py
│   │   ├── database.py
│   │   ├── events.py
│   │   ├── main.py
│   │   ├── models.py
│   │   └── schemas.py
│   ├── tests/
│   └── requirements.txt
├── .gitignore
└── README.md
```

## Installation and Setup

1. Clone the repository:

```bash
git clone https://github.com/riya715/event-ticket-booking.git
cd event-ticket-booking/backend
```

2. Create and activate a virtual environment:

```bash
python -m venv venv
source venv/bin/activate
```

3. Install dependencies:

```bash
pip install -r requirements.txt
```

4. Configure your secret key:

```bash
export SECRET_KEY="$(openssl rand -hex 32)"
```

5. Start the application:

```bash
python -m uvicorn app.main:app --reload --port 8001
```

## API Documentation

Open the interactive Swagger documentation:

http://127.0.0.1:8001/docs

## Run Tests

From the `backend` directory:

```bash
pytest -v
```

## Author

Riya Kumari

GitHub: https://github.com/riya715
