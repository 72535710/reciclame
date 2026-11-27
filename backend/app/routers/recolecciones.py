from fastapi import APIRouter, Depends, status
from app.schemas.recoleccion import RecoleccionResponse, RegistrarPesajeRequest
from app.security import get_current_user, require_roles
from app.services.reciclame_service import ReciclameService

router = APIRouter(prefix="/api/recolecciones", tags=["Recolecciones"])
service = ReciclameService()


@router.post("", response_model=RecoleccionResponse, status_code=status.HTTP_201_CREATED)
def registrar_pesaje(
    payload: RegistrarPesajeRequest,
    current_user: dict = Depends(require_roles("RECOLECTOR", "ADMINISTRADOR")),
):
    return service.registrar_pesaje(payload.model_dump(), current_user)


@router.get("", response_model=list[RecoleccionResponse])
def listar_recolecciones(current_user: dict = Depends(get_current_user)):
    return service.listar_recolecciones(current_user)


@router.get("/{id_recoleccion}", response_model=RecoleccionResponse)
def obtener_recoleccion(id_recoleccion: int, current_user: dict = Depends(get_current_user)):
    return service.obtener_recoleccion(id_recoleccion, current_user)
