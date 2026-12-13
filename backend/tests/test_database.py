
from app.database import get_db


def test_database_session_is_created():
    db = next(get_db())

    assert db is not None

    db.close()
