# Backend FastAPI — Reciclame

API REST de **Reciclame** construida con **Python**, **FastAPI**, **Pydantic** y **pyodbc** sobre **Microsoft SQL Server (`ReciclameDB`)**, sin ORM y ejecutando procedimientos almacenados.

## 1. Estructura

```text
backend/
├── app/
│   ├── routers/         # Endpoints HTTP y autorización por rol
│   ├── schemas/         # Esquemas Pydantic compatibles con Angular (camelCase)
│   ├── services/        # Reglas de negocio y control de propiedad de recursos
│   ├── repositories/    # Acceso SQL Server vía pyodbc y procedimientos almacenados
│   ├── database/        # Conexión centralizada a ReciclameDB
│   ├── security.py      # PBKDF2-SHA256 y tokens JWT HS256
│   └── main.py          # App FastAPI, CORS, manejo centralizado de errores
├── tests/               # Pruebas de integración contra SQL Server
├── .env.example
├── requirements.txt
└── README.md
```

## 2. Ejecución local

```powershell
cd E:\Reciclame\backend
copy .env.example .env
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Antes de iniciar la API, configura `JWT_SECRET_KEY` con un valor aleatorio de al menos 32 caracteres y `DEMO_USER_PASSWORD` con una contraseña local de al menos 12 caracteres. No compartas ni versionees `.env`; `.env.example` contiene solo marcadores de configuración.

Documentación interactiva Swagger disponible en: `http://localhost:8000/docs`.

## 3. Endpoints principales

- **Autenticación**: `POST /api/auth/login`, `GET /api/auth/me`
- **Personas**: `POST /api/personas`, `GET /api/personas`, `GET /api/personas/{id}`
- **Ofertas**: `POST /api/ofertas`, `GET /api/ofertas`, `GET /api/ofertas/{id}`, `PATCH /api/ofertas/{id}/estado`
- **Visitas**: `POST /api/visitas`, `GET /api/visitas`, `GET /api/visitas/{id}`, `PATCH /api/visitas/{id}/asignar`
- **Recolecciones**: `POST /api/recolecciones`, `GET /api/recolecciones`, `GET /api/recolecciones/{id}`
- **Tarifas**: `GET /api/tarifas`, `PUT /api/tarifas/{id}`
- **Pagos**: `POST /api/pagos`, `GET /api/pagos`, `GET /api/pagos/{id}`

## 4. Ejemplos JSON (compatibles con Angular)

### Registrar oferta (`POST /api/ofertas`)
```json
{
  "idMaterial": 1,
  "pesoEstimadoKg": 12.5,
  "direccionTexto": "Av. Arequipa 2450",
  "referenciaDireccion": "Frente al parque",
  "distrito": "Lince",
  "latitud": -12.0875,
  "longitud": -77.0332,
  "fechaPreferida": "2026-11-29",
  "horarioPreferido": "09:00 - 12:00"
}
```

### Registrar pesaje (`POST /api/recolecciones`)
```json
{
  "idVisita": 1,
  "pesoRealKg": 14.0,
  "observacionesRecolector": "Botellas limpias y compactadas"
}
```
El backend ignora cualquier importe enviado externamente y calcula `importeCalculado` en SQL Server mediante `dbo.fn_CalcularImporteCompra`.
