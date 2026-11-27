from typing import Literal
from pydantic import BaseModel, ConfigDict, Field

RolUsuario = Literal["CIUDADANO", "RECOLECTOR", "ADMINISTRADOR"]


class RegistrarPersonaRequest(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    rol: RolUsuario = "CIUDADANO"
    nombres: str = Field(..., min_length=2, max_length=100)
    apellidos: str = Field(..., min_length=2, max_length=100)
    documento_identidad: str = Field(..., alias="documentoIdentidad", min_length=6, max_length=20)
    telefono: str = Field(..., min_length=7, max_length=20)
    correo: str = Field(..., min_length=5, max_length=150)
    password: str = Field(..., min_length=6, max_length=128)
    zona_asignada: str | None = Field(default=None, alias="zonaAsignada", max_length=120)
    vehiculo: str | None = Field(default=None, max_length=120)


class PersonaResponse(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    id_persona: int = Field(..., alias="idPersona")
    nombres: str
    apellidos: str
    documento_identidad: str = Field(..., alias="documentoIdentidad")
    telefono: str
    correo: str
    rol: RolUsuario
    activo: bool
