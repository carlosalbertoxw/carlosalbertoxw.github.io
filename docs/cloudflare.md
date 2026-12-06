# Configuración de Cloudflare

GitHub Pages no permite configurar cabeceras ni TLS, así que esa parte vive en el panel de Cloudflare del dominio `carlosalbertoxw.com`. Este documento es su respaldo: sirve para restaurarla si se pierde, para revisarla y para migrarla a otro proveedor.

Los valores exactos de las cabeceras están en [check-headers.sh](../.github/scripts/check-headers.sh), que es la fuente de verdad. El workflow [produccion.yml](../.github/workflows/produccion.yml) lo ejecuta cada lunes contra el sitio publicado y abre un issue con la etiqueta `cabeceras` si algo no coincide. Si cambias un valor a propósito, actualiza el script en el mismo momento.

## Qué está configurado y dónde

| Ajuste | Valor | Dónde se cambia |
|---|---|---|
| Proxy | Registros DNS del dominio con el proxy activo (nube naranja), apuntando a GitHub Pages | DNS › Records |
| HTTPS forzado | *Always Use HTTPS* activo: HTTP responde `301` hacia HTTPS | SSL/TLS › Edge Certificates |
| TLS mínimo | 1.2; las versiones 1.0 y 1.1 se rechazan | SSL/TLS › Edge Certificates › Minimum TLS Version |
| Modo de cifrado | *Full*: Cloudflare se conecta a GitHub Pages por HTTPS, sin validar el certificado. No usar *Full (strict)*: ver la explicación más abajo | SSL/TLS › Overview |
| Cabeceras de seguridad | Las seis de `check-headers.sh`: HSTS, CSP, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` | Rules › Transform Rules › Modify Response Header |
| Analítica | Cloudflare Web Analytics, inyectado automáticamente por el proxy (sin cookies) | Analytics & Logs › Web Analytics |
| Bots | Todos los crawlers de IA en *Allow* y sin robots.txt gestionado: la política de bots vive en [robots.ts](../src/app/robots.ts) y permite todo. `check-headers.sh` falla si Cloudflare vuelve a añadir reglas al robots.txt. El bloqueo de un crawler no se ve en el robots.txt: responde `403` con "Your request was blocked." | AI Crawl Control › *Crawlers* (acción de cada crawler) |
| Dominio verificado en GitHub | Registro TXT `_github-pages-challenge-carlosalbertoxw` con el valor que da GitHub. Impide que otra cuenta publique un sitio de Pages con el dominio aunque este se desactive. El registro se deja en su lugar | DNS › Records, y en GitHub: *Settings* de la cuenta › *Pages* › *Verified domains* |
| Correo | El dominio no envía ni recibe correo, y lo declara para que nadie pueda suplantarlo: `TXT @ "v=spf1 -all"`, `TXT _dmarc "v=DMARC1; p=reject; sp=reject; adkim=s; aspf=s"` y MX nulo `MX @ 0 .` (prioridad 0, destino `.`). Si algún día se usa correo, se reemplazan por los del proveedor | DNS › Records |

> Las cabeceras, la redirección, el TLS mínimo y el modo de cifrado se verificaron el 2026-10-03, y las cabeceras otra vez el 2026-10-05, ya con `base-uri 'self'; form-action 'none'; object-src 'none';` en la CSP. El 2026-12-06 se verificaron otra vez las cabeceras y la redirección, junto con el robots.txt publicado, la respuesta `200` a los crawlers de IA, los registros de correo y el TXT de verificación de GitHub. La ubicación de cada menú se anotó según la versión habitual del panel: si difiere, corrige esta tabla.

## Por qué el modo de cifrado es *Full* y no *Full (strict)*

Con el proxy de Cloudflare delante, GitHub Pages no puede emitir un certificado propio para `carlosalbertoxw.com`. Para ese nombre presenta su certificado genérico `*.github.io` (la API de Pages devuelve `https_certificate: null`). *Full (strict)* exige un certificado válido para el dominio, así que lo rechazaría y el sitio respondería con un error 526.

Con *Full*, el tramo entre el visitante y Cloudflare queda cifrado y autenticado con el certificado de Cloudflare para el dominio, que es el tramo expuesto a internet. El tramo entre Cloudflare y GitHub va cifrado pero sin verificar al servidor. Se acepta porque el sitio es estático, no tiene datos de usuarios, y ese tramo viaja entre las redes de los dos proveedores.

Para comprobar qué certificado presenta GitHub Pages sin pasar por Cloudflare:

```bash
echo | openssl s_client -connect 185.199.108.153:443 -servername carlosalbertoxw.com 2>/dev/null | openssl x509 -noout -subject
```

Si algún día muestra `CN=carlosalbertoxw.com`, ya se puede pasar a *Full (strict)*.

## Por qué cada cabecera tiene ese valor

- **`Content-Security-Policy`**: solo permite recursos del propio sitio, más el script y el endpoint de Cloudflare Web Analytics. `script-src` incluye `'unsafe-inline'` porque el export estático de Next.js inyecta scripts inline para hidratar la página, y en un sitio estático no se puede generar un nonce por petición. También se descartó usar los hashes de esos scripts: el motivo y el control compensatorio están en *Riesgos aceptados* del [README](../README.md#riesgos-aceptados). Los scripts propios llevan además SRI (`experimental.sri` en `next.config.ts`), pero solo en parte: la función es experimental y algunos chunks de Turbopack se exportan sin el atributo `integrity`. Esos scripts se sirven desde el mismo origen que el HTML, así que el SRI es una capa adicional y no la protección principal contra scripts alterados. `frame-ancestors 'none'` impide incrustar el sitio en un iframe. `base-uri`, `form-action` y `object-src` se declaran aparte porque las dos primeras no heredan de `default-src`: así una etiqueta `<base>` o un formulario inyectados no pueden redirigir rutas ni enviar datos a otro sitio, y no se cargan plugins. El sitio no tiene formularios, por eso `form-action 'none'`.
- **`X-Frame-Options: SAMEORIGIN`**: es la versión antigua de `frame-ancestors` para navegadores que no entienden CSP. Es más permisiva que la CSP (`'none'`), pero se deja así a propósito: los navegadores actuales aplican `frame-ancestors` e ignoran esta cabecera cuando hay CSP, y en los antiguos `SAMEORIGIN` sigue impidiendo que otro sitio incruste este (clickjacking). Es el valor que recomienda Cloudflare, y cambiarlo no aporta protección real.
- **`Strict-Transport-Security`**: un año, con subdominios y `preload`. Antes de quitar `preload` o `includeSubDomains`, ten en cuenta que los navegadores lo recuerdan durante todo el `max-age`. La directiva `preload` no basta por sí sola: el dominio tiene que estar en la lista de precarga de los navegadores (ver la sección siguiente).
- **`Referrer-Policy`** y **`Permissions-Policy`**: no envían la ruta completa a otros sitios y desactivan cámara, micrófono, geolocalización y pagos, que el sitio no usa.

## Precarga de HSTS

Con el dominio en la lista de precarga, los navegadores usan HTTPS desde la primera visita, sin depender de haber recibido antes la cabecera. Los requisitos ya se cumplen: certificado válido, redirección `301` de HTTP a HTTPS y HSTS con `max-age` de al menos un año, `includeSubDomains` y `preload`.

- **Estado:** enviado en [hstspreload.org](https://hstspreload.org/) el 2026-10-05; la API respondió `pending` ese mismo día. El envío dio un aviso sin efecto práctico: la redirección por `http://` también lleva la cabecera HSTS, que por HTTP se ignora.
- **Comprobar:** `curl -s "https://hstspreload.org/api/v2/status?domain=carlosalbertoxw.com"` devuelve `pending` tras el envío y `preloaded` cuando ya está en Chrome (los demás navegadores toman la lista de ahí).
- **Compromiso:** todos los subdominios, presentes y futuros (`blog.`, etc.), deben servir HTTPS con un certificado válido. Salir de la lista tarda meses, así que no hay vuelta atrás rápida.

## Respaldo privado de la zona DNS

Este repositorio es público, así que aquí no se guardan los registros DNS, el registrador ni ningún otro dato de la cuenta. Una lista completa de la zona mostraría también subdominios y servicios que no se pueden descubrir desde fuera. Esa información vive en un respaldo privado, fuera del repositorio:

- **Qué contiene:** la exportación de la zona (*DNS › Records › Export*, en formato BIND), el nombre y la expresión de la Transform Rule de cabeceras, el registrador donde se renueva el dominio y la fecha del respaldo.
- **Qué no contiene:** contraseñas, códigos de recuperación, tokens de API ni el código de transferencia del dominio, que van en el gestor de contraseñas.
- **Cuándo se actualiza:** cada vez que se agrega, cambia o elimina un registro DNS o la Transform Rule.

## Restaurar desde cero

1. Agrega el dominio a Cloudflare e importa la zona desde el respaldo privado (*DNS › Records › Import*). Comprueba que los registros del sitio tengan el proxy activo.
2. Ajusta SSL/TLS como indica la tabla.
3. Crea una Transform Rule de tipo *Modify Response Header* para todas las peticiones del dominio y agrega cada cabecera de `check-headers.sh` con la operación *Set*.
4. Activa Web Analytics para el dominio.
5. En *AI Crawl Control*, pon todos los crawlers en *Allow* y desactiva el robots.txt gestionado.
6. Comprueba que la zona importada tenga los registros de correo y el TXT de verificación de GitHub, y que el dominio siga como verificado en *Settings › Pages* de la cuenta de GitHub.
7. Ejecuta `bash .github/scripts/check-headers.sh` (o lanza a mano el workflow *Revisar el sitio publicado*) hasta que todo salga en verde.
