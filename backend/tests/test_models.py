
from app.models import User


def test_user_model_exists():
    assert User.__tablename__ == "users"

    assert hasattr(User, "id")
    assert hasattr(User, "name")
    assert hasattr(User, "email")
    assert hasattr(User, "hashed_password")
