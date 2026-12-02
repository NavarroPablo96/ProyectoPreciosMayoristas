

La idea es crear una app para el teléfono, en la que se pueda cargar los precios que tienen diferentes mayoristas de la ciudad.
- Para eso el usuario, va a recorrer los mayoristas y va a cargar en la app, los precios que tienen esos mayoristas para los diferentes productos.
- La idea es que el usuario pueda leer el código de barras que tienen los productos, habiendo elegido previamente una sucursal, y le asigna a ese producto una promoción. Una promo está compuesta por una cantidad de producto y un precio. Por ejemplo 6 unidades por 6000 pesos. También la promo tiene una fecha de carga. Y un costo unitario que es un valor que se calcula dividiendo precio de la promo por la cantidad de unidades. En el ejempo serían 1000 pesos unitarios.
- Otro de los requisitos es que una vez cargada la promoción, el sistema le muestre al usuario en que top está esa promoción, para que pueda comparar con otras sucursales y saber si es una buena decisión comprar o no ese producto en esa sucursal o si en realidad es una mala decisión porque en otra sucursal el precio unitario es menor.
### Alcance y usuarios – Primera versión (MVP)

En esta primera versión se priorizará desarrollar una aplicación funcional, manteniendo la menor complejidad posible.

- **Usuarios:** La aplicación permitirá el registro de una cantidad ilimitada de usuarios, sin establecer restricciones sobre la cantidad de cuentas.
- **Confiabilidad:** Se asumirá que todos los usuarios actúan de buena fe y que la información que cargan es correcta. No se implementarán mecanismos de aprobación ni moderación de datos.
- **Actualización de precios:** Para determinar si una promoción sigue siendo válida, se tendrá en cuenta su fecha de carga. Las promociones antiguas podrán identificarse como desactualizadas.
- **Alcance:** Se priorizará implementar las funcionalidades esenciales, evitando incorporar controles y complejidades que no sean necesarios para esta primera etapa.

# 1. ¿Qué componentes necesitás?
Para construir esta aplicación, vas a necesitar principalmente 3 componentes.

# La arquitectura sería más o menos así:
### Aplicación móvil (Flutter)
- Aplicación móvil ==REACT NATIVE==
- Framework Móvil ==EXPO==
- Lenguaje ==JavaScript o TypeScript==
- Escanear códigos de barras.
	- Expo Camera
	- ¿Cómo escaneamos códigos de barras?
	- Utilizamos ==expo-camera==, que permite acceder a la cámara del teléfono y detectar códigos de barras directamente. Soporta formatos como EAN-13 y EAN-8.
- Seleccionar sucursales.
- Cargar promociones.
- Consultar rankings.

### Supabase (Backend + Base de datos)
- Base de Datos
	- ==SQL Server== para guardar los datos.
- BACKEND
	- ==Node.js==
- COMUNICACION
	- ==API REST==
	- API para conectar la aplicación con la base de datos.
- Autenticación de usuarios.
- Consultas para comparar precios.

### Infraestructura (incluida en Supabase)
- Hosting de la base de datos.
- Almacenamiento.
- Copias de seguridad según el plan.



# 2. ¿Qué funci