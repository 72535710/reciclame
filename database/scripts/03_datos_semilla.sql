-- ============================================================================
-- 03_datos_semilla.sql
-- Datos iniciales de roles, materiales, tarifas y usuarios base.
-- La contraseña de las cuentas demo se configura localmente en backend/.env.
-- ============================================================================
USE ReciclameDB;
GO

IF NOT EXISTS (SELECT 1 FROM dbo.Roles)
BEGIN
    INSERT INTO dbo.Roles (nombre, descripcion) VALUES
    ('CIUDADANO', 'Ciudadano que registra ofertas de botellas plásticas'),
    ('RECOLECTOR', 'Recolector encargado de visitas y registro de pesaje real'),
    ('ADMINISTRADOR', 'Administrador de ofertas, visitas, tarifas y pagos');
END;
GO

IF NOT EXISTS (SELECT 1 FROM dbo.Materiales)
BEGIN
    INSERT INTO dbo.Materiales (codigo, nombre, descripcion, requisitos_aceptacion, peso_minimo_kg) VALUES
    ('PET-TRANSPARENTE', N'Botellas PET Transparente', N'Botellas de agua, gaseosa o bebidas sin colorante, limpias y sin líquido.', N'["Vacías y enjuagadas brevemente","Sin restos de aceite o químicos","Preferiblemente aplastadas para optimizar espacio"]', 3.00),
    ('PET-COLOR', N'Botellas PET de Color', N'Botellas plásticas verdes, azules o ámbar de bebidas y refrescos.', N'["Sin contenido líquido","Separadas de plásticos de un solo uso no PET","Sin etiquetas metálicas adheridas"]', 3.00),
    ('HDPE-ENVASES', N'Envases HDPE (Polietileno)', N'Botellas rígidas de yogurt, leche, detergente líquido o champú.', N'["Enjuagadas y escurridas","Con tapa retirada o separada","Sin residuos espesos en el interior"]', 3.00),
    ('PET-COMPACTADO', N'PET Transparente Compactado', N'Lotes de botellas PET cristalinas previamente aplastadas y embolsadas.', N'["Aplastadas en más del 80% del lote","Libres de tapas y humedad interna","Peso mínimo de lote de 10 kg"]', 10.00);
END;
GO

IF NOT EXISTS (SELECT 1 FROM dbo.Tarifas)
BEGIN
    INSERT INTO dbo.Tarifas (id_material, tarifa_por_kg, moneda, vigente_desde, activo) VALUES
    (1, 1.80, 'S/', '2026-11-01', 1),
    (2, 1.40, 'S/', '2026-11-01', 1),
    (3, 1.50, 'S/', '2026-11-01', 1),
    (4, 2.10, 'S/', '2026-11-01', 1);
END;
GO
