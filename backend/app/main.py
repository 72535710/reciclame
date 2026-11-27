"""Punto de entrada principal de la API REST de Reciclame."""

import os
import pyodbc
from dotenv import load_dotenv
from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from app.routers import auth, ofertas, pagos, personas, recolecciones, tarifas, visitas

load_dotenv()

app = FastAPI(
    title="Reciclame API",
    description="API REST de compraventa de botellas de plástico mediante recolección domiciliaria.",
    version="1.0.0",
)

cors_origins = [
    origin.strip()
    for origin in os.getenv("CORS_ORIGINS", "http://localhost:4200").split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(pyodbc.Error)
def handle_pyodbc_error(_: Request, exc: pyodbc.Error) -> JSONResponse:
    message = str(exc)
    if "500" in message or "ya " in message.lower() or "no existe" in message.lower():
        return JSONResponse(
            status_code=status.HTTP_400_BAD_REQUEST,
            content={"detail": f"Error de validación en base de datos: {message}"},
        )
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "Error interno al comunicarse con SQL Server."},
    )


@app.get("/api/health", tags=["Salud"])
def health_check():
    return {"status": "ok", "service": "reciclame-api"}


app.include_router(auth.router)
app.include_router(personas.router)
app.include_router(ofertas.router)
app.include_router(visitas.router)
app.include_router(recolecciones.router)
app.include_router(tarifas.router)
app.include_router(pagos.router)
