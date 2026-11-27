"""Repositorio de acceso a SQL Server para Visitas."""

from typing import Any
from app.database.connection import get_db_connection


class VisitasRepository:
    def programar(
        self, id_oferta: int, id_recolector: int, fecha_programada: str, franja_horaria: str
    ) -> dict[str, Any]:
        with get_db_connection() as conn:
            cur = conn.cursor()
            cur.execute(
                "EXEC dbo.sp_ProgramarVisita ?, ?, ?, ?",
                id_oferta,
                id_recolector,
                fecha_programada,
                franja_horaria,
            )
            return self._row_to_visita(cur.fetchone())

    def asignar_recolector(self, id_visita: int, id_recolector: int) -> dict[str, Any]:
        with get_db_connection() as conn:
            cur = conn.cursor()
            cur.execute("EXEC dbo.sp_AsignarRecolector ?, ?", id_visita, id_recolector)
            return self._row_to_visita(cur.fetchone())

    def actualizar_estado(self, id_visita: int, estado_visita: str) -> dict[str, Any] | None:
        with get_db_connection() as conn:
            cur = conn.cursor()
            cur.execute(
                "UPDATE dbo.Visitas SET estado_visita = ? WHERE id_visita = ?",
                estado_visita,
                id_visita,
            )
        return self.obtener_por_id(id_visita)

    def listar(self, id_recolector: int | None = None) -> list[dict[str, Any]]:
        with get_db_connection() as conn:
            cur = conn.cursor()
            cur.execute(
                """
                SELECT v.id_visita, v.id_oferta, o.codigo_oferta, v.id_recolector,
                       CONCAT(p.nombres, ' ', p.apellidos) AS nombre_recolector,
                       v.fecha_programada, v.franja_horaria, v.estado_visita, v.observaciones_visita
                FROM dbo.Visitas v
                INNER JOIN dbo.Ofertas o ON o.id_oferta = v.id_oferta
                INNER JOIN dbo.Recolectores r ON r.id_recolector = v.id_recolector
                INNER JOIN dbo.Personas p ON p.id_persona = r.id_persona
                WHERE (? IS NULL OR v.id_recolector = ?)
                ORDER BY v.id_visita DESC
                """,
                id_recolector,
                id_recolector,
            )
            return [self._row_to_visita(row) for row in cur.fetchall()]

    def obtener_por_id(self, id_visita: int) -> dict[str, Any] | None:
        visitas = self.listar()
        return next((v for v in visitas if v["idVisita"] == id_visita), None)

    @staticmethod
    def _row_to_visita(row: Any) -> dict[str, Any]:
        return {
            "idVisita": row.id_visita,
            "idOferta": row.id_oferta,
            "codigoOferta": row.codigo_oferta,
            "idRecolector": row.id_recolector,
            "nombreRecolector": row.nombre_recolector,
            "fechaProgramada": str(row.fecha_programada),
            "franjaHoraria": row.franja_horaria,
            "estadoVisita": row.estado_visita,
            "observacionesVisita": row.observaciones_visita,
        }
