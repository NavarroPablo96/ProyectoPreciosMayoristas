### 7. Criterio de actualización de precios

Para comparar sucursales se debe considerar el precio más reciente de cada producto, no el menor precio histórico.

- Se debe seleccionar el registro con la fecha de ticket (`fecha_ticket`) más reciente por combinación de producto y sucursal.
- Si existen varios registros con la misma fecha de ticket, se utilizará `fecha_alta` como criterio de desempate, tomando el último cargado.

**Pendiente:** incorporar el atributo `fecha_ticket` a PROMOCION y adaptar el sistema de carga para permitir ingresar una fecha diferente a la fecha de alta.

Por ahora, hasta implementar ese cambio, se utilizará `fecha_alta` para determinar la actualización de los precios.

Queda pendiente definir cómo identificar y tratar los precios desactualizados.