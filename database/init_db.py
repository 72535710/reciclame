"""Script de inicialización de ReciclameDB desde cero en entorno de desarrollo."""

import hashlib
import os
import re
import secrets
from pathlib import Path
import pyodbc
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent

ORDERED_SCRIPTS = [
    BASE_DIR / "scripts" / "01_crear_base_datos.sql",
    BASE_DIR / "scripts" / "02_crear_tablas.sql",
    BASE_DIR / "functions" / "01_fn_calcular_importe.sql",
    BASE_DIR / "procedures" / "01_sp_registrar_persona.sql",
    BASE_DIR / "procedures" / "02_sp_registrar_oferta.sql",
    BASE_DIR / "procedures" / "03_sp_consultar_ofertas.sql",
    BASE_DIR / "procedures" / "04_sp_actualizar_estado_oferta.sql",
    BASE_DIR / "procedures" / "05_sp_programar_visita.sql",
    BASE_DIR / "procedures" / "06_sp_registrar_pesaje.sql",
    BASE_DIR / "procedures" / "07_sp_tarifas.sql",
    BASE_DIR / "procedures" / "08_sp_registrar_pago.sql",
    BASE_DIR / "procedures" / "09_sp_consultar_historial_ventas.sql",
    BASE_DIR / "scripts" / "03_datos_semilla.sql",
]


def hash_password(password: str) -> str:
    salt = secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 100_000)
    return f"pbkdf2_sha256$100000${salt}${digest.hex()}"


def split_batches(sql_text: str) -> list[str]:
    return [b.strip() for b in re.split(r"(?im)^\s*GO\s*$", sql_text) if b.strip()]


def main() -> None:
    load_dotenv(BASE_DIR.parent / "backend" / ".env")
    demo_password = os.getenv("DEMO_USER_PASSWORD", "")
    if len(demo_password) < 12:
        raise RuntimeError("Configura DEMO_USER_PASSWORD con al menos 12 caracteres en backend/.env.")

    driver = os.getenv("DB_DRIVER", "ODBC Driver 18 for SQL Server")
    server = os.getenv("DB_SERVER", "localhost")
    conn_str = (
        f"DRIVER={{{driver}}};SERVER={server};DATABASE=master;"
        "Trusted_Connection=yes;Encrypt=yes;TrustServerCertificate=yes;"
    )
    conn = pyodbc.connect(conn_str, autocommit=True)
    cursor = conn.cursor()

    for script_path in ORDERED_SCRIPTS:
        sql_content = script_path.read_text(encoding="utf-8")
        for batch in split_batches(sql_content):
            cursor.execute(batch)
        print(f"OK: {script_path.relative_to(BASE_DIR)}")

    # Insertar usuarios semilla si no existen
    cursor.execute("USE ReciclameDB;")
    demo_users = [
        ("CIUDADANO", "Lucía", "Rojas Fernández", "71245890", "987654321", "lucia.rojas@ejemplo.com", None, None),
        ("RECOLECTOR", "Diego", "Vargas Quispe", "45891234", "965432198", "diego.vargas@reciclame.local", "Zona Centro / Norte", "Furgón Ecológico ECO-102"),
        ("ADMINISTRADOR", "Andrés", "Salazar Núñez", "41234567", "912345678", "admin@reciclame.local", None, None),
    ]
    password_hash = hash_password(demo_password)

    for rol, nombres, apellidos, doc, tel, correo, zona, vehiculo in demo_users:
        cursor.execute("SELECT COUNT(1) FROM dbo.Personas WHERE correo = ?", correo)
        if cursor.fetchone()[0] == 0:
            cursor.execute(
                "EXEC dbo.sp_RegistrarPersona ?, ?, ?, ?, ?, ?, ?, ?, ?",
                rol, nombres, apellidos, doc, tel, correo, password_hash, zona, vehiculo,
            )

    cursor.execute("SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_TYPE = 'BASE TABLE'")
    table_count = cursor.fetchone()[0]
    print(f"ReciclameDB inicializada correctamente. Tablas creadas: {table_count}")
    conn.close()


if __name__ == "__main__":
    main()
