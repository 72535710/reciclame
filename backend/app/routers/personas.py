from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials
from app.schemas.persona import PersonaResponse, RegistrarPersonaRequest
from app.security import bearer_scheme, decode_access_token, get_current_user, require_roles
from app.services.reciclame_service import ReciclameService

router = APIRouter(prefix="/api/personas", tags=["Personas"])
service = ReciclameService()


@router.post("", response_model=PersonaResponse, status_code=status.HTTP_201_CREATED)
def registrar_persona(
    payload: RegistrarPersonaRequest,
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
):
    current_user = decode_access_token(credentials.credentials) if credentials else None
    return service.registrar_persona(payload.model_dump(), current_user)


@router.get("", response_model=list[PersonaResponse])
def listar_personas(_: dict = Depends(require_roles("ADMINISTRADOR"))):
    return service.personas.listar()


@router.get("/recolectores")
def listar_recolectores(_: dict = Depends(require_roles("ADMINISTRADOR"))):
    return service.personas.listar_recolectores()


@router.get("/{id_persona}", response_model=PersonaResponse)
def obtener_persona(id_persona: int, current_user: dict = Depends(get_current_user)):
    if current_user["rol"] != "ADMINISTRADOR" and current_user["id_persona"] != id_persona:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No puedes consultar información de otra persona.",
        )
    persona = service.personas.obtener_por_id(id_persona)
    if not persona:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Persona no encontrada.")
    return persona
