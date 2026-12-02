# 05 - CONTEXTO DE CONTINUIDAD – COMPARADOR DE MAYORISTAS

**Última actualización: 01/12/2026**

## 1. Situación actual

La aplicación cuenta con frontend, backend y SQL Server conectados.

La gestión básica de productos y sucursales está desarrollada.

Se está preparando un catálogo amplio de productos mediante Precios Claros y Open Food Facts.

## 2. Trabajo realizado con el catálogo

Precios Claros:

- 384.764 registros procesados.
- 27.645 EAN únicos identificados en `id_producto`.
- Descripciones comerciales obtenidas.

Open Food Facts:

- Catálogo reducido generado.
- 5.213 productos identificados con fotografías disponibles.
- Se inició la descarga de imágenes.

Último resultado conocido de descarga:

- 500 procesados.
- 495 descargados.
- 5 omitidos.
- 0 errores.

No está confirmada la finalización de las descargas.

## 3. Pendiente del catálogo

1. Verificar las fotografías descargadas.
2. Generar `catalogo_enriquecido.csv`.
3. Validar EAN, descripciones e imágenes.
4. Integrar fotografías en `backend/uploads`.
5. Preparar importación a SQL Server.
6. Realizar importación de prueba.
7. Integrar la consulta con la aplicación.

La tabla PRODUCTO utiliza:

- `id_producto`: EAN.
- `descripcion`: descripción comercial.
- `url_imagen`: ruta de fotografía.

## 4. Próximo objetivo funcional

Completar la imagen en el alta de productos.

Después continuar con:

1. Catálogo de productos.
2. Búsqueda manual.
3. Ficha de producto.
4. Carga de precios.
5. Consulta de precios.
6. Comparación entre sucursales.

## 5. Reglas para retomar el trabajo

- No reinstalar Python.
- No repetir análisis ya realizados.
- No descargar nuevamente las fuentes originales sin necesidad.
- Revisar archivos existentes antes de modificarlos.
- Aprovechar el almacenamiento de imágenes del backend.
- No alterar tablas ni endpoints que funcionan.
- Avanzar de a un paso.
- Probar cada cambio.

## 6. Punto exacto para continuar

**Prioridad inmediata: completar la funcionalidad de imagen en el alta de productos.**

Antes de modificarla, revisar `register-product.tsx` y las rutas correspondientes del backend para determinar qué parte falta.

Luego retomar la hoja de ruta general.

La documentación debe actualizarse únicamente cuando existan avances reales y comprobados.