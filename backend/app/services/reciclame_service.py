"""Servicios de negocio y control de permisos por rol para Reciclame."""

from typing import Any
from fastapi import HTTPException, status
from app.repositories.personas_repo import PersonasRepository
from app.repositories.ofertas_repo import OfertasRepository
from app.repositories.visitas_repo import VisitasRepository
from app.repositories.recolecciones_repo import RecoleccionesRepository
from app.repositories.tarifas_repo import TarifasRepository
from app.repositories.pagos_repo import PagosRepository
from app.security import create_access_token, hash_password, verify_password


class ReciclameService:
    def __init__(self) -> None:
        self.personas = PersonasRepository()
        self.ofertas = OfertasRepository()
        self.visitas = VisitasRepository()
        self.recolecciones = RecoleccionesRepository()
        self.tarifas = TarifasRepository()
        self.pagos = PagosRepository()

    def login(self, correo: str, password: str) -> dict[str, Any]:
        persona = self.personas.obtener_por_correo(correo)
        if not persona or not persona["activo"] or not verify_password(password, persona["password_hash"]):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Credenciales inválidas.",
            )
        nombre_completo = f"{persona['nombres']} {persona['apellidos']}"
        token = create_access_token(
            {
                "sub": str(persona["id_persona"]),
                "id_persona": persona["id_persona"],
                "rol": persona["rol"],
                "id_recolector": persona["id_recolector"],
                "nombre_completo": nombre_completo,
            }
        )
        return {
            "accessToken": token,
            "tokenType": "bearer",
            "idPersona": persona["id_persona"],
            "rol": persona["rol"],
            "nombreCompleto": nombre_completo,
            "idRecolector": persona["id_recolector"],
        }

    def registrar_persona(self, payload: dict[str, Any], current_user: dict[str, Any] | None) -> dict[str, Any]:
        rol = payload.get("rol", "CIUDADANO")
        if rol != "CIUDADANO":
            if not current_user or current_user.get("rol") != "ADMINISTRADOR":
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Solo un administrador puede registrar recolectores o administradores.",
                )
        pwd_hash = hash_password(payload["password"])
        return self.personas.registrar(
            rol=rol,
            nombres=payload["nombres"],
            apellidos=payload["apellidos"],
            documento_identidad=payload["documento_identidad"],
            telefono=payload["telefono"],
            correo=payload["correo"],
            password_hash=pwd_hash,
            zona_asignada=payload.get("zona_asignada"),
            vehiculo=payload.get("vehiculo"),
        )

    def registrar_oferta(self, payload: dict[str, Any], current_user: dict[str, Any]) -> dict[str, Any]:
        rol = current_user["rol"]
        if rol == "CIUDADANO":
            id_ciudadano = current_user["id_persona"]
        elif rol == "ADMINISTRADOR":
            id_ciudadano = payload.get("id_ciudadano") or current_user["id_persona"]
        else:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Solo ciudadanos o administradores pueden registrar ofertas.",
            )
        return self.ofertas.registrar(
            id_ciudadano=id_ciudadano,
            id_material=payload["id_material"],
            peso_estimado_kg=payload["peso_estimado_kg"],
            direccion_texto=payload["direccion_texto"],
            referencia_direccion=payload["referencia_direccion"],
            distrito=payload["distrito"],
            latitud=payload["latitud"],
            longitud=payload["longitud"],
            fecha_preferida=payload["fecha_preferida"],
            horario_preferido=payload["horario_preferido"],
        )

    def listar_ofertas(self, current_user: dict[str, Any], estado: str | None = None) -> list[dict[str, Any]]:
        if current_user["rol"] == "CIUDADANO":
            return self.ofertas.listar(id_ciudadano=current_user["id_persona"], estado=estado)
        return self.ofertas.listar(estado=estado)

    def obtener_oferta(self, id_oferta: int, current_user: dict[str, Any]) -> dict[str, Any]:
        oferta = self.ofertas.obtener_por_id(id_oferta)
        if not oferta:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Oferta no encontrada.")
        if current_user["rol"] == "CIUDADANO" and oferta["idCiudadano"] != current_user["id_persona"]:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="No puedes consultar ofertas de otro ciudadano.",
            )
        return oferta

    def listar_visitas(self, current_user: dict[str, Any]) -> list[dict[str, Any]]:
        if current_user["rol"] == "RECOLECTOR":
            return self.visitas.listar(id_recolector=current_user.get("id_recolector"))
        return self.visitas.listar()

    def obtener_visita(self, id_visita: int, current_user: dict[str, Any]) -> dict[str, Any]:
        visita = self.visitas.obtener_por_id(id_visita)
        if not visita:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Visita no encontrada.")
        if (
            current_user["rol"] == "RECOLECTOR"
            and visita["idRecolector"] != current_user.get("id_recolector")
        ):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="No puedes consultar visitas asignadas a otro recolector.",
            )
        return visita

    def registrar_pesaje(self, payload: dict[str, Any], current_user: dict[str, Any]) -> dict[str, Any]:
        visita = self.visitas.obtener_por_id(payload["id_visita"])
        if not visita:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Visita no encontrada.")
        if (
            current_user["rol"] == "RECOLECTOR"
            and visita["idRecolector"] != current_user.get("id_recolector")
        ):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="No puedes registrar pesaje de una visita no asignada a tu perfil.",
            )
        return self.recolecciones.registrar_pesaje(
            id_visita=payload["id_visita"],
            peso_real_kg=payload["peso_real_kg"],
            observaciones_recolector=payload["observaciones_recolector"],
        )

    def listar_recolecciones(self, current_user: dict[str, Any]) -> list[dict[str, Any]]:
        if current_user["rol"] == "CIUDADANO":
            return self.recolecciones.listar(id_ciudadano=current_user["id_persona"])
        return self.recolecciones.listar()

    def obtener_recoleccion(self, id_recoleccion: int, current_user: dict[str, Any]) -> dict[str, Any]:
        rec = self.recolecciones.obtener_por_id(id_recoleccion)
        if not rec:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Recolección no encontrada.")
        if current_user["rol"] == "CIUDADANO":
            oferta = self.ofertas.obtener_por_id(rec["idOferta"])
            if not oferta or oferta["idCiudadano"] != current_user["id_persona"]:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="No puedes consultar recolecciones de otro ciudadano.",
                )
        return rec

    def listar_pagos(self, current_user: dict[str, Any]) -> list[dict[str, Any]]:
        if current_user["rol"] == "CIUDADANO":
            return self.pagos.listar(id_ciudadano=current_user["id_persona"])
        return self.pagos.listar()

    def obtener_pago(self, id_pago: int, current_user: dict[str, Any]) -> dict[str, Any]:
        pago = self.pagos.obtener_por_id(id_pago)
        if not pago:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Pago no encontrado.")
        if current_user["rol"] == "CIUDADANO":
            oferta = self.ofertas.obtener_por_id(pago["idOferta"])
            if not oferta or oferta["idCiudadano"] != current_user["id_persona"]:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="No puedes consultar pagos de otro ciudadano.",
                )
        return pago
