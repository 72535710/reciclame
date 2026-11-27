from pydantic import BaseModel, ConfigDict, Field


class ActualizarTarifaRequest(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    tarifa_por_kg: float = Field(..., alias="tarifaPorKg", gt=0, le=100)


class MaterialTarifaResponse(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    id_tarifa: int = Field(..., alias="idTarifa")
    id_material: int = Field(..., alias="idMaterial")
    codigo_material: str = Field(..., alias="codigoMaterial")
    nombre_material: str = Field(..., alias="nombreMaterial")
    descripcion: str
    requisitos_aceptacion: list[str] = Field(..., alias="requisitosAceptacion")
    tarifa_por_kg: float = Field(..., alias="tarifaPorKg")
    moneda: str
    peso_minimo_kg: float = Field(..., alias="pesoMinimoKg")
    vigente_desde: str = Field(..., alias="vigenteDesde")
    activo: bool
