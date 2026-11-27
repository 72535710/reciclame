-- ============================================================================
-- 02_crear_tablas.sql
-- Modelo relacional normalizado hasta Tercera Forma Normal (3FN) para Reciclame.
-- ============================================================================
USE ReciclameDB;
GO

IF OBJECT_ID(N'dbo.Pagos', N'U') IS NOT NULL DROP TABLE dbo.Pagos;
IF OBJECT_ID(N'dbo.Recolecciones', N'U') IS NOT NULL DROP TABLE dbo.Recolecciones;
IF OBJECT_ID(N'dbo.Visitas', N'U') IS NOT NULL DROP TABLE dbo.Visitas;
IF OBJECT_ID(N'dbo.Ofertas', N'U') IS NOT NULL DROP TABLE dbo.Ofertas;
IF OBJECT_ID(N'dbo.Tarifas', N'U') IS NOT NULL DROP TABLE dbo.Tarifas;
IF OBJECT_ID(N'dbo.Materiales', N'U') IS NOT NULL DROP TABLE dbo.Materiales;
IF OBJECT_ID(N'dbo.Direcciones', N'U') IS NOT NULL DROP TABLE dbo.Direcciones;
IF OBJECT_ID(N'dbo.Recolectores', N'U') IS NOT NULL DROP TABLE dbo.Recolectores;
IF OBJECT_ID(N'dbo.Personas', N'U') IS NOT NULL DROP TABLE dbo.Personas;
IF OBJECT_ID(N'dbo.Roles', N'U') IS NOT NULL DROP TABLE dbo.Roles;
GO

CREATE TABLE dbo.Roles (
    id_rol INT IDENTITY(1,1) PRIMARY KEY,
    nombre VARCHAR(30) NOT NULL UNIQUE,
    descripcion VARCHAR(200) NOT NULL,
    activo BIT NOT NULL DEFAULT 1
);

CREATE TABLE dbo.Personas (
    id_persona INT IDENTITY(1,1) PRIMARY KEY,
    id_rol INT NOT NULL,
    nombres NVARCHAR(100) NOT NULL,
    apellidos NVARCHAR(100) NOT NULL,
    documento_identidad VARCHAR(20) NOT NULL UNIQUE,
    telefono VARCHAR(20) NOT NULL,
    correo NVARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    activo BIT NOT NULL DEFAULT 1,
    fecha_registro DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_Personas_Roles FOREIGN KEY (id_rol) REFERENCES dbo.Roles(id_rol)
);

CREATE TABLE dbo.Recolectores (
    id_recolector INT IDENTITY(1,1) PRIMARY KEY,
    id_persona INT NOT NULL UNIQUE,
    zona_asignada NVARCHAR(120) NOT NULL,
    vehiculo NVARCHAR(120) NOT NULL,
    disponible BIT NOT NULL DEFAULT 1,
    CONSTRAINT FK_Recolectores_Personas FOREIGN KEY (id_persona) REFERENCES dbo.Personas(id_persona)
);

CREATE TABLE dbo.Direcciones (
    id_direccion INT IDENTITY(1,1) PRIMARY KEY,
    id_persona INT NOT NULL,
    direccion_texto NVARCHAR(250) NOT NULL,
    referencia NVARCHAR(250) NOT NULL,
    distrito NVARCHAR(100) NOT NULL,
    latitud DECIMAL(9,6) NOT NULL,
    longitud DECIMAL(9,6) NOT NULL,
    activo BIT NOT NULL DEFAULT 1,
    CONSTRAINT FK_Direcciones_Personas FOREIGN KEY (id_persona) REFERENCES dbo.Personas(id_persona)
);

CREATE TABLE dbo.Materiales (
    id_material INT IDENTITY(1,1) PRIMARY KEY,
    codigo VARCHAR(40) NOT NULL UNIQUE,
    nombre NVARCHAR(120) NOT NULL,
    descripcion NVARCHAR(350) NOT NULL,
    requisitos_aceptacion NVARCHAR(MAX) NOT NULL,
    peso_minimo_kg DECIMAL(8,2) NOT NULL CHECK (peso_minimo_kg > 0),
    activo BIT NOT NULL DEFAULT 1
);

CREATE TABLE dbo.Tarifas (
    id_tarifa INT IDENTITY(1,1) PRIMARY KEY,
    id_material INT NOT NULL,
    tarifa_por_kg DECIMAL(10,2) NOT NULL CHECK (tarifa_por_kg > 0),
    moneda VARCHAR(10) NOT NULL DEFAULT 'S/',
    vigente_desde DATE NOT NULL,
    activo BIT NOT NULL DEFAULT 1,
    CONSTRAINT FK_Tarifas_Materiales FOREIGN KEY (id_material) REFERENCES dbo.Materiales(id_material)
);

CREATE TABLE dbo.Ofertas (
    id_oferta INT IDENTITY(1,1) PRIMARY KEY,
    codigo_oferta VARCHAR(30) NOT NULL UNIQUE,
    id_ciudadano INT NOT NULL,
    id_material INT NOT NULL,
    id_direccion INT NOT NULL,
    peso_estimado_kg DECIMAL(10,2) NOT NULL CHECK (peso_estimado_kg > 0),
    fecha_preferida DATE NOT NULL,
    horario_preferido VARCHAR(40) NOT NULL,
    estado VARCHAR(25) NOT NULL DEFAULT 'REGISTRADA'
        CHECK (estado IN ('REGISTRADA','EN_REVISION','ACEPTADA','RECHAZADA','PROGRAMADA','VISITADA','PAGADA','FINALIZADA')),
    observacion_revision NVARCHAR(300) NULL,
    fecha_registro DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_Ofertas_Ciudadano FOREIGN KEY (id_ciudadano) REFERENCES dbo.Personas(id_persona),
    CONSTRAINT FK_Ofertas_Material FOREIGN KEY (id_material) REFERENCES dbo.Materiales(id_material),
    CONSTRAINT FK_Ofertas_Direccion FOREIGN KEY (id_direccion) REFERENCES dbo.Direcciones(id_direccion)
);

CREATE TABLE dbo.Visitas (
    id_visita INT IDENTITY(1,1) PRIMARY KEY,
    id_oferta INT NOT NULL UNIQUE,
    id_recolector INT NOT NULL,
    fecha_programada DATE NOT NULL,
    franja_horaria VARCHAR(40) NOT NULL,
    estado_visita VARCHAR(25) NOT NULL DEFAULT 'PROGRAMADA'
        CHECK (estado_visita IN ('PROGRAMADA','EN_CAMINO','COMPLETADA','CANCELADA')),
    observaciones_visita NVARCHAR(350) NULL,
    fecha_asignacion DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_Visitas_Ofertas FOREIGN KEY (id_oferta) REFERENCES dbo.Ofertas(id_oferta),
    CONSTRAINT FK_Visitas_Recolectores FOREIGN KEY (id_recolector) REFERENCES dbo.Recolectores(id_recolector)
);

-- Conserva id_tarifa_aplicada y tarifa_aplicada_por_kg para garantizar historial inmutable.
CREATE TABLE dbo.Recolecciones (
    id_recoleccion INT IDENTITY(1,1) PRIMARY KEY,
    id_visita INT NOT NULL UNIQUE,
    id_oferta INT NOT NULL UNIQUE,
    peso_real_kg DECIMAL(10,2) NOT NULL CHECK (peso_real_kg > 0),
    id_tarifa_aplicada INT NOT NULL,
    tarifa_aplicada_por_kg DECIMAL(10,2) NOT NULL CHECK (tarifa_aplicada_por_kg > 0),
    importe_calculado DECIMAL(12,2) NOT NULL CHECK (importe_calculado >= 0),
    moneda VARCHAR(10) NOT NULL DEFAULT 'S/',
    observaciones_recolector NVARCHAR(350) NOT NULL,
    fecha_pesaje DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_Recolecciones_Visitas FOREIGN KEY (id_visita) REFERENCES dbo.Visitas(id_visita),
    CONSTRAINT FK_Recolecciones_Ofertas FOREIGN KEY (id_oferta) REFERENCES dbo.Ofertas(id_oferta),
    CONSTRAINT FK_Recolecciones_Tarifas FOREIGN KEY (id_tarifa_aplicada) REFERENCES dbo.Tarifas(id_tarifa)
);

CREATE TABLE dbo.Pagos (
    id_pago INT IDENTITY(1,1) PRIMARY KEY,
    id_recoleccion INT NOT NULL UNIQUE,
    monto_pagado DECIMAL(12,2) NOT NULL CHECK (monto_pagado >= 0),
    moneda VARCHAR(10) NOT NULL DEFAULT 'S/',
    metodo_pago VARCHAR(25) NOT NULL CHECK (metodo_pago IN ('EFECTIVO','TRANSFERENCIA','YAPE_PLIN')),
    referencia_pago VARCHAR(80) NOT NULL,
    estado_pago VARCHAR(20) NOT NULL DEFAULT 'PAGADO' CHECK (estado_pago IN ('PENDIENTE','PAGADO')),
    fecha_pago DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_Pagos_Recolecciones FOREIGN KEY (id_recoleccion) REFERENCES dbo.Recolecciones(id_recoleccion)
);

CREATE INDEX IX_Ofertas_Ciudadano_Estado ON dbo.Ofertas(id_ciudadano, estado);
CREATE INDEX IX_Visitas_Recolector_Estado ON dbo.Visitas(id_recolector, estado_visita);
CREATE INDEX IX_Tarifas_Material_Activo ON dbo.Tarifas(id_material, activo);
GO
