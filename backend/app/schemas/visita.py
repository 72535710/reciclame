from typing import Literal
from pydantic import BaseModel, ConfigDict, Field

EstadoVisita = Literal["PROGRAMADA", "EN_CAMINO", "COMPLETADA", "CANCELADA"]


class ProgramarVisitaRequest(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    id_oferta: int = Field(..., alias="idOferta", gt=0)
    id_recolector: int = Field(..., alias="idRecolector", gt=0)
    fecha_programada: str = Field(..., alias="fechaProgramada")
    franja_horaria: str = Field(..., alias="franjaHoraria", min_length=3, max_length=40)


class AsignarRecolectorRequest(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    id_recolector: int = Field(..., alias="idRecolector", gt=0)


class ActualizarEstadoVisitaRequest(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    estado_visita: EstadoVisita = Field(..., alias="estadoVisita")


class VisitaResponse(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    id_visita: int = Field(..., alias="idVisita")
    id_oferta: int = Field(..., alias="idOferta")
    codigo_oferta: str = Field(..., alias="codigoOferta")
    id_recolector: int = Field(..., alias="idRecolector")
    nombre_recolector: str = Field(..., alias="nombreRecolector")
    fecha_programada: str = Field(..., alias="fechaProgramada")
    franja_horaria: str = Field(..., alias="franjaHoraria")
    estado_visita: EstadoVisita = Field(..., alias="estadoVisita")
    observaciones_visita: str | None = Field(default=None, alias="observacionesVisita")
