# Eventify – Event Ticket Booking System

A full-stack Event Ticket Booking System that allows users to explore upcoming events, register, log in, book tickets, manage bookings, and cancel reservations.

## Features

- User registration and login
- Secure password hashing
- JWT-based authentication
- Browse and search upcoming events
- View ticket availability and prices
- Book multiple tickets
- View personal bookings
- Cancel bookings
- Automatic ticket availability restoration after cancellation
- Responsive React frontend
- Admin event management API

## Technology Stack

**Frontend**

- React.js
- HTML5
- CSS3
- Tailwind CSS
- Vite

**Backend**

- Python
- FastAPI
- SQLAlchemy
- SQLite
- JWT Authentication

## Project Structure

```text
event-ticket-booking/
├── backend/
│   ├── app/
│   ├── tests/
│   └── requirements.txt
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
├── screenshots/
├── prompts/
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/riya715/event-ticket-booking.git
cd event-ticket-booking
```

### 2. Start the backend

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

Configure your `SECRET_KEY` environment variable before starting the application.

```bash
export SECRET_KEY="your-secret-key"
python -m uvicorn app.main:app --reload --port 8001
```

Backend: http://127.0.0.1:8001

API documentation: http://127.0.0.1:8001/docs

### 3. Start the frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend: http://localhost:5173

## Testing

Run backend tests:

```bash
cd backend
pytest
```

## Author

**Riya Kumari**

GitHub: https://github.com/riya715
