# Base de Datos ReciclameDB (SQL Server)

## 1. Orden de ejecución de scripts

Para reconstruir `ReciclameDB` desde cero en desarrollo, ejecutar en el siguiente orden (o usar `python init_db.py`):

El inicializador lee `backend/.env` y requiere `DEMO_USER_PASSWORD` (mínimo 12 caracteres) para crear las cuentas de demostración. Configura el valor localmente; no lo guardes en scripts SQL ni lo publiques. Los scripts de reconstrucción eliminan las tablas existentes, por lo que solo deben ejecutarse en una base de desarrollo respaldada.

1. `scripts/01_crear_base_datos.sql`
2. `scripts/02_crear_tablas.sql`
3. `functions/01_fn_calcular_importe.sql`
4. `procedures/01_sp_registrar_persona.sql`
5. `procedures/02_sp_registrar_oferta.sql`
6. `procedures/03_sp_consultar_ofertas.sql`
7. `procedures/04_sp_actualizar_estado_oferta.sql`
8. `procedures/05_sp_programar_visita.sql`
9. `procedures/06_sp_registrar_pesaje.sql`
10. `procedures/07_sp_tarifas.sql`
11. `procedures/08_sp_registrar_pago.sql`
12. `procedures/09_sp_consultar_historial_ventas.sql`
13. `scripts/03_datos_semilla.sql`

## 2. Diagrama Entidad-Relación (3FN)

```mermaid
erDiagram
    Roles ||--o{ Personas : "asigna"
    Personas ||--o| Recolectores : "extiende"
    Personas ||--o{ Direcciones : "registra"
    Personas ||--o{ Ofertas : "publica"
    Materiales ||--o{ Tarifas : "define"
    Materiales ||--o{ Ofertas : "clasifica"
    Direcciones ||--o{ Ofertas : "ubica"
    Ofertas ||--o| Visitas : "programa"
    Recolectores ||--o{ Visitas : "atiende"
    Visitas ||--o| Recolecciones : "genera"
    Ofertas ||--o| Recolecciones : "consolida"
    Tarifas ||--o{ Recolecciones : "aplica"
    Recolecciones ||--o| Pagos : "liquida"
```

## 3. Justificación de Normalización (hasta 3FN)

- **1FN**: Todos los atributos son atómicos (`nombres`, `apellidos`, `latitud`, `longitud`, etc.) y cada tabla tiene clave primaria `IDENTITY(1,1)`.
- **2FN**: No existen dependencias parciales porque todas las tablas utilizan clave primaria simple (`id_*`).
- **3FN**:
  - Los datos del rol están separados en `Roles` (`id_rol`), evitando repetir nombres o descripciones en `Personas`.
  - Los atributos exclusivos del recolector (`zona_asignada`, `vehiculo`, `disponible`) residen en `Recolectores`, evitando columnas nulas para ciudadanos o administradores.
  - La dirección y coordenadas geográficas residen en `Direcciones`, permitiendo reutilización sin duplicar textos en `Ofertas`.
  - **Excepción controlada de historial financiero**: En `Recolecciones` se conserva `tarifa_aplicada_por_kg` además de `id_tarifa_aplicada` para garantizar que futuras actualizaciones en `Tarifas` nunca alteren importes históricos ya pactados.

## 4. Diccionario de Datos resumido

| Tabla | Clave Primaria | Claves Foráneas | Reglas / Restricciones clave |
|---|---|---|---|
| `Roles` | `id_rol` | — | `nombre` UNIQUE (`CIUDADANO`, `RECOLECTOR`, `ADMINISTRADOR`) |
| `Personas` | `id_persona` | `id_rol` | `documento_identidad` UNIQUE, `correo` UNIQUE |
| `Recolectores` | `id_recolector` | `id_persona` (UNIQUE) | Extiende perfil de recolector |
| `Direcciones` | `id_direccion` | `id_persona` | `latitud` y `longitud` `DECIMAL(9,6)` |
| `Materiales` | `id_material` | — | `codigo` UNIQUE, `peso_minimo_kg > 0` |
| `Tarifas` | `id_tarifa` | `id_material` | `tarifa_por_kg > 0` |
| `Ofertas` | `id_oferta` | `id_ciudadano`, `id_material`, `id_direccion` | `codigo_oferta` UNIQUE, `peso_estimado_kg > 0`, `estado` CHECK |
| `Visitas` | `id_visita` | `id_oferta` (UNIQUE), `id_recolector` | `estado_visita` CHECK |
| `Recolecciones` | `id_recoleccion` | `id_visita` (UNIQUE), `id_oferta` (UNIQUE), `id_tarifa_aplicada` | `peso_real_kg > 0`, `tarifa_aplicada_por_kg > 0`, `importe_calculado >= 0` |
| `Pagos` | `id_pago` | `id_recoleccion` (UNIQUE) | Impide pagos duplicados por recolección |

## 5. Función y Procedimientos Almacenados

- `dbo.fn_CalcularImporteCompra(@PesoRealKg, @TarifaPorKg)`: Retorna `ROUND(@PesoRealKg * @TarifaPorKg, 2)` y `0.00` si hay valores inválidos.
- `dbo.sp_RegistrarPersona`: Registra persona (y fila en `Recolectores` si aplica) dentro de transacción.
- `dbo.sp_RegistrarOferta`: Registra dirección y oferta en transacción generando `codigo_oferta`.
- `dbo.sp_ConsultarOfertas`: Filtra ofertas por ciudadano o estado.
- `dbo.sp_ActualizarEstadoOferta`: Actualiza estado (`ACEPTADA`, `RECHAZADA`, `EN_REVISION`).
- `dbo.sp_ProgramarVisita` y `dbo.sp_AsignarRecolector`: Valida oferta `ACEPTADA`, crea visita y cambia oferta a `PROGRAMADA`.
- `dbo.sp_RegistrarPesaje`: Obtiene tarifa vigente, calcula importe con `fn_CalcularImporteCompra`, inserta recolección y actualiza visita/oferta en transacción.
- `dbo.sp_ConsultarTarifasVigentes` y `dbo.sp_ActualizarTarifa`: Consulta y actualiza tarifas vigentes.
- `dbo.sp_RegistrarPago`: Impide pagos duplicados, registra pago y finaliza oferta en transacción.
- `dbo.sp_ConsultarHistorialVentas`: Consulta consolidada de recolecciones y pagos.
