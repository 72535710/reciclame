-- ============================================================================
-- 01_fn_calcular_importe.sql
-- Función escalar oficial: IMPORTE = PESO REAL (kg) * TARIFA POR KG
-- ============================================================================
USE ReciclameDB;
GO

IF OBJECT_ID(N'dbo.fn_CalcularImporteCompra', N'FN') IS NOT NULL
    DROP FUNCTION dbo.fn_CalcularImporteCompra;
GO

CREATE FUNCTION dbo.fn_CalcularImporteCompra (
    @PesoRealKg DECIMAL(10,2),
    @TarifaPorKg DECIMAL(10,2)
)
RETURNS DECIMAL(12,2)
AS
BEGIN
    IF @PesoRealKg IS NULL OR @TarifaPorKg IS NULL OR @PesoRealKg <= 0 OR @TarifaPorKg <= 0
        RETURN 0.00;

    RETURN ROUND(@PesoRealKg * @TarifaPorKg, 2);
END;
GO
