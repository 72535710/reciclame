"""Repositorio de acceso a SQL Server para Tarifas."""

import json
from typing import Any
from app.database.connection import get_db_connection


class TarifasRepository:
    def listar_vigentes(self) -> list[dict[str, Any]]:
        with get_db_connection() as conn:
            cur = conn.cursor()
            cur.execute("EXEC dbo.sp_ConsultarTarifasVigentes")
            return [self._row_to_tarifa(row) for row in cur.fetchall()]

    def actualizar(self, id_tarifa: int, tarifa_por_kg: float) -> dict[str, Any]:
        with get_db_connection() as conn:
            cur = conn.cursor()
            cur.execute("EXEC dbo.sp_ActualizarTarifa ?, ?", id_tarifa, tarifa_por_kg)
            return self._row_to_tarifa(cur.fetchone())

    @staticmethod
    def _row_to_tarifa(row: Any) -> dict[str, Any]:
        requisitos = json.loads(row.requisitos_aceptacion) if row.requisitos_aceptacion else []
        return {
            "idTarifa": row.id_tarifa,
            "idMaterial": row.id_material,
            "codigoMaterial": row.codigo_material,
            "nombreMaterial": row.nombre_material,
            "descripcion": row.descripcion,
            "requisitosAceptacion": requisitos,
            "tarifaPorKg": float(row.tarifa_por_kg),
            "moneda": row.moneda,
            "pesoMinimoKg": float(row.peso_minimo_kg),
            "vigenteDesde": str(row.vigente_desde),
            "activo": bool(row.activo),
        }
