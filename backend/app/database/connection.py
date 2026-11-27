"""Conexión centralizada a SQL Server (ReciclameDB) mediante pyodbc."""

import os
from contextlib import contextmanager
from typing import Iterator
import pyodbc
from dotenv import load_dotenv

load_dotenv()


def build_connection_string() -> str:
    driver = os.getenv("DB_DRIVER", "ODBC Driver 18 for SQL Server")
    server = os.getenv("DB_SERVER", "localhost")
    database = os.getenv("DB_NAME", "ReciclameDB")
    if database != "ReciclameDB":
        raise ValueError("El backend solo está autorizado a conectarse a ReciclameDB.")

    trusted = os.getenv("DB_TRUSTED_CONNECTION", "yes").lower() == "yes"
    encrypt = os.getenv("DB_ENCRYPT", "yes")
    trust_cert = os.getenv("DB_TRUST_SERVER_CERTIFICATE", "yes")

    parts = [
        f"DRIVER={{{driver}}}",
        f"SERVER={server}",
        f"DATABASE={database}",
        f"Encrypt={encrypt}",
        f"TrustServerCertificate={trust_cert}",
    ]
    if trusted:
        parts.append("Trusted_Connection=yes")
    else:
        user = os.getenv("DB_USER", "")
        password = os.getenv("DB_PASSWORD", "")
        parts.append(f"UID={user}")
        parts.append(f"PWD={password}")

    return ";".join(parts) + ";"


@contextmanager
def get_db_connection() -> Iterator[pyodbc.Connection]:
    """Provee una conexión transaccional a ReciclameDB con commit/rollback automático."""
    conn = pyodbc.connect(build_connection_string(), autocommit=False)
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()
