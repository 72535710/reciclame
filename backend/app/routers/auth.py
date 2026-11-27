from fastapi import APIRouter, Depends
from app.schemas.auth import LoginRequest, TokenResponse
from app.security import get_current_user
from app.services.reciclame_service import ReciclameService

router = APIRouter(prefix="/api/auth", tags=["Autenticación"])
service = ReciclameService()


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest):
    return service.login(payload.correo, payload.password)


@router.get("/me")
def me(current_user: dict = Depends(get_current_user)):
    return current_user
