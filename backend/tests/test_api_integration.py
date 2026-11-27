"""Pruebas de integración reales contra SQL Server (ReciclameDB) y FastAPI."""

import os
import sys
import uuid
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def _login(correo: str, password: str) -> dict:
    res = client.post("/api/auth/login", json={"correo": correo, "password": password})
    assert res.status_code == 200, res.text
    return res.json()


def run_all_tests() -> None:
    demo_password = os.getenv("DEMO_USER_PASSWORD", "")
    if len(demo_password) < 12:
        raise RuntimeError("Configura DEMO_USER_PASSWORD con al menos 12 caracteres en backend/.env.")

    suffix = uuid.uuid4().hex[:8]

    # 1. Salud y tarifas públicas
    r_health = client.get("/api/health")
    assert r_health.status_code == 200 and r_health.json()["status"] == "ok"

    r_tarifas = client.get("/api/tarifas")
    assert r_tarifas.status_code == 200 and len(r_tarifas.json()) >= 4

    # 2. Registro de ciudadano de prueba y login
    correo_c1 = f"test_c1_{suffix}@reciclame.test"
    correo_c2 = f"test_c2_{suffix}@reciclame.test"
    r_reg1 = client.post(
        "/api/personas",
        json={
            "rol": "CIUDADANO",
            "nombres": "Prueba",
            "apellidos": "Ciudadano Uno",
            "documentoIdentidad": f"9{suffix[:7]}",
            "telefono": "987000111",
            "correo": correo_c1,
            "password": demo_password,
        },
    )
    assert r_reg1.status_code == 201, r_reg1.text

    r_reg2 = client.post(
        "/api/personas",
        json={
            "rol": "CIUDADANO",
            "nombres": "Prueba",
            "apellidos": "Ciudadano Dos",
            "documentoIdentidad": f"8{suffix[:7]}",
            "telefono": "987000222",
            "correo": correo_c2,
            "password": demo_password,
        },
    )
    assert r_reg2.status_code == 201, r_reg2.text

    tok_c1 = _login(correo_c1, demo_password)["accessToken"]
    tok_c2 = _login(correo_c2, demo_password)["accessToken"]
    tok_rec = _login("diego.vargas@reciclame.local", demo_password)["accessToken"]
    tok_admin = _login("admin@reciclame.local", demo_password)["accessToken"]

    hdr_c1 = {"Authorization": f"Bearer {tok_c1}"}
    hdr_c2 = {"Authorization": f"Bearer {tok_c2}"}
    hdr_rec = {"Authorization": f"Bearer {tok_rec}"}
    hdr_admin = {"Authorization": f"Bearer {tok_admin}"}

    # 3. Ciudadano 1 registra oferta
    r_oferta = client.post(
        "/api/ofertas",
        headers=hdr_c1,
        json={
            "idMaterial": 1,
            "pesoEstimadoKg": 10.0,
            "direccionTexto": "Av. Prueba 123",
            "referenciaDireccion": "Frente a parque prueba",
            "distrito": "Lince",
            "latitud": -12.0875,
            "longitud": -77.0332,
            "fechaPreferida": "2026-12-01",
            "horarioPreferido": "09:00 - 12:00",
        },
    )
    assert r_oferta.status_code == 201, r_oferta.text
    id_oferta = r_oferta.json()["idOferta"]

    # 4. Permisos: Ciudadano 2 NO puede consultar la oferta de Ciudadano 1
    r_forbidden_oferta = client.get(f"/api/ofertas/{id_oferta}", headers=hdr_c2)
    assert r_forbidden_oferta.status_code == 403

    # 5. Permisos: Ciudadano NO puede modificar tarifas
    r_forbidden_tarifa = client.put("/api/tarifas/1", headers=hdr_c1, json={"tarifaPorKg": 9.9})
    assert r_forbidden_tarifa.status_code == 403

    # 6. Admin acepta oferta y programa visita para recolector 1
    r_accept = client.patch(
        f"/api/ofertas/{id_oferta}/estado",
        headers=hdr_admin,
        json={"estado": "ACEPTADA", "observacionRevision": "Aprobada en prueba"},
    )
    assert r_accept.status_code == 200 and r_accept.json()["estado"] == "ACEPTADA"

    r_visita = client.post(
        "/api/visitas",
        headers=hdr_admin,
        json={
            "idOferta": id_oferta,
            "idRecolector": 1,
            "fechaProgramada": "2026-12-01",
            "franjaHoraria": "09:00 - 12:00",
        },
    )
    assert r_visita.status_code == 201, r_visita.text
    id_visita = r_visita.json()["idVisita"]

    # 7. Recolector registra pesaje real (12.5 kg * 1.80 = 22.50)
    r_pesaje = client.post(
        "/api/recolecciones",
        headers=hdr_rec,
        json={
            "idVisita": id_visita,
            "pesoRealKg": 12.5,
            "observacionesRecolector": "Prueba pesaje real OK",
        },
    )
    assert r_pesaje.status_code == 201, r_pesaje.text
    rec_data = r_pesaje.json()
    assert rec_data["tarifaAplicadaPorKg"] == 1.8
    assert rec_data["importeCalculado"] == 22.5
    id_recoleccion = rec_data["idRecoleccion"]

    # 8. Admin registra pago y verifica prevención de pago duplicado
    r_pago = client.post(
        "/api/pagos",
        headers=hdr_admin,
        json={
            "idRecoleccion": id_recoleccion,
            "metodoPago": "YAPE_PLIN",
            "referenciaPago": f"TEST-{suffix}",
        },
    )
    assert r_pago.status_code == 201, r_pago.text
    assert r_pago.json()["montoPagado"] == 22.5

    r_pago_dup = client.post(
        "/api/pagos",
        headers=hdr_admin,
        json={
            "idRecoleccion": id_recoleccion,
            "metodoPago": "EFECTIVO",
            "referenciaPago": f"DUP-{suffix}",
        },
    )
    assert r_pago_dup.status_code == 400

    # 9. Cambio de tarifa NO altera el registro histórico
    r_upd_tarifa = client.put("/api/tarifas/1", headers=hdr_admin, json={"tarifaPorKg": 2.0})
    assert r_upd_tarifa.status_code == 200 and r_upd_tarifa.json()["tarifaPorKg"] == 2.0
    r_hist = client.get(f"/api/recolecciones/{id_recoleccion}", headers=hdr_c1)
    assert r_hist.status_code == 200 and r_hist.json()["tarifaAplicadaPorKg"] == 1.8
    # Restaurar tarifa base 1.80
    client.put("/api/tarifas/1", headers=hdr_admin, json={"tarifaPorKg": 1.8})

    print("ALL_INTEGRATION_TESTS_PASSED")


if __name__ == "__main__":
    run_all_tests()
