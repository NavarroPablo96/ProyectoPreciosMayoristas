# Nuevo requerimiento: Listado comparativo de precios

Estoy desarrollando una aplicación llamada **Comparador de Mayoristas**.

### 1. Arquitectura actual

- Base de datos: SQL Server.
- Backend: Node.js con Express.
- Frontend: todavía debo confirmar la tecnología utilizada.

### 2. Estructura de la base de datos

Las tablas principales son:

- **SUCURSAL:** contiene las sucursales, con sus datos identificatorios.
- **PRODUCTO:** contiene el listado general de productos.
- **VENDE:** relaciona los productos con las sucursales.
- **PROMOCION:** almacena los precios de los productos ofrecidos por cada sucursal.

La tabla PROMOCION contiene, entre otros campos:

- `id_sucursal`
- `id_producto`
- `nro_promocion`
- `cantidad`
- `precio_total`
- `precio_unitario` (campo calculado y persistido).
- `fecha_alta`

La relación entre las tablas permite conocer qué precio ofrece cada sucursal por cada producto.

Voy a proporcionar el script SQL de creación de las tablas para que puedas consultar la estructura exacta.

### 3. Objetivo del nuevo desarrollo

Quiero agregar una nueva página a la aplicación, accesible mediante un botón llamado **"Listado"**.

Esta página debe mostrar una tabla comparativa general de precios.

### 4. Diseño y funcionamiento de la tabla

La tabla debe cumplir las siguientes condiciones:

- Cada fila representa un producto.
- Solamente deben aparecer los productos que tengan al menos un precio cargado en alguna sucursal.
- No deben aparecer productos que no tengan ningún precio registrado.
- Cada sucursal debe tener su propia columna.
- Los valores de cada celda deben representar el precio unitario correspondiente a ese producto en esa sucursal.

El orden de las columnas debe ser el siguiente:

1. **Mejor precio:** debe mostrar el menor precio unitario encontrado para ese producto, considerando todas las sucursales.
2. **Micursal:** debe mostrar el precio que ofrece la sucursal cuyo nombre es exactamente "micursal".
3. **Resto de sucursales:** una columna por cada una de las demás sucursales.

Si una sucursal no ofrece un determinado producto, su celda debe quedar vacía.

Si un producto tiene varias promociones en una misma sucursal, se debe considerar el menor precio unitario vigente o registrado, según el criterio que definamos durante el desarrollo.

### 5. Consideraciones técnicas

Quiero implementar esta funcionalidad respetando la arquitectura y las convenciones que ya utiliza mi aplicación.

Antes de escribir código, necesito que revises el backend y el frontend existentes para identificar cómo están organizados y cómo incorporar esta nueva página correctamente.

La consulta debe obtener los datos directamente de SQL Server, evitando mostrar productos sin precios.

### 6. Forma de trabajo

Quiero avanzar paso a paso:

1. Primero, analizar la estructura actual del proyecto.
2. Después, definir la consulta SQL y el endpoint del backend.
3. Luego, implementar la página y su tabla en el frontend.
4. Finalmente, probar que los precios, las sucursales y los productos se muestren correctamente.

No modifiques ni generes código hasta que hayamos revisado la estructura necesaria del proyecto.