
-- =============================================
-- Proyecto: Comparador de Mayoristas
-- Script: 01_CrearBaseDatos.sql
-- Descripción: Creación de la base de datos
-- =============================================

USE master;
GO

IF DB_ID('ComparadorMayoristas') IS NULL
BEGIN
    CREATE DATABASE ComparadorMayoristas;
    PRINT 'Base de datos creada correctamente.';
END
ELSE
BEGIN
    PRINT 'La base de datos ya existe.';
END
GO

-- Cambiar al contexto de la base de datos
USE ComparadorMayoristas;
GO

PRINT 'Base de datos seleccionada correctamente.';
GO
