from typing import Literal
from pydantic import BaseModel, ConfigDict, Field

MetodoPago = Literal["EFECTIVO", "TRANSFERENCIA", "YAPE_PLIN"]
EstadoPago = Literal["PENDIENTE", "PAGADO"]


class RegistrarPagoRequest(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    id_recoleccion: int = Field(..., alias="idRecoleccion", gt=0)
    metodo_pago: MetodoPago = Field(..., alias="metodoPago")
    referencia_pago: str = Field(..., alias="referenciaPago", min_length=3, max_length=80)


class PagoResponse(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    id_pago: int = Field(..., alias="idPago")
    id_recoleccion: int = Field(..., alias="idRecoleccion")
    id_oferta: int = Field(..., alias="idOferta")
    codigo_oferta: str = Field(..., alias="codigoOferta")
    nombre_ciudadano: str = Field(..., alias="nombreCiudadano")
    monto_pagado: float = Field(..., alias="montoPagado")
    moneda: str
    metodo_pago: MetodoPago = Field(..., alias="metodoPago")
    referencia_pago: str = Field(..., alias="referenciaPago")
    estado_pago: EstadoPago = Field(..., alias="estadoPago")
    fecha_pago: str = Field(..., alias="fechaPago")
