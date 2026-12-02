Carpetas:
- C:\Users\USUARIO\Documents\APP-PRECIOS
- Obsidian:
	- C:\Users\USUARIO\Documents\APP-PRECIOS\APP-Precios
	- C:\Users\USUARIO\Documents\APP-PRECIOS\APP-Precios\COSAS_ABIERTAS
		- Accesos directos a:
		- [GitHub Desktop](file:///C:/Users/USUARIO/Documents/APP-PRECIOS/APP-Precios/COSAS_ABIERTAS/GitHubDesktop.lnk)
		- [Visual Studio Code](file:///C:/Users/USUARIO/Documents/APP-PRECIOS/APP-Precios/COSAS_ABIERTAS/VisualStudioCode.lnk)
		- [SQL Server Management Studio](file:///C:/Users/USUARIO/Documents/APP-PRECIOS/APP-Precios/COSAS_ABIERTAS/SSMS22.lnk)
- Repo Github
	- C:\Users\USUARIO\Documents\APP-PRECIOS\ProyectoPreciosMayoristas


### VS Code
Comando para levantar el backend:
```
cd backend
npx.cmd ts-node-dev --respawn --transpile-only src/server.ts
```
Comando para levantar el frontend:
```
cd frontend
npx.cmd expo start --clear --tunnel
```


Mi propuesta es seguir este orden:
1. Ficha del producto: mejorar el diseño visual.
2. Sucursal: implementar selección y alta de sucursales conectadas a SQL Server.
3. Promociones: implementar la carga y almacenamiento de precios.
4. Comparador: crear el ranking de precios unitarios.



---
CHROME:
PITUSAS FRUTILLA: 
https://images.openfoodfacts.org/images/products/779/132/415/7466/front_es.21.400.jpg
https://ar.openfoodfacts.org/producto/7791324157466/mini-pitusas-sabor-frutilla-parnor
- API:
	- https://world.openfoodfacts.org/api/v2/product/7791324157466
	- https://ar.openfoodfacts.org/api/v2/product/7791324157466

Precios Claros - SEPA Mayorista:
https://www.datos.gob.ar/dataset/?q=mayorista
https://www.datos.gob.ar/dataset/precios-claros-sepa-mayorista1


http://localhost:3000/sucursales
http://localhost:8081/