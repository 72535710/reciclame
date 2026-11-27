-- ============================================================================
-- 07_sp_tarifas.sql
-- ============================================================================
USE ReciclameDB;
GO

IF OBJECT_ID(N'dbo.sp_ConsultarTarifasVigentes', N'P') IS NOT NULL
    DROP PROCEDURE dbo.sp_ConsultarTarifasVigentes;
GO

CREATE PROCEDURE dbo.sp_ConsultarTarifasVigentes
AS
BEGIN
    SET NOCOUNT ON;

    SELECT t.id_tarifa, t.id_material, m.codigo AS codigo_material,
           m.nombre AS nombre_material, m.descripcion, m.requisitos_aceptacion,
           t.tarifa_por_kg, t.moneda, m.peso_minimo_kg, t.vigente_desde, t.activo
    FROM dbo.Tarifas t
    INNER JOIN dbo.Materiales m ON m.id_material = t.id_material
    WHERE t.activo = 1 AND m.activo = 1
    ORDER BY t.id_tarifa;
END;
GO

IF OBJECT_ID(N'dbo.sp_ActualizarTarifa', N'P') IS NOT NULL
    DROP PROCEDURE dbo.sp_ActualizarTarifa;
GO

CREATE PROCEDURE dbo.sp_ActualizarTarifa
    @IdTarifa INT,
    @NuevaTarifaPorKg DECIMAL(10,2)
AS
BEGIN
    SET NOCOUNT ON;

    IF @NuevaTarifaPorKg <= 0
        THROW 50050, 'La tarifa por kilogramo debe ser mayor a cero.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.Tarifas WHERE id_tarifa = @IdTarifa)
        THROW 50051, 'La tarifa especificada no existe.', 1;

    UPDATE dbo.Tarifas
    SET tarifa_por_kg = @NuevaTarifaPorKg,
        vigente_desde = CAST(SYSUTCDATETIME() AS DATE)
    WHERE id_tarifa = @IdTarifa;

    SELECT t.id_tarifa, t.id_material, m.codigo AS codigo_material,
           m.nombre AS nombre_material, m.descripcion, m.requisitos_aceptacion,
           t.tarifa_por_kg, t.moneda, m.peso_minimo_kg, t.vigente_desde, t.activo
    FROM dbo.Tarifas t
    INNER JOIN dbo.Materiales m ON m.id_material = t.id_material
    WHERE t.id_tarifa = @IdTarifa;
END;
GO
