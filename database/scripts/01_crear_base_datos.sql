-- ============================================================================
-- 01_crear_base_datos.sql
-- Crea la base de datos ReciclameDB si no existe (sin eliminar otras bases).
-- ============================================================================
IF DB_ID(N'ReciclameDB') IS NULL
BEGIN
    CREATE DATABASE ReciclameDB;
END;
GO
