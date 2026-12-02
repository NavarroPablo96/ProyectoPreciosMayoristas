# 01 - ESTADO DE DESARROLLO – COMPARADOR DE MAYORISTAS

**Última actualización: 01/12/2026**

## 1. Estado general

Proyecto en desarrollo del MVP.

La aplicación, el backend y SQL Server están creados y conectados.

La gestión básica de productos y sucursales está desarrollada. La prioridad actual es terminar el catálogo de productos y avanzar hacia la carga y comparación de precios.

## 2. Funcionalidades implementadas

### Frontend

- Pantalla de inicio.
- Navegación con Expo Router.
- Escáner de códigos de barras.
- Alta de productos.
- Ficha de producto.
- Edición de productos.
- Selección de fotografías en la edición.
- Selección de sucursales.
- Alta de sucursales.
- Persistencia de sucursal seleccionada mediante AsyncStorage.

### Backend

- Conexión con SQL Server.
- API REST de productos.
- Alta, consulta y edición de productos.
- Recepción de fotografías mediante Multer.
- Almacenamiento local de imágenes.
- Consulta y alta de sucursales.
- Validación de sucursales duplicadas.

### Base de datos

- Base `ComparadorMayoristas`.
- Tablas SUCURSAL, PRODUCTO, VENDE y PROMOCION.
- Claves primarias y foráneas.
- Restricciones de unicidad.
- Cálculo automático del precio unitario.

## 3. Catálogo de productos

Se trabajó con dos fuentes:

- Precios Claros: fuente principal para códigos EAN y descripciones comerciales.
- Open Food Facts: fuente complementaria para nombres e imágenes.

Resultados documentados:

- 384.764 registros procesados de Precios Claros.
- 27.645 EAN únicos identificados en `id_producto`.
- 5.213 productos identificados con fotografías disponibles en Open Food Facts.

Se preparó una descarga de fotografías.

Último resultado conocido: 500 procesados, 495 descargados, 5 omitidos y 0 errores.

**Pendiente de verificar:** finalización de las 5.213 descargas y generación del catálogo enriquecido.

## 4. Pendientes importantes

- Terminar la integración de fotografías en el alta de productos.
- Finalizar el catálogo enriquecido.
- Incorporar productos a SQL Server.
- Implementar búsqueda manual.
- Completar la ficha del producto.
- Implementar carga de precios.
- Consultar precios existentes.
- Comparar precios entre sucursales.

## 5. Estado de las funcionalidades

|Funcionalidad|Estado|
|---|---|
|Alta de sucursales|Implementada y probada|
|Escáner|Implementado|
|Alta de productos|Implementada; imagen pendiente de completar|
|Edición de productos|Implementada|
|Fotografía en edición|Desarrollada; verificar funcionamiento actual|
|Catálogo masivo|En preparación|
|Búsqueda manual|Pendiente|
|Carga de precios|Pendiente|
|Comparador|Pendiente|

## 6. Punto de continuidad

El siguiente objetivo es completar el catálogo de productos y resolver la integración de imágenes en el alta de productos.

Después se continuará con la ficha, la búsqueda manual y la carga de precios.

No asumir que las tareas pendientes están implementadas sin comprobarlas.