-- ============================================================================
-- 03_sp_consultar_ofertas.sql
-- ============================================================================
USE ReciclameDB;
GO

IF OBJECT_ID(N'dbo.sp_ConsultarOfertas', N'P') IS NOT NULL
    DROP PROCEDURE dbo.sp_ConsultarOfertas;
GO

CREATE PROCEDURE dbo.sp_ConsultarOfertas
    @IdCiudadano INT = NULL,
    @Estado VARCHAR(25) = NULL
AS
BEGIN
    SET NOCOUNT ON;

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
    WHERE (@IdCiudadano IS NULL OR o.id_ciudadano = @IdCiudadano)
      AND (@Estado IS NULL OR o.estado = @Estado)
    ORDER BY o.fecha_registro DESC;
END;
GO
