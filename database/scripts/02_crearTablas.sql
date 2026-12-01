
-- =============================================
-- Proyecto: Comparador de Mayoristas
-- Script: 02_CrearTablas.sql
-- Descripcion: Creacion de tablas principales
-- =============================================

USE ComparadorMayoristas;
GO

-- =============================================
-- ELIMINAR TABLAS EXISTENTES
-- =============================================

DROP TABLE IF EXISTS PROMOCION;
DROP TABLE IF EXISTS VENDE;
DROP TABLE IF EXISTS PRODUCTO;
DROP TABLE IF EXISTS SUCURSAL;
GO

-- =============================================
-- TABLA: SUCURSAL
-- =============================================

CREATE TABLE SUCURSAL (
    id_sucursal INT IDENTITY(1,1) PRIMARY KEY,

    nombre NVARCHAR(200) NOT NULL,
    domicilio NVARCHAR(400) NOT NULL,
    telefono VARCHAR(30),
    horario NVARCHAR(400),

    latitud DECIMAL(9,6),
    longitud DECIMAL(9,6),

    -- Evitar nombres duplicados
    CONSTRAINT UQ_SUCURSAL_NOMBRE
        UNIQUE (nombre),

    -- Evitar domicilios duplicados
    CONSTRAINT UQ_SUCURSAL_DOMICILIO
        UNIQUE (domicilio),

    -- Validar coordenadas geograficas
    CONSTRAINT CK_SUCURSAL_LATITUD
        CHECK (latitud IS NULL OR latitud BETWEEN -90 AND 90),

    CONSTRAINT CK_SUCURSAL_LONGITUD
        CHECK (longitud IS NULL OR longitud BETWEEN -180 AND 180)
);
GO

-- =============================================
-- TABLA: PRODUCTO
-- =============================================

CREATE TABLE PRODUCTO (
    id_producto VARCHAR(20) PRIMARY KEY,
    descripcion NVARCHAR(250) NOT NULL,
    url_imagen NVARCHAR(500) NULL
);
GO

-- =============================================
-- TABLA: VENDE
-- Relacion N:M entre SUCURSAL y PRODUCTO
-- =============================================

CREATE TABLE VENDE (
    id_sucursal INT NOT NULL,
    id_producto VARCHAR(20) NOT NULL,

    CONSTRAINT PK_VENDE
        PRIMARY KEY (id_sucursal, id_producto),

    CONSTRAINT FK_VENDE_SUCURSAL
        FOREIGN KEY (id_sucursal)
        REFERENCES SUCURSAL(id_sucursal),

    CONSTRAINT FK_VENDE_PRODUCTO
        FOREIGN KEY (id_producto)
        REFERENCES PRODUCTO(id_producto)
);
GO

-- =============================================
-- TABLA: PROMOCION
-- Una relacion VENDE puede tener muchas promociones
-- =============================================

CREATE TABLE PROMOCION (
    id_sucursal INT NOT NULL,
    id_producto VARCHAR(20) NOT NULL,
    nro_promocion INT NOT NULL,

    cantidad DECIMAL(10,3) NOT NULL,
    precio_total DECIMAL(12,2) NOT NULL,

    precio_unitario AS
        (CONVERT(DECIMAL(12,2), precio_total / cantidad)) PERSISTED,

    fecha_alta DATETIME2 NOT NULL
        DEFAULT SYSDATETIME(),

    CONSTRAINT PK_PROMOCION
        PRIMARY KEY (id_sucursal, id_producto, nro_promocion),

    CONSTRAINT CK_PROMOCION_NUMERO
        CHECK (nro_promocion > 0),

    CONSTRAINT CK_PROMOCION_CANTIDAD
        CHECK (cantidad > 0),

    CONSTRAINT CK_PROMOCION_PRECIO
        CHECK (precio_total >= 0),

    CONSTRAINT FK_PROMOCION_VENDE
        FOREIGN KEY (id_sucursal, id_producto)
        REFERENCES VENDE(id_sucursal, id_producto)
);
GO

-- =============================================
-- FIN DEL SCRIPT
-- =============================================

PRINT 'Tablas creadas correctamente.';
GO
