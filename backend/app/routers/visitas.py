from fastapi import APIRouter, Depends, HTTPException, status
from app.schemas.visita import (
    ActualizarEstadoVisitaRequest,
    AsignarRecolectorRequest,
    ProgramarVisitaRequest,
    VisitaResponse,
)
from app.security import require_roles
from app.services.reciclame_service import ReciclameService

router = APIRouter(prefix="/api/visitas", tags=["Visitas"])
service = ReciclameService()


@router.post("", response_model=VisitaResponse, status_code=status.HTTP_201_CREATED)
def programar_visita(
    payload: ProgramarVisitaRequest,
    _: dict = Depends(require_roles("ADMINISTRADOR")),
):
    return service.visitas.programar(
        id_oferta=payload.id_oferta,
        id_recolector=payload.id_recolector,
        fecha_programada=payload.fecha_programada,
        franja_horaria=payload.franja_horaria,
    )


@router.get("", response_model=list[VisitaResponse])
def listar_visitas(current_user: dict = Depends(require_roles("RECOLECTOR", "ADMINISTRADOR"))):
    return service.listar_visitas(current_user)


@router.get("/{id_visita}", response_model=VisitaResponse)
def obtener_visita(
    id_visita: int,
    current_user: dict = Depends(require_roles("RECOLECTOR", "ADMINISTRADOR")),
):
    return service.obtener_visita(id_visita, current_user)


@router.patch("/{id_visita}/asignar", response_model=VisitaResponse)
def asignar_recolector(
    id_visita: int,
    payload: AsignarRecolectorRequest,
    _: dict = Depends(require_roles("ADMINISTRADOR")),
):
    return service.visitas.asignar_recolector(id_visita, payload.id_recolector)


@router.patch("/{id_visita}/estado", response_model=VisitaResponse)
def actualizar_estado_visita(
    id_visita: int,
    payload: ActualizarEstadoVisitaRequest,
    current_user: dict = Depends(require_roles("RECOLECTOR", "ADMINISTRADOR")),
):
    visita = service.obtener_visita(id_visita, current_user)
    actualizada = service.visitas.actualizar_estado(visita["idVisita"], payload.estado_visita)
    if not actualizada:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Visita no encontrada.")
    return actualizada
