-- ============================================================================
-- 08_sp_registrar_pago.sql
-- ============================================================================
USE ReciclameDB;
GO

IF OBJECT_ID(N'dbo.sp_RegistrarPago', N'P') IS NOT NULL
    DROP PROCEDURE dbo.sp_RegistrarPago;
GO

CREATE PROCEDURE dbo.sp_RegistrarPago
    @IdRecoleccion INT,
    @MetodoPago VARCHAR(25),
    @ReferenciaPago VARCHAR(80)
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        BEGIN TRAN;

        DECLARE @IdOferta INT, @Importe DECIMAL(12,2), @Moneda VARCHAR(10);
        SELECT @IdOferta = id_oferta, @Importe = importe_calculado, @Moneda = moneda
        FROM dbo.Recolecciones
        WHERE id_recoleccion = @IdRecoleccion;

        IF @IdOferta IS NULL
            THROW 50060, 'La recolección especificada no existe.', 1;

        IF EXISTS (SELECT 1 FROM dbo.Pagos WHERE id_recoleccion = @IdRecoleccion)
            THROW 50061, 'Esta recolección ya tiene un pago registrado.', 1;

        INSERT INTO dbo.Pagos (id_recoleccion, monto_pagado, moneda, metodo_pago, referencia_pago, estado_pago)
        VALUES (@IdRecoleccion, @Importe, @Moneda, @MetodoPago, @ReferenciaPago, 'PAGADO');

        DECLARE @IdPago INT = SCOPE_IDENTITY();

        UPDATE dbo.Ofertas
        SET estado = 'FINALIZADA'
        WHERE id_oferta = @IdOferta;

        COMMIT TRAN;

        SELECT pg.id_pago, pg.id_recoleccion, o.id_oferta, o.codigo_oferta,
               CONCAT(per.nombres, ' ', per.apellidos) AS nombre_ciudadano,
               pg.monto_pagado, pg.moneda, pg.metodo_pago, pg.referencia_pago,
               pg.estado_pago, pg.fecha_pago
        FROM dbo.Pagos pg
        INNER JOIN dbo.Recolecciones rec ON rec.id_recoleccion = pg.id_recoleccion
        INNER JOIN dbo.Ofertas o ON o.id_oferta = rec.id_oferta
        INNER JOIN dbo.Personas per ON per.id_persona = o.id_ciudadano
        WHERE pg.id_pago = @IdPago;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRAN;
        THROW;
    END CATCH
END;
GO
