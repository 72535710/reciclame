-- ============================================================================
-- 04_sp_actualizar_estado_oferta.sql
-- ============================================================================
USE ReciclameDB;
GO

IF OBJECT_ID(N'dbo.sp_ActualizarEstadoOferta', N'P') IS NOT NULL
    DROP PROCEDURE dbo.sp_ActualizarEstadoOferta;
GO

CREATE PROCEDURE dbo.sp_ActualizarEstadoOferta
    @IdOferta INT,
    @Estado VARCHAR(25),
    @ObservacionRevision NVARCHAR(300) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF @Estado NOT IN ('ACEPTADA', 'RECHAZADA', 'EN_REVISION')
        THROW 50020, 'Estado de revisión no permitido.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.Ofertas WHERE id_oferta = @IdOferta)
        THROW 50021, 'La oferta especificada no existe.', 1;

    UPDATE dbo.Ofertas
    SET estado = @Estado,
        observacion_revision = @ObservacionRevision
    WHERE id_oferta = @IdOferta;

    EXEC dbo.sp_ConsultarOfertas @IdCiudadano = NULL, @Estado = NULL;
END;
GO
