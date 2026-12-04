aca como era esssto? 
- Primero hay que instalar ngrok
	- Ejecutá:powershell
```
winget install ngrok.ngrok
```
- aceptar todo y. 
```
ngrok version
```

Después vinculá tu cuenta con tu Authtoken:

powershell

```
ngrok config add-authtoken TU_TOKEN
```

Y finalmente ejecutá tu comando:

powershell

```
ngrok http 3000 --url https://donated-track-props.ngrok-free.dev
```

Importante: usá el mismo Authtoken de la cuenta que utilizaste en la otra PC. No necesitás crear otra cuenta ni reservar otro subdominio.
