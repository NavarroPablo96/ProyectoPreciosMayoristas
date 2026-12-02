# 02 - DOCUMENTACIÓN TÉCNICA – COMPARADOR DE MAYORISTAS

**Última actualización: 01/12/2026**

## 1. Arquitectura

- Frontend: React Native + Expo + TypeScript.
- Backend: Node.js + Express + TypeScript.
- Base de datos: SQL Server.
- Procesamiento auxiliar: Python.

Comunicación mediante API REST.

## 2. Estructura del proyecto

Estructura conocida según el inventario de PowerShell:

text

```
ProyectoPreciosMayoristas/
│
├── frontend/
│   └── app-movil/
│       ├── app.json
│       ├── package.json
│       ├── tsconfig.json
│       ├── assets/
│       └── src/
│           └── app/
│               ├── index.tsx
│               ├── scanner.tsx
│               ├── product.tsx
│               ├── register-product.tsx
│               ├── edit-product.tsx
│               ├── register-branch.tsx
│               └── _layout.tsx
│
├── backend/
│   ├── src/
│   │   ├── server.ts
│   │   └── config/
│   │       └── database.ts
│   ├── uploads/
│   └── package.json
│
├── database/
│   └── scripts/
│       ├── 01_CrearBaseDatos.sql
│       └── 02_CrearTablas.sql
│
├── python/
│   ├── datos/
│   ├── notebooks/
│   └── scripts/
│
├── .gitignore
├── LICENSE
└── README.md
```

**Nota:** los nombres y la ubicación exacta de algunos archivos deben comprobarse antes de modificarlos. El inventario recibido tenía nombres truncados.

## 3. Base de datos

Base: `ComparadorMayoristas`.

### SUCURSAL

- `id_sucursal`: INT, PK, IDENTITY.
- `nombre`: NVARCHAR(200), UNIQUE, NOT NULL.
- `domicilio`: NVARCHAR(400), UNIQUE, NOT NULL.
- `telefono`: VARCHAR(30), NULL.
- `horario`: NVARCHAR(400), NULL.
- `latitud`: DECIMAL(9,6), NULL.
- `longitud`: DECIMAL(9,6), NULL.

### PRODUCTO

- `id_producto`: VARCHAR(20), PK.
- `descripcion`: NVARCHAR(250), NOT NULL.
- `url_imagen`: NVARCHAR(500), NULL.

El código de barras se almacena como texto para conservar ceros iniciales.

### VENDE

Relación entre sucursales y productos.

- `id_sucursal`: PK y FK.
- `id_producto`: PK y FK.

### PROMOCION

- `id_sucursal`.
- `id_producto`.
- `nro_promocion`.
- `cantidad`.
- `precio_total`.
- `precio_unitario`: columna calculada.
- `fecha_alta`: DATETIME2.

El precio unitario se calcula en SQL Server mediante precio total dividido por cantidad.

## 4. Backend

Archivos principales:

- `backend/src/server.ts`
- `backend/src/config/database.ts`

Endpoints documentados:

|Método|Endpoint|Función|
|---|---|---|
|GET|`/productos`|Listar productos|
|GET|`/productos/:codigo`|Buscar por código|
|POST|`/productos`|Crear producto|
|PUT|`/productos/:codigo`|Actualizar producto|
|GET|`/sucursales`|Listar sucursales|
|POST|`/sucursales`|Crear sucursal|

Promociones: endpoints pendientes.

### Fotografías

- Multer recibe las imágenes.
- Almacenamiento local en `backend/uploads`.
- SQL Server guarda la ruta.
- Express publica las imágenes mediante `/uploads`.
- Límite documentado: 5 MB.

## 5. Frontend

Pantallas conocidas:

- `index.tsx`: inicio y selección de sucursal.
- `scanner.tsx`: escaneo de códigos.
- `product.tsx`: ficha del producto.
- `register-product.tsx`: alta de productos.
- `edit-product.tsx`: edición.
- `register-branch.tsx`: alta de sucursales.

Las conexiones y rutas internas deben revisarse en el código antes de realizar modificaciones.

## 6. Python y datos externos

Carpetas existentes:

- `python/datos`
- `python/notebooks`
- `python/scripts`

Fuentes utilizadas:

- Precios Claros.
- Open Food Facts.

Archivos mencionados durante el desarrollo:

- `producto.csv`
- `en.openfoodfacts.org.products.csv`
- `catalogo_openfoodfacts.csv`
- `catalogo_enriquecido.csv` (previsto).

No se debe asumir que todos están actualmente disponibles.

## 7. Comandos de trabajo

Ejecutar desde la raíz del repositorio.

powershell

```
# Ver ubicación actual
Get-Location

# Ver archivos y carpetas
dir -Force

# Entrar al backend
cd backend

# Volver a la raíz
cd ..

# Entrar al frontend
cd frontend/app-movil

# Volver a la raíz
cd ../..

# Entrar a Python
cd python
```

### Ejecutar backend

powershell

```
cd backend
npx.cmd ts-node-dev --respawn --transpile-only src/server.ts
```

### Ejecutar frontend en celular

powershell

```
cd frontend/app-movil
npx.cmd expo start --clear --tunnel
```

### Ejecutar frontend en Chrome

powershell

```
cd frontend/app-movil
npx.cmd expo start --web
```

## 8. Precauciones

- No ejecutar scripts SQL que eliminen y recrean tablas sin revisar su contenido.
- No subir `.env`, credenciales ni archivos sensibles.
- No subir `node_modules` ni grandes archivos CSV.
- No modificar endpoints sin revisar sus dependencias.
- No guardar códigos de barras como números.
- No ingresar manualmente el precio unitario calculado.
- Conservar el almacenamiento de imágenes existente.

**Importante:** esta documentación contiene estructuras conocidas, no reemplaza la revisión del código fuente real.