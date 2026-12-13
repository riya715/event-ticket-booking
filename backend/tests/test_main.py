from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_health_check():
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {
        "message": "Event Ticket Booking API is running!"
    }

def test_create_event():
    event_data = {
        "title": "Test Tech Event",
        "description": "Testing event creation",
        "location": "Bangalore",
        "event_date": "2027-01-15T10:00:00",
        "total_tickets": 50,
        "ticket_price": 200
    }

    response = client.post("/events/", json=event_data)

    assert response.status_code == 200
    assert response.json()["title"] == "Test Tech Event"
    assert response.json()["available_tickets"] == 50


def test_get_events():
    response = client.get("/events/")

    assert response.status_code == 200
    assert isinstance(response.json(), list)
    assert len(response.json()) > 0

def test_create_booking():
    # First create an event
    event_data = {
        "title": "Booking Test Event",
        "description": "Test booking",
        "location": "Bangalore",
        "event_date": "2027-02-15T10:00:00",
        "total_tickets": 20,
        "ticket_price": 100
    }

    event_response = client.post("/events/", json=event_data)
    event_id = event_response.json()["id"]

    # Register and log in to get a token
    register_data = {
        "name": "Booking Tester",
        "email": "bookingtest@example.com",
        "password": "TestPass123!"
    }
    client.post("/auth/register", json=register_data)

    login_response = client.post(
        "/auth/login",
        json={
            "email": "bookingtest@example.com",
            "password": "TestPass123!"
        }
    )
    token = login_response.json()["access_token"]

    # Create booking
    response = client.post(
        "/bookings/",
        json={"event_id": event_id, "number_of_tickets": 2},
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 200
    assert response.json()["total_amount"] == 200
    assert response.json()["status"] == "Confirmed"


def test_booking_rejects_excess_tickets():
    response = client.post(
        "/bookings/",
        json={"event_id": 99999, "number_of_tickets": 100},
        headers={"Authorization": "Bearer invalid-token"}
    )

    assert response.status_code == 401

