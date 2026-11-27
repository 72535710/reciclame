from typing import Literal
from pydantic import BaseModel, ConfigDict, Field

EstadoOferta = Literal[
    "REGISTRADA",
    "EN_REVISION",
    "ACEPTADA",
    "RECHAZADA",
    "PROGRAMADA",
    "VISITADA",
    "PAGADA",
    "FINALIZADA",
]


class RegistrarOfertaRequest(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    id_ciudadano: int | None = Field(default=None, alias="idCiudadano")
    id_material: int = Field(..., alias="idMaterial", gt=0)
    peso_estimado_kg: float = Field(..., alias="pesoEstimadoKg", gt=0, le=5000)
    direccion_texto: str = Field(..., alias="direccionTexto", min_length=5, max_length=250)
    referencia_direccion: str = Field(..., alias="referenciaDireccion", min_length=3, max_length=250)
    distrito: str = Field(..., min_length=2, max_length=100)
    latitud: float = Field(..., ge=-90, le=90)
    longitud: float = Field(..., ge=-180, le=180)
    fecha_preferida: str = Field(..., alias="fechaPreferida")
    horario_preferido: str = Field(..., alias="horarioPreferido", min_length=3, max_length=40)


class ActualizarEstadoOfertaRequest(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    estado: Literal["ACEPTADA", "RECHAZADA", "EN_REVISION"]
    observacion_revision: str | None = Field(default=None, alias="observacionRevision", max_length=300)


class OfertaResponse(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    id_oferta: int = Field(..., alias="idOferta")
    codigo_oferta: str = Field(..., alias="codigoOferta")
    id_ciudadano: int = Field(..., alias="idCiudadano")
    nombre_ciudadano: str = Field(..., alias="nombreCiudadano")
    telefono_ciudadano: str = Field(..., alias="telefonoCiudadano")
    id_material: int = Field(..., alias="idMaterial")
    nombre_material: str = Field(..., alias="nombreMaterial")
    peso_estimado_kg: float = Field(..., alias="pesoEstimadoKg")
    id_direccion: int = Field(..., alias="idDireccion")
    direccion_texto: str = Field(..., alias="direccionTexto")
    referencia_direccion: str = Field(..., alias="referenciaDireccion")
    distrito: str
    latitud: float
    longitud: float
    fecha_preferida: str = Field(..., alias="fechaPreferida")
    horario_preferido: str = Field(..., alias="horarioPreferido")
    estado: EstadoOferta
    observacion_revision: str | None = Field(default=None, alias="observacionRevision")
    fecha_registro: str = Field(..., alias="fechaRegistro")
