from pydantic import BaseModel, ConfigDict, Field


class RegistrarPesajeRequest(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    id_visita: int = Field(..., alias="idVisita", gt=0)
    peso_real_kg: float = Field(..., alias="pesoRealKg", gt=0, le=5000)
    observaciones_recolector: str = Field(
        ..., alias="observacionesRecolector", min_length=3, max_length=350
    )


class RecoleccionResponse(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    id_recoleccion: int = Field(..., alias="idRecoleccion")
    id_visita: int = Field(..., alias="idVisita")
    id_oferta: int = Field(..., alias="idOferta")
    codigo_oferta: str = Field(..., alias="codigoOferta")
    id_material: int = Field(..., alias="idMaterial")
    nombre_material: str = Field(..., alias="nombreMaterial")
    peso_estimado_kg: float = Field(..., alias="pesoEstimadoKg")
    peso_real_kg: float = Field(..., alias="pesoRealKg")
    id_tarifa_aplicada: int = Field(..., alias="idTarifaAplicada")
    tarifa_aplicada_por_kg: float = Field(..., alias="tarifaAplicadaPorKg")
    importe_calculado: float = Field(..., alias="importeCalculado")
    moneda: str
    observaciones_recolector: str = Field(..., alias="observacionesRecolector")
    fecha_pesaje: str = Field(..., alias="fechaPesaje")
