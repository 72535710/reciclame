-- ============================================================================
-- 09_sp_consultar_historial_ventas.sql
-- ============================================================================
USE ReciclameDB;
GO

IF OBJECT_ID(N'dbo.sp_ConsultarHistorialVentas', N'P') IS NOT NULL
    DROP PROCEDURE dbo.sp_ConsultarHistorialVentas;
GO

CREATE PROCEDURE dbo.sp_ConsultarHistorialVentas
    @IdCiudadano INT = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT rec.id_recoleccion, rec.id_visita, rec.id_oferta, o.codigo_oferta,
           o.id_ciudadano, CONCAT(per.nombres, ' ', per.apellidos) AS nombre_ciudadano,
           o.id_material, m.nombre AS nombre_material,
           o.peso_estimado_kg, rec.peso_real_kg,
           rec.id_tarifa_aplicada, rec.tarifa_aplicada_por_kg,
           rec.importe_calculado, rec.moneda, rec.observaciones_recolector,
           rec.fecha_pesaje, pg.id_pago, pg.metodo_pago, pg.estado_pago, pg.fecha_pago
    FROM dbo.Recolecciones rec
    INNER JOIN dbo.Ofertas o ON o.id_oferta = rec.id_oferta
    INNER JOIN dbo.Personas per ON per.id_persona = o.id_ciudadano
    INNER JOIN dbo.Materiales m ON m.id_material = o.id_material
    LEFT JOIN dbo.Pagos pg ON pg.id_recoleccion = rec.id_recoleccion
    WHERE (@IdCiudadano IS NULL OR o.id_ciudadano = @IdCiudadano)
    ORDER BY rec.fecha_pesaje DESC;
END;
GO
