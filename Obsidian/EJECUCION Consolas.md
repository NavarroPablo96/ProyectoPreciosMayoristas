
## Consola 1
Backend API (**`**localhost:3000**`**): Express + SQL Server.

PS C:\Users\crges\Desktop\ProyectoPreciosMayoristas\backend> npx.cmd ts-node-dev --respawn --transpile-only src/server.ts

parado en backend

npx.cmd ts-node-dev --respawn --transpile-only src/server.ts

Conexión a SQL Server exitosa.

## Consola 2
- El término 'ngrok' no se reconoce ... → [[instalacion ngrok]]
- 
PS C:\Users\crges> ngrok http 3000 --url https://donated-track-props.ngrok-free.dev

## Consola 3
- **Build y Servidor Web del Frontend (**`**dist**`**):** exporta y sirve la app web.
- Parado en `C:\Users\crges\Desktop\ProyectoPreciosMayoristas\frontend\app-movil`:
- Exportar el build web (`dist`)
```
npx.cmd expo export -p web
```
- Ejecutar el servidor web con la carpeta `dist`
- Con `expo serve` (sin opciones de puerto, porque rechaza `-port`):
```
npx.cmd expo serve dist
```
## Consola 4
- **Túnel del Frontend (**`**cloudflared**`**):** expone el puerto donde sirve la web para abrirla desde afuera.
- En la **Consola** **4** **(Túnel** **Cloudflare)**, ejecutás este comando para exponer el puerto donde está corriendo tu frontend (por ejemplo `8081`):

```
cloudflared tunnel --url http://localhost:8081
```

_Nota:_ _si_ _usaste_ `_npx.cmd expo serve dist_` _sin_ `_-l 8081_` _y_ _levantó_ _en_ _otro_ _puerto_ _(por_ _ejemplo_ _el_ `_3000_`_,_ _aunque_ _ese_ _ya_ _lo_ _ocupa_ _tu_ _backend),_ _asegurate_ _de_ _poner_ _en_ _el_ _comando_ _exactamente_ _el_ _mismo_ _puerto_ _en_ _el_ _que_ _quedó_ _escuchando_ _el_ _servidor_ _del_ _frontend_ _en_ _la_ _Consola_ _3._

# Paso 0 codigo
Revisar los 3 puntos clave del código antes de arrancar:
- backend/src/server.ts
	- Que cors permita el origen de tu frontend web incluyendo URL * trycouldflare.com 
- frontend/app-movil/src/config/api.ts
	- API_URL debe apuntar a https://donated-track-props.ngrok-free.dev
- frontend/app-movil/src/app/_layout.tsx
	- debe incluir el parche de `globalThis.fetch` para enviar `"ngrok-skip-browser-warning": "true"` en las peticiones hacia tu dominio de ngrok.
# Pasos consolas:
- 1) Limpiar consolas, cerrar ventanas y consolas viejas.
- 2) iniciar el servidor Express y SQL server en el puerto 3000. 
	- CONSOLA 1
- 3) Exponer el puerto 3000 en el dominio fijo de ngrok.
	- CONSOLA 2
	- _Verification:_ La consola muestra `Session Status: online` reenviando a `http://localhost:3000`, y al abrir `[https://donated-track-props.ngrok-free.dev/sucursales](https://donated-track-props.ngrok-free.dev/sucursales)` en el navegador devuelve JSON.
- 4) Exportar dist y levantar el servidor web
	- CONSOLA 3
	- termina sin errores creando `dist`, y `serve` indica que está escuchando en `http://localhost:8081`
- 5) Abrir el túnel público hacia el frontend
	- Consola 4 y ejecutar
	- `cloudflared tunnel --url http://localhost:8081
	- _Verification:_ Aparece una nueva URL `[https://....trycloudflare.com](https://....trycloudflare.com)` con `Registered tunnel connection`.`
- 6) Probar la app completa y verificar la conexión
	- Abrí la nueva URL `[https://....trycloudflare.com](https://....trycloudflare.com)` en Chrome con `Ctrl + Shift + R`, y probá cargar sucursales y buscar productos. 
	- _Verification:_ Las peticiones en DevTools -> Network apuntan a `[https://donated-track-props.ngrok-free.dev/](https://donated-track-props.ngrok-free.dev/)...`, responden con estado `200` y muestran los datos de SQL Server sin `Failed to fetch` ni error de CORS.