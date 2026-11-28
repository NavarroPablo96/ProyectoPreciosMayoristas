
-- =============================================
-- Proyecto: Comparador de Mayoristas
-- Script: 01_CrearBaseDatos.sql
-- Descripción: Creación de la base de datos
-- =============================================

USE master;
GO

IF NOT EXISTS (
    SELECT name
    FROM sys.databases
    WHERE name = 'ComparadorMayoristas'
)
BEGIN
    CREATE DATABASE ComparadorMayoristas;
    PRINT 'Base de datos creada correctamente.';
    USE ComparadorMayoristas;
END
ELSE
BEGIN
    PRINT 'La base de datos ya existe.';
    USE ComparadorMayoristas;
END
GO
