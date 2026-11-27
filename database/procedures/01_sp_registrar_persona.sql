-- ============================================================================
-- 01_sp_registrar_persona.sql
-- ============================================================================
USE ReciclameDB;
GO

IF OBJECT_ID(N'dbo.sp_RegistrarPersona', N'P') IS NOT NULL
    DROP PROCEDURE dbo.sp_RegistrarPersona;
GO

CREATE PROCEDURE dbo.sp_RegistrarPersona
    @RolNombre VARCHAR(30),
    @Nombres NVARCHAR(100),
    @Apellidos NVARCHAR(100),
    @DocumentoIdentidad VARCHAR(20),
    @Telefono VARCHAR(20),
    @Correo NVARCHAR(150),
    @PasswordHash VARCHAR(255),
    @ZonaAsignada NVARCHAR(120) = NULL,
    @Vehiculo NVARCHAR(120) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        BEGIN TRAN;

        DECLARE @IdRol INT;
        SELECT @IdRol = id_rol FROM dbo.Roles WHERE nombre = @RolNombre AND activo = 1;
        IF @IdRol IS NULL
            THROW 50001, 'El rol especificado no existe o está inactivo.', 1;

        IF EXISTS (SELECT 1 FROM dbo.Personas WHERE correo = @Correo OR documento_identidad = @DocumentoIdentidad)
            THROW 50002, 'Ya existe una persona registrada con el mismo correo o documento.', 1;

        INSERT INTO dbo.Personas (id_rol, nombres, apellidos, documento_identidad, telefono, correo, password_hash)
        VALUES (@IdRol, @Nombres, @Apellidos, @DocumentoIdentidad, @Telefono, @Correo, @PasswordHash);

        DECLARE @IdPersona INT = SCOPE_IDENTITY();

        IF @RolNombre = 'RECOLECTOR'
        BEGIN
            INSERT INTO dbo.Recolectores (id_persona, zona_asignada, vehiculo, disponible)
            VALUES (
                @IdPersona,
                ISNULL(@ZonaAsignada, N'Zona General'),
                ISNULL(@Vehiculo, N'Unidad asignada'),
                1
            );
        END;

        COMMIT TRAN;

        SELECT p.id_persona, r.nombre AS rol, p.nombres, p.apellidos, p.documento_identidad,
               p.telefono, p.correo, p.activo, p.fecha_registro
        FROM dbo.Personas p
        INNER JOIN dbo.Roles r ON r.id_rol = p.id_rol
        WHERE p.id_persona = @IdPersona;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRAN;
        THROW;
    END CATCH
END;
GO
