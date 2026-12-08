# Now Playing: widget para StreamElements Media Request

*[English below](#now-playing-streamelements-media-request-widget)*

![Los 15 estilos del widget Now Playing](preview.png)

Muestra en tu stream la canción que está sonando en el **Media Request** de StreamElements: portada, título, artista, quién la pidió, la siguiente canción y una barra de progreso con el tiempo. Tiene 15 estilos y avisos animados, y responde a comandos del chat.

Hecho por [t1mk1ll3r4ll](https://twitch.tv/t1mk1ll3r4ll).

☕ El widget es gratis. Si te sirve y quieres apoyarme, puedes invitarme un café en Ko-fi:

<a href="https://ko-fi.com/t1mk1ll3r4ll"><img src="images/kofi.png" alt="Invítame un café en Ko-fi" width="220"></a>

## Antes de empezar

- **Funciona solo con StreamElements.** Lee la información del Media Request de StreamElements, así que no sirve en Streamlabs ni en otras plataformas.
- **No reproduce música.** El widget de **Media Request** de StreamElements es el que reproduce las canciones y maneja la cola, `!sr`, `!skip` y el volumen. Este widget solo muestra la información. Necesitas los dos en el mismo overlay.
- **No necesitas tokens ni llaves.** El widget detecta tu canal solo.

## Instalación

### Opción A: con el link para instalar

1. Abre **[este link](https://overlays.batary.dev/share/cmxe47zd10003lc06kwiszjes)**.
2. Haz clic en **Sign in with StreamElements** e inicia sesión con tu cuenta. Hay que iniciar sesión desde esa página para que el overlay se agregue a tu cuenta.
3. Se agrega el overlay **"Now playing v1.0 w/Media Request"**, que ya trae los dos widgets: Now Playing y Media Request. Si prefieres usar tu propio overlay, copia el widget "Now Playing" a ese overlay.
4. Configúralo desde el panel de la izquierda (ver [Ajustes](#ajustes)).

> El link usa [overlays.batary.dev](https://overlays.batary.dev/), una herramienta de la comunidad para compartir overlays de StreamElements. No es de StreamElements; su código es público en [github.com/sgbj/streamelements-overlays](https://github.com/sgbj/streamelements-overlays), por si quieres ver cómo funciona. Al iniciar sesión, le das permiso para ver y crear overlays en tu cuenta (eso es lo que necesita para agregarte el overlay). Si no quieres iniciar sesión ahí, usa la opción B.

### Opción B: instalación manual (pegando los archivos)

No necesitas iniciar sesión en ninguna página externa. Funciona con cualquier canal (Twitch, YouTube o Kick).

**1. Descarga los archivos.** En la [página del repositorio en GitHub](https://github.com/AlexisDguezR/now-playing-widget), haz clic en **Code → Download ZIP** y descomprímelo. Solo necesitas cuatro archivos: `HTML.html`, `CSS.css`, `JS.js` y `FIELDS.json`.

**2. Abre tu overlay.** En el dashboard de StreamElements, entra a **Streaming tools → Overlays**. Abre el overlay donde lo quieres con **Edit**, o crea uno nuevo de 1920 × 1080.

**3. Agrega el Media Request.** Si tu overlay todavía no tiene el widget de **Media Request** de StreamElements, agrégalo con **Add Widget**. Es el que reproduce la música; sin él, este widget no tiene nada que mostrar.

**4. Agrega un Custom Widget.** Ve a **Add Widget → Static/Custom → Custom Widget**. Con el widget seleccionado, haz clic en **Open Editor** en el panel de la izquierda.

**5. Pega los archivos.** Abre cada archivo con un editor de texto (Bloc de notas, TextEdit en modo texto, VS Code…), copia **todo** su contenido y pégalo en la pestaña del mismo nombre, borrando lo que traiga:

| Archivo | Pestaña |
|---|---|
| `HTML.html` | HTML |
| `CSS.css` | CSS |
| `JS.js` | JS |
| `FIELDS.json` | Fields |

Haz clic en **Done**. Si el editor marca avisos en el CSS por los `{{campo}}`, no pasa nada: son los ajustes del panel y StreamElements los reemplaza.

**6. Acomódalo.** Arrastra el widget a donde lo quieras y ajusta el tamaño de su caja (ver [Tamaño de la caja](#tamaño-de-la-caja)). Elige el estilo y los colores en el panel de la izquierda.

**7. Guarda** el overlay con **Save**.

**8. Ponlo en OBS.** Si el overlay todavía no está en OBS, copia su link con el ícono de cadena (arriba a la derecha del editor) y agrégalo en OBS como **Browser Source** de 1920 × 1080. Ese link es **privado**: tiene tu token, no lo compartas.

**9. Pruébalo** pidiendo una canción con `!sr`.

> **Para actualizar:** repite el paso 5 con los archivos nuevos. Si cambias el `FIELDS.json`, tus ajustes regresan a los valores por defecto, así que anótalos antes.

### Tamaño de la caja

Lo que se salga de la caja del widget en el editor de StreamElements no se ve. Si el brillo, la sombra o la parte de abajo se ven cortados, arrastra las esquinas de la caja para hacerla más grande. Una buena medida es unos 40 px más ancha que el ajuste **Width** y unos 300 px de alto.

## Estilos (Layout)

| Estilo | Vista |
|---|---|
| **Card**<br>Tarjeta horizontal con portada. | <img src="images/styles/card.png" width="380" alt="Card"> |
| **Compact bar**<br>Barra delgada con portada chica. | <img src="images/styles/compact.png" width="380" alt="Compact bar"> |
| **Album cover**<br>Portada grande arriba y texto abajo. | <img src="images/styles/vertical.png" width="260" alt="Album cover"> |
| **Vinyl**<br>La portada gira como un disco. | <img src="images/styles/vinyl.png" width="380" alt="Vinyl"> |
| **Sleeve + vinyl**<br>Portada como funda con el disco saliendo a medias, girando. Sin fondo. | <img src="images/styles/sleeve.png" width="380" alt="Sleeve + vinyl"> |
| **Neon sign**<br>Letrero de neón con malla metálica, tubo brillante, rayo y parpadeo opcional. | <img src="images/styles/neon.png" width="380" alt="Neon sign"> |
| **Neon sign (hanging)**<br>Letrero de neón colgado de dos cables: cae, se balancea y se enciende. | <img src="images/styles/neonhang.png" width="380" alt="Neon sign (hanging)"> |
| **Cassette**<br>Cinta con etiqueta de papel. La cinta pasa de una bobina a la otra mientras avanza la canción. | <img src="images/styles/cassette.png" width="380" alt="Cassette"> |
| **LCD screen**<br>Pantalla verde de estéreo de coche, con scanlines y ecualizador. | <img src="images/styles/lcd.png" width="380" alt="LCD screen"> |
| **Ticker**<br>Una sola línea, para la parte de abajo de la pantalla. | <img src="images/styles/ticker.png" width="380" alt="Ticker"> |
| **VHS**<br>Pantalla azul de videocasetera, con separación de color y contador. | <img src="images/styles/vhs.png" width="380" alt="VHS"> |
| **Terminal**<br>Ventana de consola: el título se escribe letra por letra y la barra es de texto `[####....]`. | <img src="images/styles/terminal.png" width="380" alt="Terminal"> |
| **Pixel arcade**<br>Caja de pixeles con una barra de vida que pasa de verde a amarillo y a rojo. | <img src="images/styles/arcade.png" width="380" alt="Pixel arcade"> |
| **Synthwave**<br>Sol, cuadrícula en movimiento y título cromado. | <img src="images/styles/synthwave.png" width="380" alt="Synthwave"> |
| **Frosted glass**<br>Portada borrosa de fondo y tarjeta translúcida, o un vidrio transparente. | <img src="images/styles/glass.png" width="380" alt="Frosted glass"> |

## Funciones

- **Portada en HD.** Usa la miniatura de YouTube en alta calidad cuando existe. También puede buscar la portada del álbum en iTunes.
- **Siguiente canción.** Opcional: muestra "Up next" con la siguiente canción de la cola.
- **Mostrar siempre o solo a ratos.** En modo *pop up*, el widget aparece al empezar cada canción, a la mitad de las canciones largas y unos segundos antes del final con "PLAYING NEXT". Después se esconde.
- **Avisos**, cada uno con su switch, su texto y su duración:
  - **Skipped:** la canción saltada aparece tachada.
  - **Added to queue:** alguien agregó una canción.
  - **Volume:** un mod cambió el volumen con `!volume 50`.
  - **Skip votes:** cuántos votos de skip lleva la canción.
- **Comandos del chat.** `!nowplaying` o `!np` hacen aparecer el widget si está escondido, y `!next` muestra la siguiente canción. Puedes elegir quién lo puede usar y el cooldown. Todos los comandos aceptan alias separados por comas, por ejemplo `!skip, !saltar`.
- **Animaciones.** Se configuran por separado:
  - la **entrada** (Slide, Fade, Bounce, Zoom, Flip, Drop & swing);
  - la **salida**;
  - el **cambio de contenido**: Fade, Slide o salir y volver a entrar. La tarjeta crece o se encoge suavemente cuando cambia de tamaño.
- **Textos largos.** Si el título no cabe, se desplaza solo (marquee). También se puede cortar con "…".
- **Todo se traduce.** Puedes cambiar "NOW PLAYING", "Requested by", "Up next", los textos de los avisos y los comandos.

## Comandos del chat

Los comandos se configuran en el grupo **Chat commands** del panel. Cada campo acepta **varios alias separados por comas**: así puedes usar comandos en tu idioma o los mismos alias que ya tienes en StreamElements. No importan las mayúsculas ni los espacios.

| Comando | Por defecto | Quién | Qué hace | Ejemplo con alias |
|---|---|---|---|---|
| Now playing | `!nowplaying, !np` | Todos o solo mods (configurable), con cooldown para viewers | Hace aparecer el widget si está escondido (modo *pop up*) | `!nowplaying, !np, !cancion, !ahora` |
| Next | `!next` | Igual que Now playing (comparten el ajuste de quién y el cooldown) | Muestra "PLAYING NEXT" con la siguiente canción de la cola por unos segundos y luego regresa | `!next, !siguiente, !proxima` |
| Skip | `!skip` | Mods y tú | Ayuda a detectar que la canción se saltó, para el aviso **Skipped** | `!skip, !saltar, !siguiente` |
| Volume | `!volume, !vol` | Mods y tú | Muestra el aviso **Volume** con el número (0 a 100) | `!volume, !vol, !volumen` |

Estos comandos no reemplazan a los de StreamElements: `!sr`, `!skip`, `!volume` y `!next` los sigue manejando el Media Request (por ejemplo, StreamElements sigue respondiendo en el chat). El widget solo los "escucha" en el chat para mostrar los avisos.

## Canciones pedidas (`!sr`) y playlist de respaldo

StreamElements manda menos información de las canciones de la **playlist de respaldo** (backup playlist) que de las que pide el chat con `!sr`:

| | Pedidas con `!sr` | Playlist de respaldo |
|---|---|---|
| Título, artista y portada | Sí | Sí |
| "Requested by" | Sí | No (no tienen quién las pidió) |
| Duración, barra y tiempo | Sí | Solo si el widget encuentra la canción en iTunes |
| Aparecen como "Up next" | Sí | No: no están en la cola pública |
| "PLAYING NEXT" antes de que termine la canción | Sí, si la siguiente canción es una pedida con `!sr` | No |
| Aviso "Added to queue" | Sí | No |

El "PLAYING NEXT" y la aparición a la mitad de la canción también necesitan saber la duración de la canción que está sonando.

## Ajustes

El panel de la izquierda está ordenado así:

1. **Layout:** estilo, ancho, tamaño del título, esquinas, fuente y sombra. En **Other Google Font** puedes escribir cualquier fuente de Google Fonts que no esté en la lista, por ejemplo `Tilt Neon`.
2. **Art:** forma de la portada (cuadrada, redondeada o circular), origen (YouTube o iTunes) y zoom.
3. **Text:** marquee y textos editables.
4. **Colors:** fondo, título, artista y barra.
5. **Show / hide:** qué partes mostrar y el formato del tiempo.
6. **Visibility:** siempre visible o *pop up*, y en qué momentos aparece.
7. **Animation:** entrada, salida, cambio de contenido y velocidades.
8. **Notices:** los avisos.
9. **Chat commands:** comandos, alias, quién los puede usar y el cooldown.
10. **Only for: …:** ajustes que solo aplican a un estilo, como los colores del neón o de la pantalla LCD.
11. **Advanced:** separar "Artista - Canción" del título y cada cuántos segundos revisa la canción.

## Limitaciones

- **El tiempo es aproximado.** StreamElements no informa en qué segundo va la canción. El widget calcula desde que empezó y lo corrige con el historial. Si pausas la canción, el tiempo se desfasa hasta la siguiente.
- **Playlist de respaldo (backup playlist).** Sus canciones no traen duración ni quién la pidió. El widget busca la duración en iTunes. Si no la encuentra, oculta la barra y el tiempo para esa canción. Estas canciones tampoco aparecen como "Up next".
- **El artista** sale del título (`Artista - Canción`) o del nombre del canal de YouTube, sin "- Topic" ni "VEVO", porque YouTube no tiene un campo de artista.
- **Volumen:** el widget muestra el número que escribió el mod, pero no puede confirmar el volumen real del reproductor.
- **Alias de StreamElements:** el widget no conoce los alias que configuraste en StreamElements. Escríbelos también en los campos de comandos.
- **Vidrio transparente:** OBS no permite difuminar lo que está detrás de una fuente. La opción transparente es un vidrio con tinte, sin difuminar.

## Privacidad

El widget solo consulta información pública: la canción actual, la cola pública y el historial de tu Media Request en StreamElements, además del buscador público de iTunes. No pide ni guarda tokens o contraseñas.

## Hecho con IA

Este widget se hizo con ayuda de inteligencia artificial: el código (HTML, CSS, JS y Fields), este README y el script que genera las imágenes de ejemplo se escribieron con **Claude** (Claude Code, de Anthropic), a partir de las ideas, pruebas y decisiones de t1mk1ll3r4ll. Las imágenes no son generadas por IA: son capturas del widget real.

## Licencia

[MIT](LICENSE): puedes usarlo, modificarlo y compartirlo, incluso en proyectos comerciales, siempre que conserves el aviso de copyright y la licencia.

Las portadas de álbumes que aparecen en las imágenes de ejemplo pertenecen a sus respectivos dueños y no están cubiertas por esta licencia.

---

# Now Playing: StreamElements Media Request widget

![The 15 styles of the Now Playing widget](preview.png)

Shows the song playing in your StreamElements **Media Request** on stream: cover art, title, artist, who requested it, the next song and a progress bar with time. It has 15 styles and animated notices, and it responds to chat commands.

Made by [t1mk1ll3r4ll](https://twitch.tv/t1mk1ll3r4ll).

☕ The widget is free. If it helps you and you'd like to support me, you can buy me a coffee on Ko-fi:

<a href="https://ko-fi.com/t1mk1ll3r4ll"><img src="images/kofi.png" alt="Buy me a coffee on Ko-fi" width="220"></a>

## Before you start

- **StreamElements only.** It reads StreamElements' Media Request, so it won't work on Streamlabs or other platforms.
- **It doesn't play music.** StreamElements' **Media Request** widget plays the songs and handles the queue, `!sr`, `!skip` and volume. This widget only shows the info. You need both in the same overlay.
- **No tokens or API keys.** The widget finds your channel on its own.

## Install

### Option A: install link

1. Open **[this link](https://overlays.batary.dev/share/cmxe47zd10003lc06kwiszjes)**.
2. Click **Sign in with StreamElements** and sign in with your account. You need to sign in on that page so the overlay is added to your account.
3. You get the **"Now playing v1.0 w/Media Request"** overlay, which already has both widgets: Now Playing and Media Request. If you'd rather use your own overlay, copy the "Now Playing" widget into it.
4. Set it up from the left panel (see [Settings](#settings)).

> The link uses [overlays.batary.dev](https://overlays.batary.dev/), a community tool for sharing StreamElements overlays. It isn't made by StreamElements; its code is public at [github.com/sgbj/streamelements-overlays](https://github.com/sgbj/streamelements-overlays) if you want to see how it works. Signing in gives it permission to read and create overlays in your account, which it needs to add the overlay for you. If you'd rather not sign in there, use option B.

### Option B: manual install (paste the files)

You don't need to sign in to any outside site. Works with any channel (Twitch, YouTube or Kick).

**1. Download the files.** On the [repository's GitHub page](https://github.com/AlexisDguezR/now-playing-widget), click **Code → Download ZIP** and unzip it. You only need four files: `HTML.html`, `CSS.css`, `JS.js` and `FIELDS.json`.

**2. Open your overlay.** In the StreamElements dashboard, go to **Streaming tools → Overlays**. Open the overlay you want with **Edit**, or create a new 1920 × 1080 one.

**3. Add Media Request.** If your overlay doesn't have StreamElements' **Media Request** widget yet, add it with **Add Widget**. It's the one that plays the music; without it, this widget has nothing to show.

**4. Add a Custom Widget.** Go to **Add Widget → Static/Custom → Custom Widget**. With the widget selected, click **Open Editor** in the left panel.

**5. Paste the files.** Open each file in a text editor (Notepad, TextEdit in plain-text mode, VS Code…), copy **all** of it and paste it into the tab with the same name, replacing what's there:

| File | Tab |
|---|---|
| `HTML.html` | HTML |
| `CSS.css` | CSS |
| `JS.js` | JS |
| `FIELDS.json` | Fields |

Click **Done**. If the editor flags warnings in the CSS because of the `{{field}}` placeholders, that's fine: those are the panel settings, and StreamElements fills them in.

**6. Place it.** Drag the widget where you want it and resize its box (see [Box size](#box-size)). Pick the style and colors in the left panel.

**7. Save** the overlay with **Save**.

**8. Add it to OBS.** If the overlay isn't in OBS yet, copy its link with the chain icon (top right of the editor) and add it to OBS as a 1920 × 1080 **Browser Source**. That link is **private**: it contains your token, so don't share it.

**9. Test it** by requesting a song with `!sr`.

> **To update:** repeat step 5 with the new files. If you change `FIELDS.json`, your settings reset to the defaults, so write them down first.

### Box size

Anything outside the widget's box in the StreamElements editor is cut off. If the glow, the shadow or the bottom look cut, drag the box corners to make it bigger. A good size is about 40 px wider than the **Width** setting and about 300 px tall.

## Styles (Layout)

| Style | Preview |
|---|---|
| **Card**<br>Horizontal card with cover art. | <img src="images/styles/card.png" width="380" alt="Card"> |
| **Compact bar**<br>Slim bar with small art. | <img src="images/styles/compact.png" width="380" alt="Compact bar"> |
| **Album cover**<br>Big art on top, text below. | <img src="images/styles/vertical.png" width="260" alt="Album cover"> |
| **Vinyl**<br>The art spins like a record. | <img src="images/styles/vinyl.png" width="380" alt="Vinyl"> |
| **Sleeve + vinyl**<br>The art as a sleeve with a spinning record half out. No background. | <img src="images/styles/sleeve.png" width="380" alt="Sleeve + vinyl"> |
| **Neon sign**<br>Neon sign with metal mesh, a glowing tube, a bolt and optional flicker. | <img src="images/styles/neon.png" width="380" alt="Neon sign"> |
| **Neon sign (hanging)**<br>Neon sign hanging from two cables: it drops, swings and lights up. | <img src="images/styles/neonhang.png" width="380" alt="Neon sign (hanging)"> |
| **Cassette**<br>Tape with a paper label. The tape moves from one reel to the other as the song plays. | <img src="images/styles/cassette.png" width="380" alt="Cassette"> |
| **LCD screen**<br>Green car-stereo display with scanlines and an equalizer. | <img src="images/styles/lcd.png" width="380" alt="LCD screen"> |
| **Ticker**<br>A single line for the bottom of the screen. | <img src="images/styles/ticker.png" width="380" alt="Ticker"> |
| **VHS**<br>Blue VCR screen with color split and a tape counter. | <img src="images/styles/vhs.png" width="380" alt="VHS"> |
| **Terminal**<br>Console window: the title is typed letter by letter and the bar is text `[####....]`. | <img src="images/styles/terminal.png" width="380" alt="Terminal"> |
| **Pixel arcade**<br>Pixel box with a health bar that goes from green to yellow to red. | <img src="images/styles/arcade.png" width="380" alt="Pixel arcade"> |
| **Synthwave**<br>Sun, moving grid and a chrome title. | <img src="images/styles/synthwave.png" width="380" alt="Synthwave"> |
| **Frosted glass**<br>Blurred cover in the background with a translucent card, or a see-through pane. | <img src="images/styles/glass.png" width="380" alt="Frosted glass"> |

## Features

- **HD cover art.** Uses the high-quality YouTube thumbnail when there is one. It can also look up the album cover on iTunes.
- **Next song.** Optional "Up next" line with the next song in the queue.
- **Always on or pop-up.** In pop-up mode the widget shows up when a song starts, halfway through long songs, and a few seconds before the end with "PLAYING NEXT". Then it hides.
- **Notices**, each with its own switch, text and duration:
  - **Skipped:** the skipped song shows crossed out.
  - **Added to queue:** someone added a song.
  - **Volume:** a mod changed the volume with `!volume 50`.
  - **Skip votes:** how many skip votes the song has.
- **Chat commands.** `!nowplaying` or `!np` brings the widget up when it's hidden, and `!next` shows the next song. You choose who can use it and the cooldown. Every command takes aliases separated by commas, for example `!skip, !saltar`.
- **Animations.** Each is set separately:
  - the **entrance** (Slide, Fade, Bounce, Zoom, Flip, Drop & swing);
  - the **exit**;
  - the **content change**: Fade, Slide, or leave and come back in. The card grows or shrinks smoothly when its size changes.
- **Long text.** Titles that don't fit scroll on their own (marquee), or can be cut with "…".
- **Fully translatable.** You can change "NOW PLAYING", "Requested by", "Up next", the notice texts and the commands.

## Chat commands

Commands are set in the **Chat commands** group of the panel. Each field takes **several aliases separated by commas**, so you can use commands in your language or the same aliases you already have in StreamElements. Case and spaces don't matter.

| Command | Default | Who | What it does | Example with aliases |
|---|---|---|---|---|
| Now playing | `!nowplaying, !np` | Everyone or mods only (configurable), with a cooldown for viewers | Brings the widget up when it's hidden (pop-up mode) | `!nowplaying, !np, !song, !current` |
| Next | `!next` | Same as Now playing (they share the who and cooldown settings) | Shows "PLAYING NEXT" with the next song in the queue for a few seconds, then goes back | `!next, !upnext, !nextsong` |
| Skip | `!skip` | Mods and you | Helps detect that the song was skipped, for the **Skipped** notice | `!skip, !next` |
| Volume | `!volume, !vol` | Mods and you | Shows the **Volume** notice with the number (0 to 100) | `!volume, !vol, !v` |

These commands don't replace StreamElements' own: `!sr`, `!skip`, `!volume` and `!next` are still handled by Media Request (for example, StreamElements still replies in chat). The widget only "listens" for them in chat to show the notices.

## Requested songs (`!sr`) and the backup playlist

StreamElements sends less info for **backup playlist** songs than for songs chat requests with `!sr`:

| | Requested with `!sr` | Backup playlist |
|---|---|---|
| Title, artist and art | Yes | Yes |
| "Requested by" | Yes | No (nobody requested them) |
| Duration, bar and time | Yes | Only if the widget finds the song on iTunes |
| Show up as "Up next" | Yes | No: they aren't in the public queue |
| "PLAYING NEXT" before the song ends | Yes, if the next song was requested with `!sr` | No |
| "Added to queue" notice | Yes | No |

"PLAYING NEXT" and the halfway pop-up also need to know the length of the song that's playing.

## Settings

The left panel is grouped like this:

1. **Layout:** style, width, title size, corners, font and shadow. In **Other Google Font** you can type any Google Font that isn't in the list, for example `Tilt Neon`.
2. **Art:** shape (square, rounded or circle), source (YouTube or iTunes) and zoom.
3. **Text:** marquee and editable texts.
4. **Colors:** background, title, artist and bar.
5. **Show / hide:** which parts to show and the time format.
6. **Visibility:** always on or pop-up, and when it pops up.
7. **Animation:** entrance, exit, content change and speeds.
8. **Notices:** the notices.
9. **Chat commands:** commands, aliases, who can use them and the cooldown.
10. **Only for: …:** settings for one style only, like the neon or LCD colors.
11. **Advanced:** splitting "Artist - Song" titles and how often it checks the song.

## Limitations

- **The time is an estimate.** StreamElements doesn't report the playback position. The widget counts from when the song started and corrects it with the song history. If you pause, the time drifts until the next song.
- **Backup playlist.** Its songs come without a duration or requester. The widget looks up the duration on iTunes. If it can't find it, it hides the bar and time for that song. These songs also don't show up as "Up next".
- **The artist** comes from the title (`Artist - Song`) or the YouTube channel name, without "- Topic" or "VEVO", because YouTube has no artist field.
- **Volume:** the widget shows the number the mod typed, but it can't confirm the player's real volume.
- **StreamElements aliases:** the widget doesn't know the aliases you set up in StreamElements. Type them in the command fields too.
- **See-through glass:** OBS can't blur what's behind a source. The see-through option is a tinted pane without blur.

## Privacy

The widget only reads public info: the current song, the public queue and the history of your StreamElements Media Request, plus iTunes' public search. It doesn't ask for or store tokens or passwords.

## Made with AI

This widget was made with the help of artificial intelligence: the code (HTML, CSS, JS and Fields), this README and the script that makes the preview images were written with **Claude** (Claude Code, by Anthropic), based on t1mk1ll3r4ll's ideas, testing and decisions. The images aren't AI-generated: they're screenshots of the real widget.

## License

[MIT](LICENSE): you can use, change and share it, even commercially, as long as you keep the copyright notice and the license.

The album covers in the preview images belong to their respective owners and aren't covered by this license.
