"""Repositorio de acceso a SQL Server para Personas y Autenticación."""

from typing import Any
from app.database.connection import get_db_connection


class PersonasRepository:
    def obtener_por_correo(self, correo: str) -> dict[str, Any] | None:
        with get_db_connection() as conn:
            cur = conn.cursor()
            cur.execute(
                """
                SELECT p.id_persona, r.nombre AS rol, p.nombres, p.apellidos,
                       p.documento_identidad, p.telefono, p.correo, p.password_hash,
                       p.activo, rec.id_recolector
                FROM dbo.Personas p
                INNER JOIN dbo.Roles r ON r.id_rol = p.id_rol
                LEFT JOIN dbo.Recolectores rec ON rec.id_persona = p.id_persona
                WHERE p.correo = ?
                """,
                correo,
            )
            row = cur.fetchone()
            if not row:
                return None
            return {
                "id_persona": row.id_persona,
                "rol": row.rol,
                "nombres": row.nombres,
                "apellidos": row.apellidos,
                "documento_identidad": row.documento_identidad,
                "telefono": row.telefono,
                "correo": row.correo,
                "password_hash": row.password_hash,
                "activo": bool(row.activo),
                "id_recolector": row.id_recolector,
            }

    def registrar(
        self,
        rol: str,
        nombres: str,
        apellidos: str,
        documento_identidad: str,
        telefono: str,
        correo: str,
        password_hash: str,
        zona_asignada: str | None = None,
        vehiculo: str | None = None,
    ) -> dict[str, Any]:
        with get_db_connection() as conn:
            cur = conn.cursor()
            cur.execute(
                "EXEC dbo.sp_RegistrarPersona ?, ?, ?, ?, ?, ?, ?, ?, ?",
                rol,
                nombres,
                apellidos,
                documento_identidad,
                telefono,
                correo,
                password_hash,
                zona_asignada,
                vehiculo,
            )
            row = cur.fetchone()
            return self._row_to_persona(row)

    def listar(self) -> list[dict[str, Any]]:
        with get_db_connection() as conn:
            cur = conn.cursor()
            cur.execute(
                """
                SELECT p.id_persona, r.nombre AS rol, p.nombres, p.apellidos,
                       p.documento_identidad, p.telefono, p.correo, p.activo
                FROM dbo.Personas p
                INNER JOIN dbo.Roles r ON r.id_rol = p.id_rol
                ORDER BY p.id_persona DESC
                """
            )
            return [self._row_to_persona(row) for row in cur.fetchall()]

    def listar_recolectores(self) -> list[dict[str, Any]]:
        with get_db_connection() as conn:
            cur = conn.cursor()
            cur.execute(
                """
                SELECT r.id_recolector, r.id_persona,
                       CONCAT(p.nombres, ' ', p.apellidos) AS nombre_completo,
                       p.telefono, r.zona_asignada, r.vehiculo, r.disponible
                FROM dbo.Recolectores r
                INNER JOIN dbo.Personas p ON p.id_persona = r.id_persona
                WHERE r.disponible = 1 AND p.activo = 1
                ORDER BY r.id_recolector
                """
            )
            return [
                {
                    "idRecolector": row.id_recolector,
                    "idPersona": row.id_persona,
                    "nombreCompleto": row.nombre_completo,
                    "telefono": row.telefono,
                    "zonaAsignada": row.zona_asignada,
                    "vehiculo": row.vehiculo,
                    "disponible": bool(row.disponible),
                }
                for row in cur.fetchall()
            ]

    def obtener_por_id(self, id_persona: int) -> dict[str, Any] | None:
        with get_db_connection() as conn:
            cur = conn.cursor()
            cur.execute(
                """
                SELECT p.id_persona, r.nombre AS rol, p.nombres, p.apellidos,
                       p.documento_identidad, p.telefono, p.correo, p.activo
                FROM dbo.Personas p
                INNER JOIN dbo.Roles r ON r.id_rol = p.id_rol
                WHERE p.id_persona = ?
                """,
                id_persona,
            )
            row = cur.fetchone()
            return self._row_to_persona(row) if row else None

    @staticmethod
    def _row_to_persona(row: Any) -> dict[str, Any]:
        return {
            "idPersona": row.id_persona,
            "rol": row.rol,
            "nombres": row.nombres,
            "apellidos": row.apellidos,
            "documentoIdentidad": row.documento_identidad,
            "telefono": row.telefono,
            "correo": row.correo,
            "activo": bool(row.activo),
        }
