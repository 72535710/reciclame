-- ============================================================================
-- 05_sp_programar_visita.sql
-- ============================================================================
USE ReciclameDB;
GO

IF OBJECT_ID(N'dbo.sp_ProgramarVisita', N'P') IS NOT NULL
    DROP PROCEDURE dbo.sp_ProgramarVisita;
GO

CREATE PROCEDURE dbo.sp_ProgramarVisita
    @IdOferta INT,
    @IdRecolector INT,
    @FechaProgramada DATE,
    @FranjaHoraria VARCHAR(40)
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        BEGIN TRAN;

        DECLARE @EstadoOferta VARCHAR(25);
        SELECT @EstadoOferta = estado FROM dbo.Ofertas WHERE id_oferta = @IdOferta;

        IF @EstadoOferta IS NULL
            THROW 50030, 'La oferta no existe.', 1;

        IF @EstadoOferta <> 'ACEPTADA'
            THROW 50031, 'Solo se pueden programar visitas para ofertas en estado ACEPTADA.', 1;

        IF NOT EXISTS (SELECT 1 FROM dbo.Recolectores WHERE id_recolector = @IdRecolector AND disponible = 1)
            THROW 50032, 'El recolector no existe o no está disponible.', 1;

        IF EXISTS (SELECT 1 FROM dbo.Visitas WHERE id_oferta = @IdOferta)
            THROW 50033, 'La oferta ya tiene una visita programada.', 1;

        INSERT INTO dbo.Visitas (id_oferta, id_recolector, fecha_programada, franja_horaria, estado_visita)
        VALUES (@IdOferta, @IdRecolector, @FechaProgramada, @FranjaHoraria, 'PROGRAMADA');

        DECLARE @IdVisita INT = SCOPE_IDENTITY();

        UPDATE dbo.Ofertas SET estado = 'PROGRAMADA' WHERE id_oferta = @IdOferta;

        COMMIT TRAN;

        SELECT v.id_visita, v.id_oferta, o.codigo_oferta, v.id_recolector,
               CONCAT(p.nombres, ' ', p.apellidos) AS nombre_recolector,
               v.fecha_programada, v.franja_horaria, v.estado_visita, v.observaciones_visita
        FROM dbo.Visitas v
        INNER JOIN dbo.Ofertas o ON o.id_oferta = v.id_oferta
        INNER JOIN dbo.Recolectores r ON r.id_recolector = v.id_recolector
        INNER JOIN dbo.Personas p ON p.id_persona = r.id_persona
        WHERE v.id_visita = @IdVisita;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRAN;
        THROW;
    END CATCH
END;
GO

IF OBJECT_ID(N'dbo.sp_AsignarRecolector', N'P') IS NOT NULL
    DROP PROCEDURE dbo.sp_AsignarRecolector;
GO

CREATE PROCEDURE dbo.sp_AsignarRecolector
    @IdVisita INT,
    @IdRecolector INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.Visitas WHERE id_visita = @IdVisita)
        THROW 50034, 'La visita especificada no existe.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.Recolectores WHERE id_recolector = @IdRecolector AND disponible = 1)
        THROW 50035, 'El recolector no existe o no está disponible.', 1;

    UPDATE dbo.Visitas
    SET id_recolector = @IdRecolector
    WHERE id_visita = @IdVisita;

    SELECT v.id_visita, v.id_oferta, o.codigo_oferta, v.id_recolector,
           CONCAT(p.nombres, ' ', p.apellidos) AS nombre_recolector,
           v.fecha_programada, v.franja_horaria, v.estado_visita, v.observaciones_visita
    FROM dbo.Visitas v
    INNER JOIN dbo.Ofertas o ON o.id_oferta = v.id_oferta
    INNER JOIN dbo.Recolectores r ON r.id_recolector = v.id_recolector
    INNER JOIN dbo.Personas p ON p.id_persona = r.id_persona
    WHERE v.id_visita = @IdVisita;
END;
GO
