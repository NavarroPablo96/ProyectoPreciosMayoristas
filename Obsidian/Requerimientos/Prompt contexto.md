# CONTEXTO DEL PROYECTO – APP COMPARADORA DE MAYORISTAS

**Versión actualizada: Noviembre 2026**

Estoy desarrollando una aplicación móvil para comparar precios y promociones de diferentes mayoristas.

El objetivo es que los usuarios puedan consultar productos, comparar precios entre distintas sucursales y encontrar dónde les conviene comprar.

---

# 1. OBJETIVO DEL PROYECTO

Los usuarios podrán:

- Seleccionar una sucursal de un mayorista.
- Escanear el código de barras de un producto.
- Consultar si el producto ya existe en la base de datos.
- Buscar productos manualmente por nombre o código de barras.
- Dar de alta productos nuevos, incluyendo descripción y fotografía.
- Consultar productos existentes y visualizar sus fotografías.
- Editar productos existentes sin duplicarlos.
- Registrar nuevas sucursales de mayoristas.
- Cargar promociones indicando cantidad de unidades y precio total.
- Consultar el precio unitario calculado automáticamente.
- Comparar precios entre diferentes sucursales.
- Ver un TOP/RANKING de precios ordenado de menor a mayor.
- Identificar el mayorista más económico.
- Consultar la antigüedad de los precios publicados.

Ejemplo:

6 unidades por $6.000 = $1.000 por unidad.

El objetivo principal es construir una aplicación sencilla, intuitiva y útil para comparar precios reales de productos en distintos mayoristas.

# 2. ALCANCE DE LA PRIMERA VERSIÓN (MVP)

- Cantidad ilimitada de usuarios.
- Se confiará en la buena fe de los usuarios.
- No habrá moderación ni aprobación de promociones.
- Se controlará principalmente la antigüedad de los precios.
- Se priorizará una aplicación funcional y sencilla.
- Se buscará que cualquier usuario pueda consultar y aportar precios.
- Las promociones estarán asociadas a productos y sucursales.

# 3. TECNOLOGÍAS ELEGIDAS

### Frontend

- React Native + Expo.
- TypeScript.
- Expo Router.
- Expo Camera (`expo-camera`).
- Expo Image Picker (`expo-image-picker`).
- Expo File System.

### Backend

- Node.js.
- Express.
- TypeScript.
- Multer para subir fotografías.
- API REST.
- CORS para permitir las solicitudes desde el frontend web.

### Base de datos

- SQL Server 2025 Standard Developer.
- SQL Server Management Studio 22 (SSMS).

### Almacenamiento de fotografías

- Almacenamiento local en `backend/uploads`.
- SQL Server guarda la ruta relativa de las fotografías.
- Express publica las imágenes mediante rutas estáticas.

### Control de versiones

- GitHub Desktop.
- Repositorio alojado en GitHub.

# 4. CÓMO QUIERO TRABAJAR

Quiero que me guíes paso a paso durante todo el desarrollo.

**INSTRUCCIONES IMPORTANTES:**

- Respondé siempre de manera breve y concreta.
- No me des explicaciones demasiado extensas.
- No avances muchos pasos juntos.
- Indicame qué tengo que instalar, ejecutar o configurar y esperá mi respuesta.
- Si necesito profundizar en algo, te lo voy a preguntar.
- Priorizá soluciones sencillas y prácticas.
- No repitas instalaciones ni configuraciones que ya están realizadas.
- Antes de avanzar, tené en cuenta el estado actual del proyecto.
- Quiero entender lo que estoy programando, no solamente copiar y pegar código.
- Cuando haya que modificar un archivo, indicame exactamente cuál y qué código reemplazar.
- Cuando corresponda, pasame el archivo completo para reemplazar, evitando instrucciones ambiguas.
- Tené en cuenta que trabajo en Windows y utilizo PowerShell.
- Para ejecutar comandos de npm utilizo frecuentemente el prefijo `npx.cmd` o `npm.cmd`.
- No modifiques funcionalidades que ya funcionan sin necesidad.
- Antes de reemplazar archivos existentes, tené en cuenta las conexiones con el backend.
- No inventes endpoints, campos ni funcionalidades que todavía no existen.
- Diferenciá siempre entre funcionalidades implementadas, prototipos visuales y funcionalidades pendientes.
- Después de cada modificación importante, indicame cómo probarla y esperá mi confirmación.

**IMPORTANTE:** Quiero avanzar de forma ordenada. No quiero recibir diez instrucciones juntas. Prefiero terminar un paso, comprobar que funciona y recién después continuar.

# 5. ESTRUCTURA ACTUAL DEL REPOSITORIO

text

```
ProyectoPreciosMayoristas/
│
├── frontend/
│   └── app-movil/
│       ├── assets/
│       ├── scripts/
│       │   └── reset-project.js
│       ├── src/
│       │   └── app/
│       │       ├── index.tsx
│       │       ├── scanner.tsx
│       │       ├── product.tsx
│       │       ├── register-product.tsx
│       │       ├── edit-product.tsx
│       │       ├── explore.tsx
│       │       └── _layout.tsx
│       ├── app.json
│       ├── expo-env.d.ts
│       ├── package.json
│       ├── package-lock.json
│       └── tsconfig.json
│
├── backend/
│   ├── src/
│   │   ├── server.ts
│   │   └── config/
│   │       └── database.ts
│   ├── uploads/
│   ├── package.json
│   ├── package-lock.json
│   └── tsconfig.json
│
├── database/
│   └── scripts/
│       ├── 01_CrearBaseDatos.sql
│       └── 02_CrearTablas.sql
│
├── .gitignore
├── LICENSE
└── README.md
```

La estructura puede ampliarse a medida que crezca el proyecto.

**IMPORTANTE:** Todavía no se confirmó la incorporación física de los siguientes archivos:

- `register-branch.tsx`
- `register-promotion.tsx`
- `search-product.tsx`

Los códigos de estas interfaces están preparados y guardados en un Bloc de notas, pero no se debe asumir que ya existen en el repositorio.

### Organización

- `frontend/app-movil`: aplicación móvil.
- `frontend/app-movil/src/app`: pantallas y navegación.
- `backend`: servidor Node.js y API REST.
- `backend/src/config/database.ts`: conexión y consultas SQL Server.
- `backend/uploads`: fotografías.
- `database/scripts`: scripts SQL.

### Ejecución del frontend

Desde PowerShell:

powershell

```
cd frontend/app-movil
npx.cmd expo start --clear --tunnel
```

Para ejecutar en Chrome:

powershell

```
npx.cmd expo start --web
```

Ambas modalidades ya fueron probadas.

La aplicación también funciona en el celular mediante Expo Go.

Las dependencias (`node_modules`) y archivos temporales de Expo no deben subirse a GitHub.

# 6. HERRAMIENTAS INSTALADAS

### Frontend y desarrollo

- [x] Visual Studio Code.
- [x] Node.js v26.13.1.
- [x] npm v11.20.0.
- [x] GitHub Desktop.
- [x] Repositorio creado y clonado.
- [x] React Native + Expo.
- [x] Expo Go instalado en el celular.
- [x] Expo Camera.
- [x] Expo Image Picker.
- [x] Expo File System.
- [x] Expo Router.
- [x] Expo configurado para utilizar Tunnel.

### Backend

- [x] Express.
- [x] TypeScript 5.9.3.
- [x] ts-node-dev.
- [x] mssql.
- [x] multer.
- [x] @types/multer.
- [x] cors.

### Base de datos

- [x] SQL Server 2025 Standard Developer.
- [x] SQL Server Management Studio 22.
- [x] Motor Database Engine Services instalado.
- [x] Instancia predeterminada `MSSQLSERVER`.
- [x] Autenticación mixta habilitada.
- [x] Usuario de Windows agregado como administrador.
- [x] Servicio configurado para iniciarse automáticamente.
- [x] Conexión comprobada desde SSMS.

# 7. DATOS DE CONEXIÓN

- Servidor local: `localhost`.
- Instancia: `MSSQLSERVER`.
- Usuario SQL: `sa`.
- Base de datos: `ComparadorMayoristas`.

La contraseña de SQL Server está configurada localmente y no debe incluirse en el repositorio ni compartirse en código público.

# 8. CONFIGURACIÓN DE RED

La IP local de la computadora es:

`192.168.1.61`

URL base utilizada en el frontend:

typescript

```
const API_URL = Platform.OS === 'web'
  ? 'http://localhost:3000'
  : 'http://192.168.1.61:3000';
```

IMPORTANTE:

- El celular y la computadora deben estar conectados a la misma red Wi-Fi cuando se utiliza la IP local.
- El backend debe estar iniciado.
- El firewall debe permitir las conexiones al puerto 3000.
- No utilizar `localhost` desde el celular porque localhost apuntaría al propio dispositivo.
- En Chrome se utiliza `localhost` porque el navegador se ejecuta en la misma computadora.

### Configuración CORS

Se solucionó un problema de CORS que impedía consultar las sucursales desde Chrome.

Actualmente `server.ts` contiene:

typescript

```
app.use(cors({
    origin: [
        "http://localhost:8081",
        "http://127.0.0.1:8081"
    ]
}));
```

Esta configuración permitió resolver el bloqueo de solicitudes desde el frontend web.

No modificarla sin necesidad.

# 9. ESTADO ACTUAL DE LA BASE DE DATOS

**LA BASE DE DATOS Y SUS TABLAS YA ESTÁN CREADAS.**

Nombre:

`ComparadorMayoristas`

Los scripts se encuentran en:

`database/scripts/`

### Tabla SUCURSAL

- `id_sucursal`: INT IDENTITY, clave primaria.
- `nombre`: NVARCHAR(100).
- `domicilio`: NVARCHAR(200).
- `telefono`: VARCHAR(30).
- `horario`: NVARCHAR(200).
- `latitud`: DECIMAL(9,6).
- `longitud`: DECIMAL(9,6).

### Tabla PRODUCTO

- `id_producto`: VARCHAR(20), clave primaria.
- `descripcion`: NVARCHAR(250).
- `url_imagen`: campo para almacenar la ruta de la fotografía.

Se utiliza VARCHAR para preservar los ceros iniciales de los códigos de barras.

### Tabla VENDE

Tabla intermedia entre SUCURSAL y PRODUCTO.

- `id_sucursal`: INT.
- `id_producto`: VARCHAR(20).

Clave primaria compuesta:

`(id_sucursal, id_producto)`

### Tabla PROMOCION

Clave primaria compuesta:

`(id_sucursal, id_producto, nro_promocion)`

Campos:

- `id_sucursal`: INT.
- `id_producto`: VARCHAR(20).
- `nro_promocion`: INT.
- `cantidad`: DECIMAL(10,3).
- `precio_total`: DECIMAL(12,2).
- `precio_unitario`: columna calculada automáticamente.
- `fecha_alta`: DATETIME2, con valor predeterminado SYSDATETIME().

El precio unitario se calcula dividiendo el precio total por la cantidad.

Ejemplo:

6 unidades por $6.000 = $1.000 por unidad.

Se definieron restricciones CHECK y claves foráneas.

**ADVERTENCIA:** El script `02_CrearTablas.sql` elimina las tablas existentes antes de volver a crearlas, respetando el orden:

1. PROMOCION.
2. VENDE.
3. PRODUCTO.
4. SUCURSAL.

Ejecutarlo nuevamente elimina los datos existentes.

No volver a ejecutarlo sin necesidad.

# 10. ESTADO ACTUAL DEL BACKEND

**EL BACKEND ESTÁ CONECTADO A SQL SERVER Y FUNCIONA.**

### Archivo de conexión

Ubicación:

`backend/src/config/database.ts`

Contiene:

- Configuración del controlador `mssql`.
- Función `conectarDB()`.
- Función `obtenerProductos()`.
- Función `crearProducto()`.
- Función `obtenerProductoPorCodigo()`.
- Funciones de actualización de productos.
- Función `obtenerSucursales()`.
- Función `crearSucursal()`.

La conexión fue probada correctamente.

### Archivo principal

Ubicación:

`backend/src/server.ts`

Actualmente utiliza:

- Express.
- Express JSON.
- Multer.
- Path.
- CORS.
- Sistema de archivos local.
- Rutas REST para productos y sucursales.
- Middleware para servir fotografías.

### Endpoints de productos desarrollados

**GET** **`/productos`**

Obtiene todos los productos.

**GET** **`/productos/:codigo`**

Busca un producto por su código de barras.

Si no existe, devuelve HTTP 404.

**POST** **`/productos`**

Permite crear un producto nuevo con:

- Código de barras.
- Descripción.

**PUT** **`/productos/:codigo`**

Permite modificar un producto existente.

Recibe:

- Descripción.
- Fotografía opcional mediante Multer.

IMPORTANTE:

- POST crea productos nuevos.
- PUT modifica productos existentes.
- No utilizar POST para editar un producto porque puede provocar errores de clave primaria duplicada.

### Endpoints de sucursales desarrollados

**GET** **`/sucursales`**

Obtiene todas las sucursales registradas en SQL Server.

**POST** **`/sucursales`**

Permite crear una sucursal nueva.

Recibe:

- `nombre` (obligatorio).
- `domicilio` (obligatorio).
- `telefono` (opcional).
- `horario` (opcional).
- `latitud` (opcional).
- `longitud` (opcional).

La creación de sucursales ya fue probada correctamente mediante una solicitud HTTP desde PowerShell.

También se comprobó que la sucursal creada aparece al consultar `/sucursales`.

### Almacenamiento de fotografías

Las imágenes se guardan físicamente en:

`backend/uploads/`

Multer genera nombres de archivo automáticamente.

En SQL Server se almacena solamente la ruta relativa.

Ejemplo:

`/uploads/1764358000-123456789.jpg`

Express publica las imágenes mediante:

typescript

```
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));
```

Las fotografías se pueden consultar desde:

`http://192.168.1.61:3000/uploads/NOMBRE-DE-IMAGEN.jpg`

### Ejecución del backend

Desde PowerShell:

powershell

```
cd backend
npx.cmd ts-node-dev --respawn --transpile-only src/server.ts
```

Resultado comprobado:

text

```
Servidor iniciado en http://localhost:3000
Conexión a SQL Server exitosa
```

**IMPORTANTE:** Los endpoints de productos y sucursales están implementados. Los endpoints de promociones todavía están pendientes.

# 11. FUNCIONALIDADES YA DESARROLLADAS EN EL FRONTEND

### Pantalla de inicio

Archivo:

`src/app/index.tsx`

- [x] Pantalla de inicio.
- [x] Navegación hacia el escáner.
- [x] Consulta de sucursales desde el backend.
- [x] Estado de carga de sucursales.
- [x] Manejo de errores.
- [x] Botón para reintentar la consulta.
- [x] Modal para seleccionar sucursal.
- [x] Visualización de nombre y domicilio de las sucursales reales.
- [ ] Botón para agregar una nueva sucursal.
- [ ] Navegación hacia `register-branch.tsx`.
- [ ] Persistencia de la sucursal seleccionada.

**Estado actual:** El selector de sucursales está conectado al backend y funciona. La creación de sucursales todavía no está incorporada a la interfaz.

### Escáner

Archivo:

`src/app/scanner.tsx`

- [x] Permisos de cámara.
- [x] Cámara funcionando en el celular.
- [x] Lectura de EAN-13, EAN-8, UPC-A y UPC-E.
- [x] Mostrar el código detectado.
- [x] Consultar el backend automáticamente.
- [x] Mostrar si el producto existe.
- [x] Si no existe, mostrar opción para registrarlo.
- [x] Si existe, navegar hacia la ficha del producto.
- [x] Botón para escanear otro producto.
- [x] Botón para volver al inicio.

### Registro de productos

Archivo:

`src/app/register-product.tsx`

- [x] Pantalla de alta de productos.
- [x] Recepción del código de barras mediante parámetros de navegación.
- [x] Carga de descripción.
- [x] Selección de fotografía.
- [x] Envío de datos al backend.

### Ficha de producto

Archivo:

`src/app/product.tsx`

La versión actualmente integrada ya tiene:

- [x] Consultar el producto por código.
- [x] Mostrar descripción.
- [x] Mostrar código de barras.
- [x] Mostrar fotografía cuando existe.
- [x] Mostrar un espacio alternativo cuando no hay fotografía.
- [x] Botón Editar producto.
- [x] Navegación hacia la pantalla de edición.

### Edición de productos

Archivo:

`src/app/edit-product.tsx`

- [x] Consultar producto existente.
- [x] Mostrar información actual.
- [x] Modificar descripción.
- [x] Seleccionar una fotografía desde el celular.
- [x] Reemplazar la fotografía.
- [x] Guardar cambios mediante PUT.
- [x] Actualizar la fotografía en el backend.
- [x] Mostrar confirmación al guardar.

### Subida de fotografías

Se implementó la carga mediante:

- Expo Image Picker.
- Expo File System.
- `FileSystem.uploadAsync`.
- Multipart/form-data.
- Multer en Express.

Se solucionó un problema de compatibilidad entre `FormData` y Expo SDK 58.

La carga de fotografías ya funciona correctamente.

# 12. DISEÑO VISUAL DEL FRONTEND

Se definió una identidad visual para toda la aplicación.

**Estilo general:**

- Comercial y dinámico.
- Interfaz sencilla y moderna.
- Navegación intuitiva.
- Tarjetas blancas con bordes redondeados.
- Precios grandes y fáciles de leer.
- Acciones principales destacadas.
- Diseño pensado principalmente para celulares.

### Paleta de colores

- Naranja principal: `#E87522`.
- Fondo general: `#FFF8F2`.
- Texto principal: `#29221D`.
- Texto secundario: `#76685E`.
- Fondo de elementos secundarios: `#FFF0E5`.
- Verde para identificar el precio más económico: `#258653`.
- Fondo verde: `#E1F3E8`.

El naranja se utiliza en botones principales, acciones y elementos destacados.

El verde se reserva para identificar el precio unitario más económico.

Se debe mantener coherencia visual entre todas las pantallas.

# 13. NUEVAS INTERFACES DISEÑADAS

Se prepararon cuatro códigos de interfaz que todavía deben incorporarse o terminar de integrarse al proyecto.

Los códigos están guardados en un Bloc de notas.

**IMPORTANTE:** Los siguientes apartados describen decisiones de diseño y prototipos. No significa que estén conectados al backend ni que ya estén implementados.

### 13.1. Pantalla de inicio – `index.tsx`

Se preparó un nuevo diseño que incluye:

- Encabezado de bienvenida.
- Mensaje: "Encontrá los mejores precios".
- Identificación visual de la sucursal seleccionada.
- Selector de sucursales mediante un modal.
- Posibilidad de cambiar la sucursal.
- Acceso para agregar una nueva sucursal.
- Botón para escanear código de barras.
- Botón para buscar productos manualmente.
- Tarjeta informativa sobre la comparación de precios.

La selección de sucursal debe quedar disponible para las pantallas posteriores.

La lista de sucursales ficticias deberá reemplazarse por sucursales reales obtenidas desde SQL Server.

**ESTADO ACTUAL:** La consulta real y el selector de sucursales ya funcionan. Falta incorporar el botón para agregar una nueva sucursal y conectar su navegación.

Antes de reemplazar `index.tsx`, revisar el código existente y conservar las conexiones con el backend.

### 13.2. Detalle del producto – `product.tsx`

Se definió una nueva presentación más profesional.

Elementos:

- Encabezado con botón Volver.
- Fotografía destacada del producto.
- Descripción.
- Peso o presentación, cuando corresponda.
- Código de barras.
- Botón Editar producto.
- Botón naranja "Cargar precio".
- Sección "Mejores precios".
- Identificación del mayorista más económico.
- Precio unitario destacado.
- Cantidad de unidades.
- Precio total.
- Domicilio de la sucursal.
- Fecha de actualización del precio.

Los precios deberán mostrarse ordenados de menor a mayor precio unitario.

Ejemplo:

1. Mayorista A: $1.000 por unidad.
2. Mayorista B: $1.150 por unidad.
3. Mayorista C: $1.300 por unidad.

El precio más económico deberá identificarse visualmente en verde.

Cuando no existan precios, mostrar un mensaje indicando que todavía no hay promociones cargadas.

**IMPORTANTE:**

El prototipo utiliza precios y productos ficticios.

La versión definitiva debe conservar la consulta real del producto y su fotografía desde el backend.

El ranking deberá obtenerse de SQL Server, no de una lista escrita manualmente.

El botón "Cargar precio" deberá navegar hacia `register-promotion.tsx`, transmitiendo el producto identificado.

### 13.3. Alta de sucursal – `register-branch.tsx`

Se definió una pantalla para registrar sucursales de mayoristas.

Campos:

- Nombre del mayorista (obligatorio).
- Domicilio (obligatorio).
- Teléfono.
- Horario de atención.
- Ubicación geográfica.

Se definió una sección especial para seleccionar la ubicación.

La ubicación deberá permitir obtener:

- Latitud.
- Longitud.

La selección mediante mapa o GPS queda pendiente de implementación.

El formulario deberá validar que el nombre y domicilio estén completos.

**ESTADO DEL BACKEND:**

Ya están implementados:

- Endpoint POST `/sucursales`.
- Función `crearSucursal()`.
- Guardado en SQL Server.
- Validación de nombre y domicilio.
- Endpoint GET `/sucursales`.
- Función `obtenerSucursales()`.

**PENDIENTE EN EL FRONTEND:**

- Crear o incorporar `register-branch.tsx`.
- Conectar el formulario con POST `/sucursales`.
- Mostrar confirmación al guardar.
- Volver a la pantalla anterior.
- Actualizar la lista de sucursales disponibles.
- Implementar posteriormente la selección geográfica.

### 13.4. Carga de precio – `register-promotion.tsx`

Esta pantalla representa la acción denominada "Cargar precio".

Se definió que recibirá:

- Producto previamente identificado.
- Código de barras.
- Sucursal previamente seleccionada.

El usuario ingresará:

- Cantidad de unidades.
- Precio total.

La aplicación calculará automáticamente:

`Precio unitario = Precio total / Cantidad`

Ejemplo:

- Cantidad: 6.
- Precio total: $6.000.
- Precio unitario: $1.000.

El resultado deberá mostrarse destacado visualmente.

Se validará que la cantidad y el precio sean mayores que cero.

**IMPORTANTE:**

El prototipo calcula el precio unitario en el frontend para mostrar una vista previa.

La base de datos SQL Server ya tiene una columna calculada para el precio unitario.

Por lo tanto, al guardar la promoción se enviarán la cantidad y el precio total. No se deberá intentar insertar manualmente el precio unitario en SQL Server.

**PENDIENTE DE INTEGRACIÓN:**

- Recibir correctamente el producto desde `product.tsx`.
- Recibir la sucursal seleccionada.
- Crear el endpoint correspondiente para guardar promociones.
- Guardar la promoción en SQL Server.
- Recuperar los precios reales para el ranking.

El prototipo actual muestra una confirmación demostrativa, pero todavía no guarda datos.

# 14. NAVEGACIÓN DEFINIDA PARA LA APLICACIÓN

### Inicio

Desde `index.tsx`:

- Seleccionar sucursal.
- Cambiar sucursal.
- Agregar sucursal.
- Escanear producto.
- Buscar producto manualmente.

### Escaneo

Desde `scanner.tsx`:

- Si el producto existe: navegar a su ficha.
- Si no existe: navegar al registro de producto.
- Después del registro: navegar a su ficha.

### Búsqueda manual

Desde `search-product.tsx`:

- Buscar por nombre.
- Buscar por código de barras.
- Mostrar resultados.
- Seleccionar producto.
- Navegar a su ficha.

Esta pantalla todavía debe desarrollarse.

### Detalle del producto

Desde `product.tsx`:

- Editar producto.
- Cargar precio.
- Consultar mejores precios.

### Alta de sucursal

Desde `register-branch.tsx`:

- Completar datos.
- Seleccionar ubicación cuando se implemente.
- Guardar sucursal mediante POST `/sucursales`.
- Volver a la pantalla anterior.
- Actualizar las sucursales disponibles.

### Carga de promoción

Desde `register-promotion.tsx`:

- Consultar producto.
- Consultar sucursal.
- Ingresar cantidad.
- Ingresar precio total.
- Visualizar precio unitario.
- Guardar promoción.
- Volver al detalle del producto.

# 15. PRUEBAS REALIZADAS

Se comprobó:

- [x] Crear un producto desde la API.
- [x] Consultar todos los productos.
- [x] Consultar un producto por código de barras.
- [x] Escanear un producto real desde el celular.
- [x] Detectar que un producto ya existe.
- [x] Navegar hacia la ficha del producto.
- [x] Navegar hacia la pantalla de edición.
- [x] Modificar un producto existente.
- [x] Guardar una fotografía desde el celular.
- [x] Almacenar físicamente la imagen en `backend/uploads`.
- [x] Guardar la ruta de la fotografía en SQL Server.
- [x] Crear una sucursal mediante POST `/sucursales`.
- [x] Consultar sucursales mediante GET `/sucursales`.
- [x] Comprobar que la sucursal creada aparece en el listado.
- [x] Consultar sucursales desde el frontend en Chrome.
- [x] Resolver el problema de CORS entre Chrome y Express.

Producto utilizado en las pruebas:

- Código: `7791078023376`.
- Descripción: `GRANIX NATURITOS DDL 90g`.

También se probó inicialmente con un producto ficticio:

`7790001234567`.

**IMPORTANTE:** Las nuevas interfaces de promociones, búsqueda manual y ranking todavía no tienen pruebas de integración con datos reales.

# 16. CONTROL DE VERSIONES

Se utiliza GitHub Desktop.

Se realizó un commit para registrar los avances de edición y fotografías.

Mensaje utilizado:

text

```
feat: agregar edición de productos y carga de imágenes

- Crear pantalla de edición de productos existentes
- Implementar actualización de productos mediante PUT
- Incorporar carga de fotografías desde el celular
- Configurar almacenamiento de imágenes con Multer
- Servir imágenes desde el backend mediante Express
- Guardar la ruta de las imágenes en SQL Server
- Conectar la edición del frontend con el backend
```

Antes de realizar nuevos commits, comprobar que no se incluyan:

- node_modules.
- Archivos .env.
- Credenciales.
- Archivos temporales.
- Archivos locales de configuración sensibles.

# 17. PRÓXIMOS OBJETIVOS Y ORDEN DE DESARROLLO

### Primera etapa: terminar la pantalla de inicio

- [x] Consulta real de sucursales.
- [x] Selector de sucursales conectado al backend.
- [x] Solución del problema CORS.
- [ ] Incorporar botón "Agregar nueva sucursal".
- [ ] Crear o incorporar `register-branch.tsx`.
- [ ] Conectar el formulario con POST `/sucursales`.
- [ ] Probar el alta desde Chrome.
- [ ] Probar el alta desde el celular.
- [ ] Actualizar la lista después de crear una sucursal.
- [ ] Persistir la sucursal seleccionada.

### Segunda etapa: incorporar las nuevas interfaces

- [ ] Revisar el archivo actual `index.tsx`.
- [ ] Integrar el nuevo diseño sin perder funcionalidades existentes.
- [ ] Revisar el archivo actual `product.tsx`.
- [ ] Integrar el nuevo diseño de ficha de producto.
- [ ] Conservar la consulta real del producto.
- [ ] Conservar la visualización de fotografías.
- [ ] Comprobar la navegación entre pantallas.
- [ ] Probar las interfaces en el celular y en Chrome.

### Tercera etapa: búsqueda manual

- [ ] Crear `search-product.tsx`.
- [ ] Implementar búsqueda por nombre.
- [ ] Implementar búsqueda por código de barras.
- [ ] Consultar los productos desde el backend.
- [ ] Mostrar resultados.
- [ ] Navegar hacia el detalle del producto.

### Cuarta etapa: promociones

- [ ] Implementar la relación VENDE.
- [ ] Crear endpoint para cargar promociones.
- [ ] Conectar la pantalla `register-promotion.tsx`.
- [ ] Recibir producto y sucursal seleccionados.
- [ ] Permitir ingresar cantidad de unidades.
- [ ] Permitir ingresar precio total.
- [ ] Calcular el precio unitario en la interfaz.
- [ ] Guardar cantidad y precio total en SQL Server.
- [ ] Consultar promociones existentes.

### Quinta etapa: comparador de precios

- [ ] Consultar promociones de distintas sucursales.
- [ ] Crear ranking de precios unitarios.
- [ ] Ordenar de menor a mayor.
- [ ] Mostrar el mayorista más económico.
- [ ] Mostrar la cantidad de unidades de cada promoción.
- [ ] Mostrar el precio total.
- [ ] Mostrar el precio unitario.
- [ ] Mostrar la fecha de actualización.
- [ ] Identificar promociones desactualizadas.

### Sexta etapa: mejoras generales

- [ ] Mejorar el manejo de errores.
- [ ] Mejorar los estados de carga.
- [ ] Evaluar la posibilidad de varias fotografías por producto.
- [ ] Implementar eliminación de fotografías antiguas al reemplazarlas.
- [ ] Evaluar autenticación de usuarios.
- [ ] Preparar el backend para despliegue.
- [ ] Evaluar almacenamiento remoto de fotografías.
- [ ] Preparar la aplicación para distribución.

# 18. PUNTO EXACTO DONDE QUEDAMOS

**TENEMOS FUNCIONANDO:**

- Aplicación móvil React Native + Expo.
- Navegación mediante Expo Router.
- Escáner de códigos de barras.
- Consulta de productos existentes.
- Alta de productos nuevos.
- Ficha de producto conectada al backend.
- Edición de productos existentes.
- Selección de fotografías desde el celular.
- Subida de fotografías al backend.
- Almacenamiento local de imágenes con Multer.
- Rutas de imágenes guardadas en SQL Server.
- Visualización de imágenes mediante Express.
- Backend conectado a SQL Server.
- API REST para productos.
- API REST para sucursales.
- Creación y consulta de sucursales.
- Selector de sucursales conectado al backend.
- CORS configurado para Chrome.
- GitHub Desktop y control de versiones.

**TENEMOS DISEÑADO, PERO TODAVÍA FALTA INCORPORAR O CONECTAR:**

- Nuevo diseño completo de la pantalla de inicio.
- Botón para agregar sucursales.
- Pantalla de alta de sucursales.
- Persistencia de la sucursal seleccionada.
- Nuevo diseño de la ficha del producto.
- Búsqueda manual de productos.
- Carga de promociones.
- Ranking real de precios.
- Identificación de promociones desactualizadas.

Los códigos de algunas interfaces nuevas están guardados en un Bloc de Notas y todavía deben incorporarse al proyecto.

# 19. PRÓXIMO PASO CONCRETO

Quiero continuar con la incorporación del alta de sucursales al frontend.

El orden será:

1. Revisar el contenido actual de `index.tsx`.
2. Incorporar el botón "Agregar nueva sucursal".
3. Crear o incorporar `register-branch.tsx`.
4. Conectar el formulario con el endpoint POST `/sucursales`, que ya funciona.
5. Probar la creación de una sucursal desde Chrome.
6. Comprobar que la nueva sucursal aparece en el selector.
7. Probar el funcionamiento desde el celular.

**No modificar el backend innecesariamente porque los endpoints de sucursales ya están funcionando.**

**No reemplazar archivos actuales sin revisar previamente su contenido.**

**No asumir que los códigos guardados en el Bloc de Notas ya están incorporados.**

# 20. RECORDATORIO FINAL

Guiame paso a paso.

Explicaciones breves, instrucciones concretas y esperar mi confirmación antes de avanzar al siguiente paso.

No repetir instalaciones, configuraciones ni funcionalidades que ya están realizadas.

Trabajar siempre sobre el estado actual del proyecto.

Priorizar soluciones sencillas y prácticas.

Mantener el diseño visual definido y conservar las funcionalidades que ya funcionan.

Cuando solicite modificar un archivo, generar el código completo correspondiente cuando sea conveniente, indicando exactamente dónde guardarlo.

Quiero comprender el desarrollo y construir una aplicación funcional, ordenada y profesional.