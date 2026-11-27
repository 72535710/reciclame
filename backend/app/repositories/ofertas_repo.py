"""Repositorio de acceso a SQL Server para Ofertas."""

from typing import Any
from app.database.connection import get_db_connection


class OfertasRepository:
    def registrar(
        self,
        id_ciudadano: int,
        id_material: int,
        peso_estimado_kg: float,
        direccion_texto: str,
        referencia_direccion: str,
        distrito: str,
        latitud: float,
        longitud: float,
        fecha_preferida: str,
        horario_preferido: str,
    ) -> dict[str, Any]:
        with get_db_connection() as conn:
            cur = conn.cursor()
            cur.execute(
                "EXEC dbo.sp_RegistrarOferta ?, ?, ?, ?, ?, ?, ?, ?, ?, ?",
                id_ciudadano,
                id_material,
                peso_estimado_kg,
                direccion_texto,
                referencia_direccion,
                distrito,
                latitud,
                longitud,
                fecha_preferida,
                horario_preferido,
            )
            row = cur.fetchone()
            return self._row_to_oferta(row)

    def listar(self, id_ciudadano: int | None = None, estado: str | None = None) -> list[dict[str, Any]]:
        with get_db_connection() as conn:
            cur = conn.cursor()
            cur.execute("EXEC dbo.sp_ConsultarOfertas ?, ?", id_ciudadano, estado)
            return [self._row_to_oferta(row) for row in cur.fetchall()]

    def obtener_por_id(self, id_oferta: int) -> dict[str, Any] | None:
        ofertas = self.listar()
        return next((o for o in ofertas if o["idOferta"] == id_oferta), None)

    def actualizar_estado(
        self, id_oferta: int, estado: str, observacion_revision: str | None = None
    ) -> dict[str, Any] | None:
        with get_db_connection() as conn:
            cur = conn.cursor()
            cur.execute(
                "EXEC dbo.sp_ActualizarEstadoOferta ?, ?, ?",
                id_oferta,
                estado,
                observacion_revision,
            )
            rows = [self._row_to_oferta(row) for row in cur.fetchall()]
            return next((o for o in rows if o["idOferta"] == id_oferta), None)

    @staticmethod
    def _row_to_oferta(row: Any) -> dict[str, Any]:
        return {
            "idOferta": row.id_oferta,
            "codigoOferta": row.codigo_oferta,
            "idCiudadano": row.id_ciudadano,
            "nombreCiudadano": row.nombre_ciudadano,
            "telefonoCiudadano": row.telefono_ciudadano,
            "idMaterial": row.id_material,
            "nombreMaterial": row.nombre_material,
            "pesoEstimadoKg": float(row.peso_estimado_kg),
            "idDireccion": row.id_direccion,
            "direccionTexto": row.direccion_texto,
            "referenciaDireccion": row.referencia_direccion,
            "distrito": row.distrito,
            "latitud": float(row.latitud),
            "longitud": float(row.longitud),
            "fechaPreferida": str(row.fecha_preferida),
            "horarioPreferido": row.horario_preferido,
            "estado": row.estado,
            "observacionRevision": row.observacion_revision,
            "fechaRegistro": row.fecha_registro.isoformat(),
        }
