"""Repositorio de acceso a SQL Server para Recolecciones (Pesajes)."""

from typing import Any
from app.database.connection import get_db_connection


class RecoleccionesRepository:
    def registrar_pesaje(
        self, id_visita: int, peso_real_kg: float, observaciones_recolector: str
    ) -> dict[str, Any]:
        with get_db_connection() as conn:
            cur = conn.cursor()
            cur.execute(
                "EXEC dbo.sp_RegistrarPesaje ?, ?, ?",
                id_visita,
                peso_real_kg,
                observaciones_recolector,
            )
            return self._row_to_recoleccion(cur.fetchone())

    def listar(self, id_ciudadano: int | None = None) -> list[dict[str, Any]]:
        with get_db_connection() as conn:
            cur = conn.cursor()
            cur.execute("EXEC dbo.sp_ConsultarHistorialVentas ?", id_ciudadano)
            return [self._row_to_recoleccion(row) for row in cur.fetchall()]

    def obtener_por_id(self, id_recoleccion: int) -> dict[str, Any] | None:
        lista = self.listar()
        return next((r for r in lista if r["idRecoleccion"] == id_recoleccion), None)

    @staticmethod
    def _row_to_recoleccion(row: Any) -> dict[str, Any]:
        return {
            "idRecoleccion": row.id_recoleccion,
            "idVisita": row.id_visita,
            "idOferta": row.id_oferta,
            "codigoOferta": row.codigo_oferta,
            "idMaterial": row.id_material,
            "nombreMaterial": row.nombre_material,
            "pesoEstimadoKg": float(row.peso_estimado_kg),
            "pesoRealKg": float(row.peso_real_kg),
            "idTarifaAplicada": row.id_tarifa_aplicada,
            "tarifaAplicadaPorKg": float(row.tarifa_aplicada_por_kg),
            "importeCalculado": float(row.importe_calculado),
            "moneda": row.moneda,
            "observacionesRecolector": row.observaciones_recolector,
            "fechaPesaje": row.fecha_pesaje.isoformat(),
        }
