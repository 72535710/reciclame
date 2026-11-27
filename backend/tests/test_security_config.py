import os
import unittest
from unittest.mock import patch

from app.security import _get_jwt_secret


class JwtSecretConfigTests(unittest.TestCase):
    def test_missing_secret_fails_closed(self) -> None:
        with patch.dict(os.environ, {}, clear=True):
            with self.assertRaises(RuntimeError):
                _get_jwt_secret()

    def test_short_secret_fails_closed(self) -> None:
        with patch.dict(os.environ, {"JWT_SECRET_KEY": "short"}, clear=True):
            with self.assertRaises(RuntimeError):
                _get_jwt_secret()

    def test_example_placeholder_fails_closed(self) -> None:
        with patch.dict(
            os.environ,
            {"JWT_SECRET_KEY": "CAMBIAR_POR_SECRETO_SEGURO_EN_DESARROLLO"},
            clear=True,
        ):
            with self.assertRaises(RuntimeError):
                _get_jwt_secret()

    def test_configured_secret_is_used(self) -> None:
        configured_secret = "a-locally-configured-secret-with-32-chars"
        with patch.dict(os.environ, {"JWT_SECRET_KEY": configured_secret}, clear=True):
            self.assertEqual(_get_jwt_secret(), configured_secret)


if __name__ == "__main__":
    unittest.main()
