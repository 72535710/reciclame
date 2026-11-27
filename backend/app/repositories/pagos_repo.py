"""Repositorio de acceso a SQL Server para Pagos."""

from typing import Any
from app.database.connection import get_db_connection


class PagosRepository:
    def registrar(
        self, id_recoleccion: int, metodo_pago: str, referencia_pago: str
    ) -> dict[str, Any]:
        with get_db_connection() as conn:
            cur = conn.cursor()
            cur.execute(
                "EXEC dbo.sp_RegistrarPago ?, ?, ?",
                id_recoleccion,
                metodo_pago,
                referencia_pago,
            )
            return self._row_to_pago(cur.fetchone())

    def listar(self, id_ciudadano: int | None = None) -> list[dict[str, Any]]:
        with get_db_connection() as conn:
            cur = conn.cursor()
            cur.execute(
                """
                SELECT pg.id_pago, pg.id_recoleccion, o.id_oferta, o.codigo_oferta,
                       CONCAT(per.nombres, ' ', per.apellidos) AS nombre_ciudadano,
                       pg.monto_pagado, pg.moneda, pg.metodo_pago, pg.referencia_pago,
                       pg.estado_pago, pg.fecha_pago
                FROM dbo.Pagos pg
                INNER JOIN dbo.Recolecciones rec ON rec.id_recoleccion = pg.id_recoleccion
                INNER JOIN dbo.Ofertas o ON o.id_oferta = rec.id_oferta
                INNER JOIN dbo.Personas per ON per.id_persona = o.id_ciudadano
                WHERE (? IS NULL OR o.id_ciudadano = ?)
                ORDER BY pg.fecha_pago DESC
                """,
                id_ciudadano,
                id_ciudadano,
            )
            return [self._row_to_pago(row) for row in cur.fetchall()]

    def obtener_por_id(self, id_pago: int) -> dict[str, Any] | None:
        pagos = self.listar()
        return next((p for p in pagos if p["idPago"] == id_pago), None)

    @staticmethod
    def _row_to_pago(row: Any) -> dict[str, Any]:
        return {
            "idPago": row.id_pago,
            "idRecoleccion": row.id_recoleccion,
            "idOferta": row.id_oferta,
            "codigoOferta": row.codigo_oferta,
            "nombreCiudadano": row.nombre_ciudadano,
            "montoPagado": float(row.monto_pagado),
            "moneda": row.moneda,
            "metodoPago": row.metodo_pago,
            "referenciaPago": row.referencia_pago,
            "estadoPago": row.estado_pago,
            "fechaPago": row.fecha_pago.isoformat(),
        }
