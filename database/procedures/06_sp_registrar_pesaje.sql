-- ============================================================================
-- 06_sp_registrar_pesaje.sql
-- Registra peso real, aplica tarifa vigente, calcula importe con fn_CalcularImporteCompra
-- y conserva tarifa_aplicada_por_kg en Recolecciones.
-- ============================================================================
USE ReciclameDB;
GO

IF OBJECT_ID(N'dbo.sp_RegistrarPesaje', N'P') IS NOT NULL
    DROP PROCEDURE dbo.sp_RegistrarPesaje;
GO

CREATE PROCEDURE dbo.sp_RegistrarPesaje
    @IdVisita INT,
    @PesoRealKg DECIMAL(10,2),
    @ObservacionesRecolector NVARCHAR(350)
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        BEGIN TRAN;

        IF @PesoRealKg <= 0
            THROW 50040, 'El peso real debe ser mayor a cero.', 1;

        DECLARE @IdOferta INT, @IdMaterial INT, @EstadoVisita VARCHAR(25);
        SELECT @IdOferta = v.id_oferta, @EstadoVisita = v.estado_visita, @IdMaterial = o.id_material
        FROM dbo.Visitas v
        INNER JOIN dbo.Ofertas o ON o.id_oferta = v.id_oferta
        WHERE v.id_visita = @IdVisita;

        IF @IdOferta IS NULL
            THROW 50041, 'La visita especificada no existe.', 1;

        IF @EstadoVisita = 'COMPLETADA' OR EXISTS (SELECT 1 FROM dbo.Recolecciones WHERE id_visita = @IdVisita)
            THROW 50042, 'Esta visita ya tiene un pesaje registrado.', 1;

        DECLARE @IdTarifa INT, @TarifaPorKg DECIMAL(10,2), @Moneda VARCHAR(10);
        SELECT TOP 1 @IdTarifa = id_tarifa, @TarifaPorKg = tarifa_por_kg, @Moneda = moneda
        FROM dbo.Tarifas
        WHERE id_material = @IdMaterial AND activo = 1
        ORDER BY vigente_desde DESC, id_tarifa DESC;

        IF @IdTarifa IS NULL
            THROW 50043, 'No existe tarifa activa para el material de la oferta.', 1;

        DECLARE @Importe DECIMAL(12,2) = dbo.fn_CalcularImporteCompra(@PesoRealKg, @TarifaPorKg);

        INSERT INTO dbo.Recolecciones (
            id_visita, id_oferta, peso_real_kg, id_tarifa_aplicada,
            tarifa_aplicada_por_kg, importe_calculado, moneda, observaciones_recolector
        )
        VALUES (
            @IdVisita, @IdOferta, @PesoRealKg, @IdTarifa,
            @TarifaPorKg, @Importe, @Moneda, @ObservacionesRecolector
        );

        DECLARE @IdRecoleccion INT = SCOPE_IDENTITY();

        UPDATE dbo.Visitas
        SET estado_visita = 'COMPLETADA',
            observaciones_visita = @ObservacionesRecolector
        WHERE id_visita = @IdVisita;

        UPDATE dbo.Ofertas
        SET estado = 'VISITADA'
        WHERE id_oferta = @IdOferta;

        COMMIT TRAN;

        SELECT rec.id_recoleccion, rec.id_visita, rec.id_oferta, o.codigo_oferta,
               o.id_material, m.nombre AS nombre_material, o.peso_estimado_kg,
               rec.peso_real_kg, rec.id_tarifa_aplicada, rec.tarifa_aplicada_por_kg,
               rec.importe_calculado, rec.moneda, rec.observaciones_recolector, rec.fecha_pesaje
        FROM dbo.Recolecciones rec
        INNER JOIN dbo.Ofertas o ON o.id_oferta = rec.id_oferta
        INNER JOIN dbo.Materiales m ON m.id_material = o.id_material
        WHERE rec.id_recoleccion = @IdRecoleccion;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRAN;
        THROW;
    END CATCH
END;
GO
