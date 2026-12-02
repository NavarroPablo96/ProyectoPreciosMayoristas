# 04 - DISEÑO E INTERFACES – COMPARADOR DE MAYORISTAS

**Última actualización: 01/12/2026**

## 1. Identidad visual

Diseño comercial, moderno, sencillo y orientado principalmente a celulares.

### Paleta de colores

|Uso|Color|
|---|---|
|Naranja principal|`#E87522`|
|Fondo general|`#FFF8F2`|
|Texto principal|`#29221D`|
|Texto secundario|`#76685E`|
|Fondo secundario|`#FFF0E5`|
|Verde económico|`#258653`|
|Fondo verde|`#E1F3E8`|

El naranja identifica acciones principales. El verde destaca los precios más económicos.

## 2. Criterios visuales

- Tarjetas blancas.
- Bordes redondeados.
- Botones claros.
- Tipografía legible.
- Formularios sencillos.
- Espaciado uniforme.
- Mensajes de éxito y error.
- Estados de carga visibles.
- Compatibilidad entre Chrome y Expo Go.

## 3. Pantallas

### Inicio – `index.tsx`

Estado: implementada y probada.

- Bienvenida.
- Selección de sucursal.
- Cambio de sucursal.
- Alta de sucursal.
- Acceso al escáner.
- Acceso a búsqueda manual pendiente de integración.

### Escáner – `scanner.tsx`

Estado: implementado.

- Cámara.
- Lectura de códigos.
- Consulta al backend.
- Acceso a ficha o alta de producto.

### Alta de producto – `register-product.tsx`

Estado: implementada.

- Código de barras.
- Descripción.
- Guardado.
- Selección y carga de fotografía: pendiente de completar o verificar.

### Ficha de producto – `product.tsx`

Estado: implementada, comparador pendiente.

Elementos:

- Fotografía.
- Descripción.
- Código de barras.
- Edición.
- Botón Cargar precio.
- Precios de diferentes sucursales.
- Ranking por precio unitario.
- Antigüedad del precio.

### Edición – `edit-product.tsx`

Estado: implementada.

- Información actual.
- Edición de descripción.
- Selección de fotografía.
- Guardado.

### Alta de sucursal – `register-branch.tsx`

Estado: implementada y probada.

- Nombre.
- Domicilio.
- Teléfono.
- Horario.
- Guardar y cancelar.

### Búsqueda manual

Estado: pendiente.

- Búsqueda por nombre o código.
- Resultados.
- Acceso a ficha.

### Carga de precios

Estado: pendiente.

- Producto seleccionado.
- Sucursal.
- Cantidad.
- Precio total.
- Precio unitario calculado.
- Guardar.

## 4. Experiencia de usuario

- Evitar formularios extensos.
- No pedir información ya seleccionada.
- Destacar las acciones principales.
- Mostrar mensajes comprensibles.
- No utilizar datos ficticios como si fueran reales.
- Mantener coherencia visual.
- Evitar recargas innecesarias.

## 5. Criterio para modificar pantallas

Antes de realizar cambios:

1. Revisar el archivo actual.
2. Conservar las conexiones existentes.
3. Aplicar el diseño necesario.
4. Probar la funcionalidad.
5. Actualizar la documentación.

No considerar terminada una pantalla únicamente porque su diseño visual esté completo.