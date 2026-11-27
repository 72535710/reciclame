from pydantic import BaseModel, ConfigDict, Field


class LoginRequest(BaseModel):
    correo: str = Field(..., min_length=5, max_length=150)
    password: str = Field(..., min_length=6, max_length=128)


class TokenResponse(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    access_token: str = Field(..., alias="accessToken")
    token_type: str = Field(default="bearer", alias="tokenType")
    id_persona: int = Field(..., alias="idPersona")
    rol: str
    nombre_completo: str = Field(..., alias="nombreCompleto")
    id_recolector: int | None = Field(default=None, alias="idRecolector")
