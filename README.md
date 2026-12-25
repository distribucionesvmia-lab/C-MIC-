# Propuesta de web para Cómic (Medina del Campo)

Rediseño de demostración de burguercomic.com, con la carta y los datos de esa web.

- `demo-comic.html`: todo en un archivo, para enviarlo o enseñarlo sin internet.
- `index.html`: la misma web en archivos separados, para editarla.

Dos partes, en la barra de arriba: **Web** (la que ve el cliente) y **Oferta**.

Los pedidos por la web están ocultos. Para recuperarlos (cesta, panel del local y su parte de la oferta), pon `PEDIDOS = true` en `js/carta.js` y ejecuta `python3 build.py`.

## Cambiar cosas

- Precios y platos: `js/carta.js`.
- Tus datos y precios en la oferta: `VENDEDOR`, al principio de `js/carta.js`. Lo que quede vacío no se muestra.
- Después de editar: `python3 build.py` para regenerar `demo-comic.html`.

## Es una demostración

Si se activan, los pedidos se guardan solo en el navegador del dispositivo. Para recibir pedidos reales hace falta un servidor.
Por confirmar con el local: hora de cierre de la cocina por la noche (la web solo dice «a partir de las 19:00»), precios, postres y alérgenos.

## Imágenes

Las fotos del local y de los ingredientes son las de burguercomic.com, ampliadas con IA (Real-ESRGAN) y sin cambiar lo que se ve.
Los platos son dibujos hechos por código en `js/dibujos.js`.

## Vídeo

`video-comic.mp4`: demostración vertical de 1 min 18 s. Los pedidos por la web salen como extra opcional.
