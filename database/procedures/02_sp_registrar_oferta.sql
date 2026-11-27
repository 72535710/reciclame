-- ============================================================================
-- 02_sp_registrar_oferta.sql
-- ============================================================================
USE ReciclameDB;
GO

IF OBJECT_ID(N'dbo.sp_RegistrarOferta', N'P') IS NOT NULL
    DROP PROCEDURE dbo.sp_RegistrarOferta;
GO

CREATE PROCEDURE dbo.sp_RegistrarOferta
    @IdCiudadano INT,
    @IdMaterial INT,
    @PesoEstimadoKg DECIMAL(10,2),
    @DireccionTexto NVARCHAR(250),
    @ReferenciaDireccion NVARCHAR(250),
    @Distrito NVARCHAR(100),
    @Latitud DECIMAL(9,6),
    @Longitud DECIMAL(9,6),
    @FechaPreferida DATE,
    @HorarioPreferido VARCHAR(40)
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        BEGIN TRAN;

        IF @PesoEstimadoKg <= 0
            THROW 50010, 'El peso estimado debe ser mayor a cero.', 1;

        IF NOT EXISTS (SELECT 1 FROM dbo.Personas WHERE id_persona = @IdCiudadano AND activo = 1)
            THROW 50011, 'Ciudadano no válido o inactivo.', 1;

        IF NOT EXISTS (SELECT 1 FROM dbo.Materiales WHERE id_material = @IdMaterial AND activo = 1)
            THROW 50012, 'Material no válido o inactivo.', 1;

        INSERT INTO dbo.Direcciones (id_persona, direccion_texto, referencia, distrito, latitud, longitud)
        VALUES (@IdCiudadano, @DireccionTexto, @ReferenciaDireccion, @Distrito, @Latitud, @Longitud);

        DECLARE @IdDireccion INT = SCOPE_IDENTITY();
        DECLARE @NextNum INT = ISNULL((SELECT MAX(id_oferta) FROM dbo.Ofertas), 100) + 1;
        DECLARE @CodigoOferta VARCHAR(30) = CONCAT('OF-', YEAR(SYSUTCDATETIME()), '-', RIGHT('0000' + CAST(@NextNum AS VARCHAR(10)), 4));

        INSERT INTO dbo.Ofertas (
            codigo_oferta, id_ciudadano, id_material, id_direccion,
            peso_estimado_kg, fecha_preferida, horario_preferido, estado
        )
        VALUES (
            @CodigoOferta, @IdCiudadano, @IdMaterial, @IdDireccion,
            @PesoEstimadoKg, @FechaPreferida, @HorarioPreferido, 'REGISTRADA'
        );

        DECLARE @IdOferta INT = SCOPE_IDENTITY();
        COMMIT TRAN;

        SELECT o.id_oferta, o.codigo_oferta, o.id_ciudadano,
               CONCAT(p.nombres, ' ', p.apellidos) AS nombre_ciudadano,
               p.telefono AS telefono_ciudadano,
               o.id_material, m.nombre AS nombre_material,
               o.peso_estimado_kg, o.id_direccion,
               d.direccion_texto, d.referencia AS referencia_direccion,
               d.distrito, d.latitud, d.longitud,
               o.fecha_preferida, o.horario_preferido,
               o.estado, o.observacion_revision, o.fecha_registro
        FROM dbo.Ofertas o
        INNER JOIN dbo.Personas p ON p.id_persona = o.id_ciudadano
        INNER JOIN dbo.Materiales m ON m.id_material = o.id_material
        INNER JOIN dbo.Direcciones d ON d.id_direccion = o.id_direccion
        WHERE o.id_oferta = @IdOferta;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRAN;
        THROW;
    END CATCH
END;
GO
