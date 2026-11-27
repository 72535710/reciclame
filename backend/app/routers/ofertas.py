from fastapi import APIRouter, Depends, HTTPException, Query, status
from app.schemas.oferta import (
    ActualizarEstadoOfertaRequest,
    OfertaResponse,
    RegistrarOfertaRequest,
)
from app.security import get_current_user, require_roles
from app.services.reciclame_service import ReciclameService

router = APIRouter(prefix="/api/ofertas", tags=["Ofertas"])
service = ReciclameService()


@router.post("", response_model=OfertaResponse, status_code=status.HTTP_201_CREATED)
def registrar_oferta(
    payload: RegistrarOfertaRequest,
    current_user: dict = Depends(require_roles("CIUDADANO", "ADMINISTRADOR")),
):
    return service.registrar_oferta(payload.model_dump(), current_user)


@router.get("", response_model=list[OfertaResponse])
def listar_ofertas(
    estado: str | None = Query(default=None),
    current_user: dict = Depends(get_current_user),
):
    return service.listar_ofertas(current_user, estado)


@router.get("/{id_oferta}", response_model=OfertaResponse)
def obtener_oferta(id_oferta: int, current_user: dict = Depends(get_current_user)):
    return service.obtener_oferta(id_oferta, current_user)


@router.patch("/{id_oferta}/estado", response_model=OfertaResponse)
def actualizar_estado_oferta(
    id_oferta: int,
    payload: ActualizarEstadoOfertaRequest,
    _: dict = Depends(require_roles("ADMINISTRADOR")),
):
    actualizada = service.ofertas.actualizar_estado(
        id_oferta=id_oferta,
        estado=payload.estado,
        observacion_revision=payload.observacion_revision,
    )
    if not actualizada:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Oferta no encontrada.")
    return actualizada
