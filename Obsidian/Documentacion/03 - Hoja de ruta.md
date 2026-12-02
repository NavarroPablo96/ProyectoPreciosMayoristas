# 03 - HOJA DE RUTA – COMPARADOR DE MAYORISTAS

**Última actualización: 01/12/2026**

## Objetivo

Completar un MVP que permita consultar productos, registrar precios y comparar dónde conviene comprar.

## Etapa 1 – Consolidación de productos

- [x] Crear alta de productos.
- [x] Implementar edición.
- [ ] Completar imagen en alta de productos.
- [ ] Terminar catálogo enriquecido.
- [ ] Incorporar fotografías al almacenamiento del backend.
- [ ] Importar catálogo a SQL Server.
- [ ] Verificar productos con y sin fotografía.

## Etapa 2 – Búsqueda de productos

- [ ] Crear o completar `search-product.tsx`.
- [ ] Buscar por descripción.
- [ ] Buscar por código de barras.
- [ ] Mostrar resultados.
- [ ] Abrir ficha del producto.

## Etapa 3 – Ficha de producto

- [ ] Mostrar fotografía.
- [ ] Mostrar descripción.
- [ ] Mostrar código de barras.
- [ ] Permitir editar.
- [ ] Incorporar botón Cargar precio.
- [ ] Mostrar precios registrados.
- [ ] Mostrar sucursales y antigüedad de precios.

## Etapa 4 – Carga de precios

- [x] Crear tabla PROMOCION.
- [x] Definir cálculo automático del precio unitario.
- [ ] Crear endpoints de promociones.
- [ ] Implementar relación VENDE cuando corresponda.
- [ ] Crear pantalla de carga de precios.
- [ ] Seleccionar sucursal.
- [ ] Ingresar cantidad.
- [ ] Ingresar precio total.
- [ ] Guardar y validar información.
- [ ] Confirmar que el precio unitario sea correcto.

## Etapa 5 – Consulta y comparación

- [ ] Consultar precios registrados.
- [ ] Mostrar precios por sucursal.
- [ ] Ordenar por precio unitario.
- [ ] Identificar el mayorista más económico.
- [ ] Mostrar precio total y cantidad.
- [ ] Mostrar domicilio.
- [ ] Mostrar fecha del precio.
- [ ] Identificar precios desactualizados.

## Etapa 6 – Mejoras generales

- [ ] Selección geográfica de sucursales.
- [ ] Mejorar estados de carga y errores.
- [ ] Evaluar múltiples fotografías.
- [ ] Gestionar imágenes antiguas.
- [ ] Evaluar autenticación.
- [ ] Preparar despliegue del backend.
- [ ] Evaluar almacenamiento remoto.

## Orden de prioridad

1. Completar imágenes en alta de productos.
2. Terminar catálogo e importación.
3. Completar búsqueda manual.
4. Terminar ficha del producto.
5. Implementar carga de precios.
6. Implementar consulta y comparación.

## Reglas

- No avanzar sin probar la tarea anterior.
- No marcar como terminado algo que solo tiene diseño.
- Conservar funcionalidades existentes.
- Actualizar el estado y la documentación técnica cuando corresponda.