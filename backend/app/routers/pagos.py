from fastapi import APIRouter, Depends, status
from app.schemas.pago import PagoResponse, RegistrarPagoRequest
from app.security import require_roles
from app.services.reciclame_service import ReciclameService

router = APIRouter(prefix="/api/pagos", tags=["Pagos"])
service = ReciclameService()


@router.post("", response_model=PagoResponse, status_code=status.HTTP_201_CREATED)
def registrar_pago(
    payload: RegistrarPagoRequest,
    _: dict = Depends(require_roles("ADMINISTRADOR")),
):
    return service.pagos.registrar(
        id_recoleccion=payload.id_recoleccion,
        metodo_pago=payload.metodo_pago,
        referencia_pago=payload.referencia_pago,
    )


@router.get("", response_model=list[PagoResponse])
def listar_pagos(current_user: dict = Depends(require_roles("CIUDADANO", "ADMINISTRADOR"))):
    return service.listar_pagos(current_user)


@router.get("/{id_pago}", response_model=PagoResponse)
def obtener_pago(
    id_pago: int,
    current_user: dict = Depends(require_roles("CIUDADANO", "ADMINISTRADOR")),
):
    return service.obtener_pago(id_pago, current_user)
