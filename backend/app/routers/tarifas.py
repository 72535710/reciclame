from fastapi import APIRouter, Depends
from app.schemas.tarifa import ActualizarTarifaRequest, MaterialTarifaResponse
from app.security import require_roles
from app.services.reciclame_service import ReciclameService

router = APIRouter(prefix="/api/tarifas", tags=["Tarifas"])
service = ReciclameService()


@router.get("", response_model=list[MaterialTarifaResponse])
def listar_tarifas():
    return service.tarifas.listar_vigentes()


@router.put("/{id_tarifa}", response_model=MaterialTarifaResponse)
def actualizar_tarifa(
    id_tarifa: int,
    payload: ActualizarTarifaRequest,
    _: dict = Depends(require_roles("ADMINISTRADOR")),
):
    return service.tarifas.actualizar(id_tarifa, payload.tarifa_por_kg)
