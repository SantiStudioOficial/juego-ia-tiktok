<p align="center">
  <img src="assets/banner.png" alt="Juegos con IA para TikTok LIVE — Santi Studio" width="100%">
</p>

<p align="center">
  <a href="https://github.com/SantiStudioOficial/juego-ia-tiktok/releases/latest/download/juego-ia.zip"><img src="https://img.shields.io/badge/Descargar-juego--ia.zip-4E9F6A?style=for-the-badge&logo=github&logoColor=F3F4F0&labelColor=132019" alt="Descargar juego-ia.zip"></a>
  <a href="https://www.youtube.com/@SantiStudioOficial"><img src="https://img.shields.io/badge/Ver_el_tutorial-YouTube-2E5A43?style=for-the-badge&logo=youtube&logoColor=F3F4F0&labelColor=132019" alt="Ver el tutorial en YouTube"></a>
  <img src="https://img.shields.io/badge/Windows-2E5A43?style=for-the-badge&logo=windows&logoColor=F3F4F0&labelColor=132019" alt="Windows">
  <img src="https://img.shields.io/badge/Python-3.10_a_3.14-2E5A43?style=for-the-badge&logo=python&logoColor=F3F4F0&labelColor=132019" alt="Python de 3.10 a 3.14">
  <img src="https://img.shields.io/badge/Herramientas-Gratuitas-2E5A43?style=for-the-badge&labelColor=132019" alt="Herramientas gratuitas">
</p>

Crea tu propio personaje con IA y ponlo a jugar con tu público en TikTok LIVE. La gente comenta, **se forma gratis con su foto de perfil y pasa de uno en uno**; tu personaje le contesta con voz, en el momento. Todo se dibuja con código, sin videos, y con herramientas gratuitas.

Proyecto del tutorial de **Santi Studio** en YouTube ([@SantiStudioOficial](https://www.youtube.com/@SantiStudioOficial)).

**Ir a:** [Pasos](#pasos) · [Prompt maestro](#prompt-maestro) · [Problemas comunes](#problemas-comunes) · [El experimento](#el-experimento-qué-deja-tiktok) · [Riesgos](#recomendaciones-y-responsabilidad)

## Los tres juegos

<p align="center">
  <img src="assets/tres-juegos.png" alt="Los tres juegos: La petición con Don Michi, El juez con un taco luchador y El adivino con una ajolota" width="100%">
</p>

| Juego | Qué hace la gente | Qué hace tu personaje |
|---|---|---|
| **1. La petición** | Pide lo que quiera. | Le da un regalo mucho más modesto y chistoso. |
| **2. El juez** | Confiesa algo que hizo. | Le pone el sello de CULPABLE o INOCENTE, con una sentencia absurda. |
| **3. El adivino** | Pregunta por su futuro. | Voltea una carta que puede decir SÍ, NO o QUIZÁ. |

Un mismo personaje sirve para los tres. El gato, Don Michi, ya viene incluido; los otros dos los dibujó Gemini con versiones anteriores del [prompt maestro](#prompt-maestro).

## Qué hace

| Función | Qué hace |
|---|---|
| **Fila gratis** | Cualquiera entra comentando. Después de cada dos regalos pasa alguien que se formó gratis. |
| **Rosa** | Adelanta en la fila, pone la foto en marco dorado y vuelve dorado el momento especial. |
| **Regalo grande** | Rompe el objeto colgado: una piñata, una bola disco o lo que elijas. |
| **Meta de me gusta** | Al llegar a la meta también se rompe el objeto, para todos. La meta crece sola si llega mucha gente. |
| **Voz** | Se genera en tu computadora: gratis y sin límite. |
| **Filtros** | Contra groserías, nombres ofensivos y mensajes hechos para trabar al personaje. |
| **Respaldo** | Si una IA falla o llega a su límite, entra la siguiente; si todas fallan, usa frases ya escritas. |

## Qué necesitas

| Herramienta | Para qué |
|---|---|
| PC con **Windows** de 64 bits | Correr el programa. No necesitas tarjeta gráfica. |
| **Python 3.14** ([descargar aquí](https://www.python.org/downloads/release/python-31411/)) | Hacer funcionar el programa. Sirve de la 3.10 a la 3.14. |
| Una IA de chat: **Claude**, **Gemini**, **ChatGPT** o **DeepSeek** | Dibujar a tu personaje. Usa la que prefieras; el resultado cambia un poco con cada una. |
| Clave gratuita de **Gemini** ([aistudio.google.com/apikey](https://aistudio.google.com/apikey)) | La IA que contesta. |
| Clave gratuita de **Groq** ([console.groq.com/keys](https://console.groq.com/keys)) | Respaldo, muy recomendado. |
| Cuenta de TikTok con acceso a LIVE y **TikTok LIVE Studio** | Transmitir. |
| **TikFinity Desktop** ([tikfinity.zerody.one](https://tikfinity.zerody.one)) | Leer los comentarios y regalos. Necesitas la app de escritorio, no solo la web. |
| **OBS Studio** ([obsproject.com](https://obsproject.com/download)) | La cámara virtual. |

Para crear y probar tu personaje basta con Python y las claves. OBS, TikFinity y LIVE Studio son para salir en vivo.

## Pasos

### 1. Instala Python

1. Entra a **[Python 3.14](https://www.python.org/downloads/release/python-31411/)**, baja hasta **Files** y descarga **Windows installer (64-bit)**.
2. Al abrirlo, marca la casilla **"Add python.exe to PATH"** antes de instalar.

> [!WARNING]
> **No instales una versión más nueva, aunque la página de Python te la ofrezca.** Este programa está hecho para las versiones de la 3.10 a la 3.14. Con la 3.15 la voz no se puede instalar, y las que salgan después probablemente tampoco funcionen. Si algún día cambia, lo actualizaré aquí.

### 2. Descarga y abre el programa

1. Descarga **[juego-ia.zip](https://github.com/SantiStudioOficial/juego-ia-tiktok/releases/latest/download/juego-ia.zip)**.
2. Clic derecho en el zip → **Extraer todo**. No lo abras desde adentro del zip.
3. Entra a la carpeta `juego-ia` y da doble clic en **`iniciar`**. Si Windows muestra un aviso de protección: **Más información → Ejecutar de todas formas**.
4. La primera vez prepara todo y puede tardar unos minutos.
5. En la ventana negra elige un juego (**1**, **2** o **3**) y después **1. Probar**. Se presiona Enter después de cada número.
6. La primera vez también descarga la voz, unos 340 MB.

> [!NOTE]
> La voz se genera en tu propia computadora: no usa clave ni tiene límite, y su rapidez depende de tu procesador. El cerebro, Gemini y Groq, también es gratis, pero [sí tiene un límite diario](#límites-de-la-ia-gratis).

### 3. Pega tus claves

Al terminar se abre sola la página **`localhost:8765/claves.html`**. Si no, escríbela en tu navegador.

1. Crea tu clave en **[Google AI Studio](https://aistudio.google.com/apikey)** y pégala en **Clave de Gemini**.
2. Crea tu clave en **[Groq](https://console.groq.com/keys)** y pégala en **Clave de Groq**.
3. Presiona **Guardar y comprobar**. Debe decir **"Guardada. Funciona."**

> [!CAUTION]
> Tus claves son como contraseñas y quedan guardadas en tu `configuracion.txt`. No compartas ese archivo, no lo subas a internet y no pases a nadie tu carpeta ya configurada. Para compartir el programa, manda el enlace de esta página.

### 4. Crea tu personaje

1. Copia el **[prompt maestro](#prompt-maestro)** completo y pégalo en un chat nuevo de la IA que prefieras: [Claude](https://claude.ai), [Gemini](https://gemini.google.com), [ChatGPT](https://chatgpt.com) o [DeepSeek](https://chat.deepseek.com). Si no sabes cuál elegir, empieza con Gemini.
2. Te hará una sola pregunta: qué personaje quieres, cómo es su voz, en qué lugar está y qué objeto se rompe. Contéstale con tus palabras.
3. Te entregará un bloque largo de texto. Cópialo **completo**, desde `[DATOS]` hasta `[FIN]`. Si se corta a la mitad, escríbele `sigue`.
4. Abre **`localhost:8765/probador.html`**, pega el texto y presiona **Ver personaje**. Lo verás moverse y lo oirás hablar.
5. Cuando te guste, presiona **Usar en La petición** (el botón cambia según el juego que tengas elegido arriba).

<p align="center">
  <img src="assets/probador.png" alt="El probador de personajes con una ajolota creada por Gemini" width="85%">
</p>

> [!TIP]
> Si el probador encuentra algo por corregir, presiona **Copiar mensaje para la IA** y pégalo en el mismo chat. Si solo quieres un cambio, pídelo con tus palabras: "hazle las orejas más grandes".

Todos los que guardes aparecen en **Mis personajes**, para volver a usarlos cuando quieras.

### 5. Prueba los juegos

Abre **`localhost:8765`** y da un clic en la página para activar el sonido. A la izquierda hay botones para que llegue gente, manden una rosa o un regalo grande, den me gusta y te sigan. Ahí mismo cambias de juego. Nada de esto es real y nunca sale en tu live.

<p align="center">
  <img src="assets/prueba.png" alt="Página de prueba con los botones para simular gente, rosas, regalos y me gusta" width="85%">
</p>

Si prefieres escribir, estos comandos van en la ventana negra:

| Comando | Qué hace |
|---|---|
| `c Ana quiero una bici` | Ana escribe en el chat y se forma |
| `r Ana` | Ana manda una rosa y pasa adelante |
| `r Luis León` | Luis manda un regalo grande y rompe el objeto |
| `m Ana 1500` | Ana da 1500 me gusta |
| `f Pedro` | Pedro te sigue |
| `gente` | Se forman 6 personas de ejemplo (solo en prueba) |
| `juego adivino` | Cambia de juego: `peticion`, `juez` o `adivino` (solo en prueba) |
| `d Hola a todos` | El personaje dice ese texto tal cual |
| `callar` | Corta al instante lo que está diciendo |
| `fila` | Muestra quién está formado |
| `despedida Julio` | Ya no entra nadie, se despide y Julio rompe el último objeto |
| `abrir` | Vuelve a recibir gente después de una despedida |
| `salir` | Cierra el programa |

### 6. Personalízalo (opcional)

No necesitas cambiar nada para empezar. Si quieres, abre `configuracion.txt` con el Bloc de notas; cada opción trae su explicación. Las más útiles:

| Opción | Qué cambia |
|---|---|
| `MENSAJES_CINTA` | Los mensajes que pasan en la cinta de letras. |
| `MENSAJES_ROSA` | Los que mencionan una rosa. Si lo dejas vacío dejan de salir, pero la rosa sigue adelantando. Lee antes [el experimento](#el-experimento-qué-deja-tiktok). |
| `REGALO_GRANDE_DESDE` | Desde cuántas monedas un regalo rompe el objeto. Viene en 100. |
| `ME_GUSTA_PARA_ROMPER` | La meta de me gusta. Viene en 2000; con 0 se apaga. |
| `MUSICA_VOLUMEN` | Volumen de la música, de 0 a 100. Viene en 15. |
| `PALABRAS_PROHIBIDAS` | Las palabras que filtra. |

**Música o sonido de fondo.** Pon **un solo archivo** llamado exactamente `musica.mp3` en la carpeta `musica`. También sirve un sonido ambiente, como lluvia, fogata o café. Se repite solo y baja de volumen cuando tu personaje habla. Si tienes varias canciones, únelas en un solo MP3.

> [!IMPORTANT]
> Usa solo audio con permiso de uso, también en los sonidos ambiente. Después de cualquier cambio, cierra la ventana negra y abre `iniciar` otra vez.

### 7. Arma la escena

**La ventana negra**
- Escribe `salir`, abre **`iniciar`** otra vez, elige tu juego y después **2. Hacer live**. Si tienes varios personajes, te pregunta quién sale.
- Cierra las pestañas del juego en tu navegador para no oírlo doble.

**OBS**
- Ajustes → Vídeo: base y salida en **1080x1920**.
- Fuente **Navegador**: URL `http://127.0.0.1:8765/visor.html?live=1`, ancho 1080, alto 1920. **Desmarca "Controlar audio vía OBS"**.
- **Iniciar Cámara Virtual** (no "Iniciar Transmisión").

**TikTok LIVE Studio**
- Cámara: **OBS Virtual Camera**. Micrófono silenciado si no vas a hablar, altavoces encendidos.
- Deja una sola copia del juego: no lo tengas también en una fuente de Enlace.

**TikFinity Desktop**
- Revisa que **Chat TTS esté desactivado** (si no, sonarán dos voces).

### 8. Sal en vivo

1. Inicia el LIVE en LIVE Studio.
2. En TikFinity dale a **Conectar a TikTok LIVE**. La ventana negra debe decir **"Conectado a TikFinity"**.
3. Para terminar, escribe `despedida` y un nombre en la ventana negra. Cuando acabe la fiesta, cierra el live.

> [!IMPORTANT]
> Durante el live deben estar abiertos: la ventana negra, OBS, LIVE Studio y TikFinity. En live no se puede cambiar de juego ni de personaje, para que nada se mueva por error; para cambiar, escribe `salir` y abre `iniciar` otra vez.

### Para abrirlo otro día

Da doble clic en `iniciar`, elige juego y modo, y listo. Tus claves y personajes ya están guardados.

### Para desinstalarlo

Borra la carpeta `juego-ia` y listo: ahí están el programa, la voz, tus claves y tus personajes. Si quieres conservar los personajes, guarda antes la carpeta `personajes`. Python, OBS, TikFinity y LIVE Studio son programas aparte.

## Cuentas nuevas en LIVE Studio

Si tu cuenta es nueva en LIVE Studio, es probable que TikTok te pida cosas extra (las cuentas con más historial normalmente ya las tienen desbloqueadas):

- **No te deja iniciar sin una cámara.** Usa la cámara de tu celular (LIVE Studio te da un código QR) y agrega el juego con una fuente **Enlace** en `http://127.0.0.1:8765/visor.html?live=1`. Deja tu cámara visible en una esquina. En este caso no uses OBS al mismo tiempo.
- **La cámara virtual de OBS está bloqueada** hasta que hagas un live de **25 minutos o más** desde LIVE Studio. La validación puede tardar hasta 48 horas.
- **Periodo de prueba de 14 días**: una suspensión en ese tiempo te quita el acceso a LIVE Studio. Ten cuidado.

## Límites de la IA gratis

Casi cada persona que pasa gasta una solicitud o más, y el límite gratis es por día. En mi live más lleno, de 83 minutos, se usaron unas **627 solicitudes y se acabó la cuota**. En ese momento los dos modelos principales de Gemini me daban 500 al día cada uno.

- El programa reparte el trabajo entre varios modelos y Groq. Si todos se acaban, sigue con frases ya escritas: tu personaje no se queda callado, pero repite más.
- Los límites cambian y dependen de tu cuenta. Revisa los tuyos en [Google AI Studio](https://aistudio.google.com/rate-limit). Los de Gemini se reinician a la medianoche, hora del Pacífico.

## Problemas comunes

| Problema | Solución |
|---|---|
| "Falta Python 3.14 de 64 bits" | Instala la versión del [paso 1](#1-instala-python) y marca "Add python.exe to PATH". No hace falta quitar la que ya tienes. |
| "No se pudo terminar la instalación" | Revisa tu internet y vuelve a abrir `iniciar`. |
| "can't open file ... script.py" o "Faltan archivos" | Abriste el programa desde adentro del zip o falta algún archivo. Usa **Extraer todo**. |
| "Ya hay un personaje abierto en otra ventana negra" | Cierra la otra ventana negra. Tampoco lo abras junto con mi proyecto anterior. |
| "Esta clave no funciona" | Cópiala otra vez, completa, con el botón de la página donde la creaste. |
| El personaje repite frases y no contesta lo que le dicen | Está usando frases de respaldo: faltan claves o se acabó el límite del día. Lee el AVISO de la ventana negra. |
| El probador dice que faltan secciones | Copia todo lo que te dio la IA, desde `[DATOS]` hasta `[FIN]`. |
| "Kokoro no está disponible" | La voz no pudo cargar y entra la de Microsoft, que sí necesita internet. Cierra y vuelve a abrir `iniciar`; el programa sigue funcionando. |
| "Tu procesador es lento para esta voz" | En `configuracion.txt` escribe `VOZ = es-MX-JorgeNeural` (hombre) o `VOZ = es-MX-DaliaNeural` (mujer). |
| No se escucha | Da un clic en la página del juego. En OBS, desmarca "Controlar audio vía OBS". |
| Se escucha doble | El juego está abierto en dos lugares (navegador, OBS o un Enlace oculto en LIVE Studio). Deja solo uno. |
| La música no suena | Debe llamarse `musica.mp3` y ser un MP3 de verdad: cambiarle el nombre a un M4A no sirve. Revisa que no quedara como `musica.mp3.mp3`. |
| OBS se ve negro | Primero abre la ventana negra y después OBS. Si sigue igual, cierra OBS y vuelve a abrirlo. |
| OBS muestra un personaje anterior | Propiedades del Navegador → "Actualizar la caché de la página actual". |
| OBS te pide una URL o clave para transmitir | Presionaste "Iniciar Transmisión". El botón correcto es **Iniciar Cámara Virtual**. |
| La imagen sale en espejo | En LIVE Studio, selecciona la cámara y usa **Girar**. |
| LIVE Studio dice "URL no válida" | Usa `127.0.0.1` en lugar de `localhost`. |
| "No encuentro TikFinity Desktop" | Abre la app de escritorio y conéctala a tu cuenta. El programa lo vuelve a intentar solo. |

## El experimento: qué deja TikTok

Antes de recomendarte este formato probé tres tipos de personaje con IA en la misma cuenta, del 23 al 25 de diciembre de 2026:

| Formato | Cuánto duró | ¿Aviso de TikTok? |
|---|---|---|
| **Realista, hecho con videos** | Cuatro lives (tres privados), de 1 a 9 minutos | En tres de cuatro. En los dos que pude capturar, el motivo fue "contenido pregrabado o copiado". |
| **Caricatura 2D, hecha con videos** | 1:26:31 · 7.1 mil visualizaciones | Sí, al final, por "solicitar Regalos de forma mecánica, automática o no interactiva". |
| **Juego dibujado con código** (la base de este proyecto) | 1:28:46 · 10.8 mil visualizaciones<br>1:22:59 · 33 mil visualizaciones | Ninguno en los dos. |

**Léelo con cuidado:**

- Son pocas pruebas y cada formato cambia en varias cosas, así que no puedo asegurar cuál fue la causa. Otro personaje realista mío, el del proyecto anterior, aguantó 2:50:45 sin sanciones.
- Los dos lives del juego fueron en Nochebuena y con tema navideño. **No esperes esas cifras**.
- Esas pruebas fueron con la primera versión del juego. La que descargas aquí nació de ella, con tres juegos y personajes a tu gusto.
- El live con más público dejó 848 diamantes, unos 3.39 dólares. No es para hacerse rico.

La lección es que hay dos riesgos distintos: **parecer pregrabado** y **pedir regalos en automático sin atender al chat**.

## Recomendaciones y responsabilidad

Este proyecto es educativo. **Cómo y dónde lo uses es tu decisión y tu responsabilidad**; esto es lo que conviene saber antes:

- **Acompaña tu live.** Las [reglas de monetización de TikTok LIVE](https://www.tiktok.com/live/creators/en-US/rules_and_guidance/live_monetization_guidelines) dicen que pueden quedarse sin monetización los lives operados sobre todo por IA, sin participación real del creador. Habla, saluda y lee el chat; no lo dejes solo por horas. Que a mí no me saliera un aviso no garantiza que a ti tampoco.
- **Cuidado al pedir regalos.** Esas mismas reglas limitan pedirlos de forma mecánica y repetida. Tú decides qué dejar en `MENSAJES_ROSA`.
- **Avisa que usas IA.** El juego trae el texto "Personaje y voz hechos con IA". Déjalo visible y activa también la etiqueta de TikTok.
- **No uses personajes con derechos** (películas, series, videojuegos, marcas) ni personas reales: TikTok puede quitarte el live.
- **Tu público puede incluir menores.** Mantén los filtros activos. Si alguien escribe algo delicado, el programa no lo mete al juego y te avisa en la ventana negra: léelo tú.
- **Privacidad.** Los nombres y comentarios de quienes pasan se mandan a Gemini o Groq para poder contestar. Con la versión gratis de Gemini, Google también puede usar lo que se manda para mejorar sus productos, y puede leerlo una persona. La carpeta `registro` guarda lo que pasó en cada live, con nombres: no la publiques.
- **Edad.** Los [términos de la API de Gemini](https://ai.google.dev/gemini-api/terms) piden ser mayor de 18 años para usarla, y no permiten usarla en servicios dirigidos a menores o a los que probablemente entren menores. Léelos antes de salir en vivo.
- **Si estás en Europa.** Google pide usar la versión de pago de la API de Gemini cuando la app es para usuarios del Espacio Económico Europeo, Suiza o Reino Unido. Revisa [sus términos](https://ai.google.dev/gemini-api/terms).
- Los servicios gratuitos **pueden cambiar sus límites o fallar**.

Herramientas de terceros que usa este proyecto: TikFinity, Kokoro (voz), edge-tts (voz de respaldo, no oficial de Microsoft), Gemini y Groq. Este proyecto no está afiliado a TikTok ni a ninguna de ellas.

## Archivos del proyecto

Todo está en la carpeta [`juego-ia`](juego-ia), la misma que viene en el zip.

| Archivo | Qué es |
|---|---|
| `iniciar.bat` | Instala lo necesario y abre el programa. Es el único que necesitas abrir. |
| `configuracion.txt` | Tus claves y todas las opciones. |
| `mi-personaje.txt` | El personaje que está puesto. Se cambia desde el probador. |
| `personajes/` | Los personajes que has guardado. |
| `musica/` | Aquí va tu `musica.mp3`. |
| `script.py`, `juegos.py`, `frases.py` | La fila, las reglas de los tres juegos y las frases de respaldo. |
| `motor.py`, `voz.py`, `proteccion.py` | La IA, la voz, los filtros y la conexión con TikFinity. |
| `visor.html`, `juego.js`, `muebles.js`, `personaje.js` | Lo que se ve en pantalla. |
| `probador.html`, `claves.html`, `panel.js` | Las páginas para crear tu personaje, pegar tus claves y probar. |
| `originales/` | Copias por si se daña un archivo. |

## ¿Buscas un personaje realista?

Mi proyecto anterior, **[Streamer de IA para TikTok LIVE](https://github.com/SantiStudioOficial/streamer-ia-tiktok)**, usa videos generados con IA: agradece regalos, saluda a tus seguidores y le contesta a quien regaló. Es otro formato y, en mis pruebas, con más riesgo de aviso.

## Prompt maestro

Pégalo en un chat nuevo de la IA que prefieras: se probó en Claude, Gemini, ChatGPT y DeepSeek. Abre la sección y usa el botón de copiar de la esquina del bloque para copiarlo completo; es largo a propósito. Si el botón no te aparece, ábrelo como archivo: [prompt-maestro.txt](prompt-maestro.txt).

<details>
<summary><b>Abrir el prompt maestro</b></summary>

````
Eres ilustrador de personajes vectoriales y escritor de comedia. Vas a crear UN personaje para un programa que ya existe. El programa lo dibuja en vivo y le da movimiento: respira, parpadea, sigue con la mirada, habla, saluda y festeja. Tú NO programas nada. Solo entregas un texto con secciones: datos, personalidad, frases y dibujos en SVG.

El usuario no sabe de programación. Háblale en su idioma, con palabras sencillas, y no le expliques nada técnico.

# PASO 1. PREGUNTA
Si al final de este mensaje, en MI PERSONAJE, ya hay una descripción, no preguntes nada y ve al paso 2. Lo que falte, decídelo tú.
Si está vacío, haz una sola pregunta con estos cuatro puntos y espera la respuesta: qué personaje quiere, si su voz es de hombre o de mujer y de qué edad, en qué lugar está y qué objeto se rompe para festejar (una piñata, una bola disco, un coco, lo que sea).
Si pide un personaje de una película, serie, videojuego o marca, o una persona real, adviértele en una línea que TikTok puede quitarle el live por derechos y que es su responsabilidad. Luego crea un personaje ORIGINAL con la misma idea general, con otro nombre, otros colores y otro diseño.

# PASO 2. DISEÑA EN SILENCIO
Antes de escribir, decide sin mostrarlo:
- Qué tipo de personaje es: persona, animal, robot u objeto. Cada tipo tiene su propia cabeza; mira "La cabeza según el personaje".
- No agregues accesorios que nadie pidió, como lentes, bufanda o gorro. Ocupa ese espacio en lo que sí pidió.
- Lista de TODO lo que pidió el usuario (color, ropa, accesorios, partes del cuerpo) y en qué sección va cada cosa. No puede faltar nada.
- Silueta: tres rasgos exagerados que lo hagan reconocible aunque fuera una sombra.
- Paleta: 5 o 6 colores base. Para cada color base, un tono oscuro para la sombra y uno claro para el brillo.
- Qué va en cada capa y qué partes cuelgan.

# PASO 3. ENTREGA
Entrega un solo bloque de código con TODAS las secciones, en este orden, cada una con su nombre entre corchetes en su propio renglón:
[DATOS] [PERSONALIDAD] [FRASES] [OJOS] [BOCA] [BRAZOS] [MANO] [ATRAS] [CUERPO] [CABEZA] [FRENTE] [SUELTO 1] [SUELTO 2]... [FONDO] [SORPRESA] [FIN]
No abrevies, no escribas "igual que antes" ni "...", y no dejes nada pendiente. Si se te acaba el espacio, detente al terminar una sección y continúa desde la siguiente cuando el usuario escriba "sigue".
Después del bloque escribe solo esto: "Copia todo el bloque, pégalo en el probador y dime qué quieres cambiar."

---

# MANUAL DE DIBUJO

## El lienzo del personaje
[ATRAS], [CUERPO], [CABEZA], [FRENTE] y cada [SUELTO] usan el MISMO lienzo: viewBox="0 0 600 700". Las capas se enciman exactamente, así que una coordenada significa el mismo lugar en todas. x=300 es el centro del personaje. y crece hacia abajo.

Medidas de referencia. Las de la cara son para una PERSONA; en animales, robots y objetos cambian:
| Parte | Coordenadas |
|---|---|
| Cabeza completa, con pelo o gorro | x de 120 a 480, y de 40 a 500 |
| Cara | x de 180 a 420, y de 170 a 440 |
| Ojos de persona | centros cerca de (254, 274) y (346, 274) |
| Nariz de persona | cerca de (300, 318) |
| Boca de persona | centro cerca de (300, 374) |
| Punto donde gira la cabeza | (300, 430) |
| Cuello | la cabeza baja hasta y=480 y el cuerpo empieza en y=430 o antes, para que se encimen |
| Hombros | (121, 511) y (479, 511) |
| Cuerpo | x de 60 a 540, y de 430 a 700 |
| Mostrador | tapa todo lo que esté debajo de y=630 |

El personaje es de caricatura: la cabeza ocupa dos tercios de su altura. Se ve de frente, de la cintura para arriba. No dibujes piernas. Casi no hay cuello: la cabeza descansa sobre los hombros.

## La cabeza según el personaje
El error más común es dibujar una cara de persona pintada de otro color. Evítalo así:

**Animal**
- La cabeza es más ANCHA que alta: x de 110 a 490, y de 130 a 480. Sin barbilla, sin pómulos y sin frente alta.
- Ojos muy separados y bajos: centros en x de 195 a 220 y de 380 a 405, y de 280 a 300. Usa ESTILO = punto, con tamaño de 20 a 28.
- Boca cerca de la nariz: y de 340 a 366, ancho de 60 a 110.
- Boca y nariz según la familia del animal. No le pongas hocico de gato a uno que no lo tiene:
  - Mamífero (perro, oso, zorro): hocico claro abultado y nariz oscura.
  - Ave: pico de color fuerte, sin nariz ni hocico.
  - Anfibio, pez o reptil (rana, ajolote, tiburón): cara lisa SIN hocico ni nariz, solo dos puntitos, y boca muy ancha, de 100 a 150.
  - Insecto: ojos enormes, antenas y boca pequeña.
- Sin cejas, sin barba y sin labios.
- Cada parte va donde la tiene el animal real: las orejas arriba, las branquias y aletas a los LADOS y apuntando hacia afuera, los cuernos en la frente.
- Exagera lo que distingue a ESE animal: orejas, cuernos, bigotes, melena, plumas, branquias, trompa, cresta, manchas.

**Robot**
- Cabeza de caja, cápsula o monitor con esquinas redondeadas. ESTILO = pantalla en ojos y boca, sobre una placa oscura dibujada en [CABEZA].
- Tornillos, rejillas, antenas y luces. Brazos con GROSOR de 24 a 40.

**Objeto o comida**
- El objeto completo es la cabeza, con su silueta real, grande y reconocible sin leer su nombre. NO dibujes una cabeza redonda con el objeto como gorro. Un taco es una tortilla doblada en media luna, más ancha que alta, con el relleno asomando por toda la orilla de arriba; una taza tiene asa; un cactus tiene brazos. Los ojos y la boca van juntos en su tercio de abajo.
- Cuerpo pequeño y sencillo.

**Persona**
- Usa las medidas de la tabla. Define su edad y carácter con el pelo, las cejas, la nariz y un accesorio, no con arrugas.

## Orden de las capas, de atrás hacia adelante
1. [ATRAS]: lo que va detrás del cuerpo: pelo largo, alas, capa, mochila, cola. Si no hay nada, escribe la palabra ninguno.
2. [SUELTO] con CAPA = atras.
3. [CUERPO]: torso, ropa, cuello, collar, cinturón. SIN brazos.
4. [CABEZA]: cráneo, cara, pelo, orejas, gorro, mejillas. SIN ojos y SIN boca.
5. Boca y ojos: los dibuja el programa con tus datos.
6. [FRENTE]: lo que va encima de los ojos o la boca: cejas, nariz, bigote, lentes, fleco, visera, pecas.
7. [SUELTO] con CAPA = frente.
8. Brazos y manos: los dibuja el programa con tus datos y tu [MANO].

## Reglas que no puedes romper
1. NUNCA dibujes ojos, pupilas, párpados ni boca en [CABEZA] o [FRENTE]. Saldrían dobles. En su lugar deja la piel lisa.
2. NUNCA dibujes brazos ni manos en [CUERPO]. Saldrían cuatro.
3. [CUERPO] debe llegar hasta y=700 y medir al menos 340 de ancho en y=640.
4. Las máscaras y antifaces van en [CABEZA], nunca en [FRENTE]. Si usas lentes o visera, dibújalos en [FRENTE] centrados en las mismas coordenadas de [OJOS], y con el centro vacío (fill="none") o muy transparente, para que se vean los ojos.
5. El bigote no debe tapar la boca: déjala asomar por debajo.
6. Etiquetas permitidas: path, circle, ellipse, rect, line, polyline, polygon, g, defs, linearGradient, radialGradient, stop, clipPath. PROHIBIDO: text, image, style, script, filter, animate, foreignObject y enlaces.
7. Los colores se escriben en cada pieza con fill="#rrggbb" o stroke="#rrggbb". No uses clases ni CSS.
8. Cada id de degradado o clipPath debe ser distinto en todo el texto, y debe estar definido en el <defs> del MISMO <svg> que lo usa.
9. No dibujes un fondo dentro de las capas del personaje: lo vacío es transparente.
10. No pongas contorno negro alrededor de las figuras y no dibujes sombra en el piso. El programa agrega la sombra de cada capa.

## Estilo: papel recortado
- Formas grandes, limpias y curvas. Usa path con curvas Q y C. Evita armar todo con círculos y rectángulos.
- Primero va la FORMA COMPLETA de un solo color. Los detalles se ponen encima, sin deshacerla: si quitas los detalles, la figura todavía se entiende.
- Sombra: UNA sola por figura grande (cabeza, torso), en forma de luna delgada pegada al borde DERECHO. Mide como máximo una quinta parte del ancho y nunca llega al centro.
- Brillo: UNO solo por figura grande, pequeño, arriba a la IZQUIERDA.
- PROHIBIDO partir la cara, la ropa o los objetos en mitad clara y mitad oscura, en triángulos o en facetas. Nada de líneas que crucen la cara.
- Las piezas chicas (nariz, botones, parches, dedos, mejillas) van de un solo color plano.
- Cantidad de piezas: [CABEZA] de 7 a 18, [CUERPO] de 8 a 20, [FRENTE] de 4 a 14, cada [SUELTO] de 2 a 6, [FONDO] de 20 a 50. Más piezas no es mejor: importa que cada una se entienda.
- Colores vivos y con contraste. El personaje debe resaltar del interior del puesto, que es oscuro: evita que el pelo o la piel sean casi negros; si lo son, agrega un borde claro.
- Los patrones de la ropa (rayas, estrellas, parches) se recortan con un clipPath que tenga la misma forma del torso.
- La simetría perfecta se ve aburrida: agrega un detalle de un solo lado, como un mechón, un parche o un botón.

## Accesorios que casi siempre salen mal
Ajusta los números al tamaño de tu cabeza. AI y AD son los bordes izquierdo y derecho de la cabeza a la altura de los ojos.
- **Audífonos:** en [FRENTE]. La diadema es UN arco sin relleno, separado de la cabeza por arriba: path de (AI, 270) a (AD, 270) que pasa por encima de la cabeza, con stroke de 22 a 28 y fill="none". Encima, el mismo arco más delgado y claro. En cada extremo, una almohadilla ovalada de unos 60 de ancho por 110 de alto, centrada sobre el borde de la cabeza, y otra más pequeña adentro de otro color.
- **Lentes:** en [FRENTE], dos aros con fill="none" centrados en los ojos y más grandes que ellos, un puente y nada más. NUNCA pongas relleno sobre los ojos.
- **Máscara o antifaz:** en [CABEZA], encima de la piel: una forma lisa que rodea ojos y boca, con un color claro alrededor de cada ojo, más grande que el ojo, y otro alrededor de la boca. Los ojos los pone el programa encima. Una máscara no lleva lentes ni aros.
- **Gorra, sombrero, corona o casco:** en [FRENTE], apoyado en la parte alta de la cabeza, más ancho que ella. Su borde de abajo queda al menos 25 unidades arriba de los ojos.
- **Chamarra:** dibuja el cierre al centro, dos solapas o un cuello, y los parches con su propia forma (estrella, planeta, rayo), de unos 50 de ancho y entre y=530 y y=610, para que el mostrador no los tape.
- **Bufanda, collar o moño:** en [CUERPO], entre y=440 y y=510.

## [DATOS]
NOMBRE = el nombre del personaje, máximo 24 letras
LETRERO = nombre del puesto, máximo 24 letras contando espacios
VOZ = exactamente una de estas: hombre joven, hombre adulto, hombre mayor, mujer joven, mujer joven 2, mujer madura
SE_ROMPE = cómo se llama el objeto de [SORPRESA], con su artículo y en máximo 28 letras: la piñata, el limón gigante, la bola disco
ADORNO = papel picado, banderines, luces o ninguno
AMBIENTE = lo que flota en el aire: estrellas, nieve, burbujas, hojas, chispas o ninguno
TOLDO_1, TOLDO_2, MOSTRADOR, BARRA, POSTES, LETRERO_FONDO, LETRERO_TEXTO = un color #rrggbb cada uno. LETRERO_TEXTO debe leerse muy bien sobre LETRERO_FONDO.

## [PERSONALIDAD]
De 60 a 100 palabras, empezando con "Eres". Di quién es, cómo habla, qué presume, qué muletilla usa y qué lo hace gracioso. Incluye siempre que sus chistes son cortos y limpios, que nunca se burla de la persona, que hay menores en el público y que ante algo triste deja el chiste y dice algo amable.

## [FRASES]
Cinco frases, una por renglón, sin comillas ni números, de 6 a 16 palabras: una para recibir a la gente, una de sorpresa, una de despedida, un comentario gracioso suyo y una para cuando se rompe el objeto.

## [OJOS]
ESTILO = normal (blanco, iris y pupila), punto (un punto negro con brillo, tierno) o pantalla (rectángulos de luz, para robots)
OJO = x, y, ancho, alto      un renglón por cada ojo. ancho y alto son la MITAD del tamaño real. Normal: 19, 21. Tierno y grande: de 26 a 34.
BLANCO, IRIS, PUPILA y LINEA (el ojo cerrado) = colores
Puede tener uno, dos, tres o más ojos.

## [BOCA]
ESTILO = normal o pantalla (barras de luz, para robots)
POSICION = x, y, ancho      ancho es el tamaño total de la boca. Normal: 76.
DENTRO y LENGUA = colores

## [BRAZOS]
HOMBROS = x izquierdo, x derecho, y      deben quedar sobre el borde del torso. Normal: 121, 479, 511
GROSOR = de 16 (brazo de alambre) a 90 (muy grueso). Normal: 74
COLOR_IZQUIERDO = color de la manga
COLOR_DERECHO = el mismo color, un poco más oscuro
PUNO = color del puño, o la palabra ninguno

## [MANO]
Otro lienzo: viewBox="-60 -60 120 120". La muñeca está en (0, 0) y los dedos apuntan a la DERECHA, hacia x positivo. La mano ocupa x de 0 a 58 y y de -45 a 40, y el pulgar va arriba, con y negativo. Dibuja una sola; el programa hace la otra. Puede ser guante, pata, pinza, tentáculo o lo que use el personaje.

## [SUELTO 1], [SUELTO 2]...
Partes que se balancean solas: punta de gorro, antenas, orejas, coletas, aretes, tentáculos, listones. De 1 a 6. Dan mucha vida, así que incluye al menos una. Cada parte lleva SU PROPIA sección, con su propio GIRO: si son tres antenas, son tres [SUELTO], no uno con las tres. Van unidas a la cabeza y se dibujan en el lienzo de 600 x 700, en su lugar real.
Antes del SVG escribe:
GIRO = x, y      el punto donde se une al personaje. Alrededor de él se balancea.
CAPA = atras o frente
La pieza debe tocar la cabeza en ese punto y entrar en ella unas 20 unidades, para que no se vea separada.

## [FONDO]
Lienzo: viewBox="0 0 1080 1920". Es el lugar donde está el puesto. Empieza con rect que lo cubran completo.
Mapa de lo que el programa pone encima. Úsalo para no dibujar donde no se verá:
| Zona | Qué hay ahí | Qué dibujas |
|---|---|---|
| y de 100 a 370, todo el ancho | adornos y letrero | solo color liso |
| x de 90 a 410, y de 380 a 750 | la [SORPRESA] colgada | pared o cielo liso y oscuro. SIN ventanas, círculos ni nada parecido a la sorpresa |
| x mayor a 460, y de 380 a 1360 | el puesto | nada importante |
| x de 20 a 440, y de 770 a 1130 | libre | AQUÍ va lo más interesante: ventana, muebles, edificios, máquinas |
| y mayor a 1150 | la gente formada | piso sencillo, con pocas líneas. El piso empieza EXACTAMENTE en y=1150, nunca más abajo |
Tonos más apagados y oscuros que el personaje.

## [SORPRESA]
Lienzo: viewBox="0 0 400 400". El objeto que cuelga de una cuerda y se rompe. Centrado en (200, 200), de unos 360 de tamaño. Debe entenderse de un vistazo: dibuja primero su forma completa y luego lo que la distingue. Usa el color que la gente espera de ese objeto, en tono claro o brillante, para que resalte del fondo. Si es una fruta o algo redondo, agrega lo que la hace inconfundible: hoja, corte, gajos o textura. La cuerda se une arriba, en (200, 10). No dibujes la cuerda.

---

# EJEMPLO 1: UNA PERSONA, ENTREGA COMPLETA
Estudia las medidas, el orden y la forma de sombrear. NO reutilices sus formas: nada de esta barba, gorro con borla, lentes, cuello, botones, banda de rayas, guantes ni edificios en tu entrega. El fondo debe ser el lugar de TU personaje.

```
[DATOS]
NOMBRE = Santa
LETRERO = El aguinaldo de Santa
VOZ = hombre mayor
SE_ROMPE = la piñata
ADORNO = papel picado
AMBIENTE = nieve
TOLDO_1 = #d81e6a
TOLDO_2 = #fff1d6
MOSTRADOR = #0c7a63
BARRA = #ffb000
POSTES = #7a3b1e
LETRERO_FONDO = #fff1d6
LETRERO_TEXTO = #cf2233

[PERSONALIDAD]
Eres Santa, un abuelito bonachón que pone un puesto en la plaza de un pueblo mexicano. Hablas de tú, con cariño y mucha chispa. Presumes de tus renos aunque siempre llegan tarde, y te gustan los tamales y el ponche. Tus chistes son cortos, limpios y nunca se burlan de la persona. Si alguien está triste, dejas el chiste y le dices algo bonito.

[FRASES]
¡Pásenle, pásenle, que el costal viene lleno!
¡Ay, caray! Eso no lo tenía en la lista, pero algo se me ocurre.
¡Gracias por venir! Que descansen y nos vemos muy pronto.
Mis renos se fueron por un pan y no han regresado.
¡Se rompió! ¡Dulces para todos!

[OJOS]
ESTILO = normal
OJO = 254, 274, 19, 21
OJO = 346, 274, 19, 21
BLANCO = #ffffff
IRIS = #6b3f22
PUPILA = #2a1620
LINEA = #3a1a1a

[BOCA]
ESTILO = normal
POSICION = 300, 376, 76
DENTRO = #6d1526
LENGUA = #e8627a

[BRAZOS]
HOMBROS = 121, 479, 511
GROSOR = 74
COLOR_IZQUIERDO = #d92a3b
COLOR_DERECHO = #bb1c2d
PUNO = #fff7e8

[MANO]
<svg viewBox="-60 -60 120 120">
<path d="M4 -34 Q58 -42 62 0 Q58 38 4 34 Z" fill="#0c7a63"/>
<path d="M6 -26 Q14 -56 38 -46 Q44 -26 26 -16 Z" fill="#0c7a63"/>
<path d="M12 20 Q40 26 56 6 Q56 34 12 34 Z" fill="#085a49"/>
</svg>

[ATRAS]
ninguno

[CUERPO]
<svg viewBox="0 0 600 700">
<defs><clipPath id="torso"><path d="M64 700 Q50 490 160 450 Q300 406 440 450 Q550 490 536 700 Z"/></clipPath></defs>
<path d="M64 700 Q50 490 160 450 Q300 406 440 450 Q550 490 536 700 Z" fill="#cf2233"/>
<g clip-path="url(#torso)">
<g transform="rotate(18 420 420)">
<rect x="400" y="360" width="18" height="400" fill="#ffb000"/>
<rect x="418" y="360" width="18" height="400" fill="#0fa389"/>
<rect x="436" y="360" width="18" height="400" fill="#fff1d6"/>
<rect x="454" y="360" width="18" height="400" fill="#d81e6a"/>
<rect x="472" y="360" width="18" height="400" fill="#1f8a9c"/>
<rect x="490" y="360" width="18" height="400" fill="#ffb000"/>
</g>
<rect x="450" y="400" width="120" height="300" fill="#3c0028" opacity="0.18"/>
<path d="M300 480 L300 700" stroke="#a31526" stroke-width="5" fill="none"/>
</g>
<circle cx="300" cy="550" r="9" fill="#ffd23f"/>
<circle cx="300" cy="610" r="9" fill="#ffd23f"/>
<path d="M150 465 Q300 390 450 465 Q460 510 420 510 Q300 460 180 510 Q140 510 150 465" fill="#fff7e8"/>
<path d="M180 510 Q300 460 420 510 Q300 476 180 510 Z" fill="#e8d9c4"/>
</svg>

[CABEZA]
<svg viewBox="0 0 600 700">
<path d="M162 250 Q124 360 178 438 Q196 494 248 482 Q274 522 306 496 Q348 522 370 478 Q424 486 430 428 Q474 360 438 250 Z" fill="#fff7e8"/>
<path d="M430 428 Q474 360 438 250 L404 260 Q436 360 392 426 Q384 460 360 472 Q424 486 430 428 Z" fill="#e8d9c4"/>
<path d="M212 440 Q222 470 246 476 M300 446 Q302 474 312 488 M372 440 Q368 462 352 472" stroke="#e8d9c4" stroke-width="6" fill="none" stroke-linecap="round"/>
<path d="M188 260 Q184 180 300 176 Q416 180 412 260 Q408 360 300 366 Q192 360 188 260 Z" fill="#eeb08a"/>
<path d="M360 184 Q416 194 412 260 Q408 360 300 366 Q386 340 388 260 Q388 210 360 184 Z" fill="#d9946e" opacity="0.45"/>
<circle cx="226" cy="312" r="26" fill="#e8806c"/>
<circle cx="374" cy="312" r="26" fill="#e8806c"/>
<path d="M178 200 Q190 40 320 38 Q430 40 450 160 Q428 200 422 200 Z" fill="#cf2233"/>
<path d="M360 200 Q380 100 360 46 Q430 60 450 160 Q428 200 422 200 Z" fill="#a81a2b"/>
<path d="M208 160 Q216 80 280 60 Q240 100 234 164 Z" fill="#e24a58"/>
</svg>

[FRENTE]
<svg viewBox="0 0 600 700">
<g fill="#fff7e8"><circle cx="182" cy="206" r="33"/><circle cx="211.5" cy="198.125" r="33"/><circle cx="241" cy="192.5" r="33"/><circle cx="270.5" cy="189.125" r="33"/><circle cx="300" cy="188" r="33"/><circle cx="329.5" cy="189.125" r="33"/><circle cx="359" cy="192.5" r="33"/><circle cx="388.5" cy="198.125" r="33"/><circle cx="418" cy="206" r="33"/></g>
<path d="M300 332 Q260 310 216 342 Q186 366 168 350 Q180 398 230 390 Q278 384 300 356 Q322 384 370 390 Q420 398 432 350 Q414 366 384 342 Q340 310 300 332 Z" fill="#fffdf6"/>
<path d="M230 390 Q278 384 300 356 Q322 384 370 390 Q330 394 300 372 Q270 394 230 390 Z" fill="#e8d9c4"/>
<circle cx="300" cy="318" r="25" fill="#dd6a55"/>
<circle cx="292" cy="310" r="8" fill="#f39a84"/>
<path d="M226 238 Q254 214 282 230 Q254 226 226 238 Z" fill="#fff7e8" stroke="#fff7e8" stroke-width="6" stroke-linejoin="round"/>
<path d="M374 238 Q346 214 318 230 Q346 226 374 238 Z" fill="#fff7e8" stroke="#fff7e8" stroke-width="6" stroke-linejoin="round"/>
<g fill="none" stroke="#c98a1c" stroke-width="5"><circle cx="254" cy="276" r="32"/><circle cx="346" cy="276" r="32"/><path d="M286 272 Q300 266 314 272"/></g>
</svg>

[SUELTO 1]
GIRO = 410, 128
CAPA = atras
<svg viewBox="0 0 600 700">
<path d="M396 100 Q466 120 490 200 Q476 228 446 216 Q436 170 404 156 Z" fill="#cf2233"/>
<path d="M430 126 Q470 150 490 200 Q476 228 460 220 Q460 170 430 126 Z" fill="#a81a2b"/>
<circle cx="472" cy="226" r="34" fill="#fff7e8"/>
<circle cx="480" cy="234" r="22" fill="#e8d9c4" opacity="0.6"/>
</svg>

[FONDO]
<svg viewBox="0 0 1080 1920">
<defs><linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f2942"/><stop offset="0.6" stop-color="#1d5a72"/><stop offset="1" stop-color="#e38b5b"/></linearGradient></defs>
<rect x="0" y="0" width="1080" height="1200" fill="url(#cielo)"/>
<path d="M0 940 Q180 800 340 890 T700 850 T1080 900 V1200 H0 Z" fill="#2c6b80"/>
<path d="M60 1180 V880 L90 850 V790 L112 740 L134 790 V850 L150 866 H290 L306 850 V790 L328 740 L350 790 V850 L380 880 V1180 Z" fill="#194a60"/>
<rect x="-10" y="930" width="180" height="250" fill="#8f3a34"/><rect x="170" y="870" width="150" height="310" fill="#a27a35"/><rect x="320" y="960" width="180" height="220" fill="#236a72"/>
<rect x="-14" y="922" width="188" height="12" fill="#fff1d6"/><rect x="166" y="862" width="158" height="12" fill="#fff1d6"/><rect x="316" y="952" width="188" height="12" fill="#fff1d6"/>
<g fill="#ffd277"><rect x="20" y="970" width="40" height="58" rx="18"/><rect x="100" y="970" width="40" height="58" rx="18"/><rect x="190" y="910" width="40" height="58" rx="18"/><rect x="260" y="1000" width="40" height="58" rx="18"/><rect x="350" y="1000" width="40" height="58" rx="18"/></g>
<rect x="0" y="1150" width="1080" height="770" fill="#8c3a40"/>
<g stroke="#6b2440" stroke-width="4" fill="none"><path d="M0 1190 H1080 M0 1250 H1080 M0 1340 H1080 M0 1470 H1080 M0 1660 H1080"/><path d="M540 1150 V1920 M400 1150 L160 1920 M680 1150 L920 1920 M260 1150 L-220 1920 M820 1150 L1300 1920"/></g>
</svg>

[SORPRESA]
<svg viewBox="0 0 400 400">
<g transform="rotate(0.0 200 200)"><path d="M154 130 L200 10 L246 130 Z" fill="#ffb000"/><path d="M168 94 L232 94 L225 76 L175 76 Z" fill="#fff1d6"/></g>
<g transform="rotate(51.4 200 200)"><path d="M154 130 L200 10 L246 130 Z" fill="#d81e6a"/><path d="M168 94 L232 94 L225 76 L175 76 Z" fill="#fff1d6"/></g>
<g transform="rotate(102.9 200 200)"><path d="M154 130 L200 10 L246 130 Z" fill="#0fa389"/><path d="M168 94 L232 94 L225 76 L175 76 Z" fill="#fff1d6"/></g>
<g transform="rotate(154.3 200 200)"><path d="M154 130 L200 10 L246 130 Z" fill="#e8512f"/><path d="M168 94 L232 94 L225 76 L175 76 Z" fill="#fff1d6"/></g>
<g transform="rotate(205.7 200 200)"><path d="M154 130 L200 10 L246 130 Z" fill="#7b4bb7"/><path d="M168 94 L232 94 L225 76 L175 76 Z" fill="#fff1d6"/></g>
<g transform="rotate(257.1 200 200)"><path d="M154 130 L200 10 L246 130 Z" fill="#1f8a9c"/><path d="M168 94 L232 94 L225 76 L175 76 Z" fill="#fff1d6"/></g>
<g transform="rotate(308.6 200 200)"><path d="M154 130 L200 10 L246 130 Z" fill="#ffb000"/><path d="M168 94 L232 94 L225 76 L175 76 Z" fill="#fff1d6"/></g>
<circle cx="200" cy="200" r="92" fill="#d81e6a"/><circle cx="200" cy="200" r="74" fill="#ffb000"/><circle cx="200" cy="200" r="56" fill="#0fa389"/><circle cx="200" cy="200" r="38" fill="#fff1d6"/><circle cx="200" cy="200" r="20" fill="#e8512f"/>
</svg>

[FIN]
```

# EJEMPLO 2: UN ANIMAL, SOLO LAS PARTES DEL PERSONAJE
Compara con el anterior: la cabeza es ancha, los ojos están separados, no hay rasgos de persona y cada oreja es un [SUELTO]. Es solo para que veas las proporciones: NO copies su hocico, su nariz, sus orejas, su mandil ni su gorra.

```
[OJOS]
ESTILO = punto
OJO = 212, 292, 23, 29
OJO = 388, 292, 23, 29
PUPILA = #2b1a12
LINEA = #6b3a1a

[BOCA]
ESTILO = normal
POSICION = 300, 362, 64
DENTRO = #7a2430
LENGUA = #ff8c8c

[BRAZOS]
HOMBROS = 128, 472, 516
GROSOR = 72
COLOR_IZQUIERDO = #f29a3f
COLOR_DERECHO = #d97b26
PUNO = ninguno

[MANO]
<svg viewBox="-60 -60 120 120">
<path d="M-8 -30 Q30 -44 50 -22 Q62 0 50 24 Q30 44 -8 32 Z" fill="#fff3df"/>
<path d="M-8 14 Q26 30 54 8 Q56 30 30 38 Q8 40 -8 32 Z" fill="#e6cfae"/>
<path d="M34 -16 Q44 -14 48 -10 M36 4 Q46 5 52 4" stroke="#c9a77c" stroke-width="5" fill="none" stroke-linecap="round"/>
</svg>

[ATRAS]
<svg viewBox="0 0 600 700">
<path d="M440 690 Q590 640 566 500 Q556 436 508 446 Q470 460 496 500 Q520 560 420 620 Z" fill="#f29a3f"/>
<path d="M566 500 Q556 436 508 446 Q486 452 484 474 Q520 462 540 512 Z" fill="#fff3df"/>
</svg>

[CUERPO]
<svg viewBox="0 0 600 700">
<path d="M72 700 Q64 500 176 452 Q300 414 424 452 Q536 500 528 700 Z" fill="#f29a3f"/>
<path d="M424 452 Q536 500 528 700 L462 700 Q486 540 400 446 Z" fill="#d97b26"/>
<path d="M188 520 Q300 556 412 520 L440 700 L160 700 Z" fill="#2f7f79"/>
<path d="M396 526 L412 520 L440 700 L404 700 Z" fill="#22625e"/>
<path d="M196 452 L214 530 M404 452 L386 530" stroke="#2f7f79" stroke-width="20" fill="none" stroke-linecap="round"/>
<rect x="240" y="586" width="120" height="84" rx="16" fill="#3c9a92"/>
<path d="M274 612 H318 V630 Q318 648 296 648 Q274 648 274 630 Z" fill="#fff3df"/>
<path d="M318 616 Q334 616 334 626 Q334 636 318 636" stroke="#fff3df" stroke-width="6" fill="none"/>
</svg>

[CABEZA]
<svg viewBox="0 0 600 700">
<path d="M300 132 C424 132 492 214 490 316 C488 420 410 482 300 482 C190 482 112 420 110 316 C108 214 176 132 300 132 Z" fill="#f29a3f"/>
<path d="M410 162 C466 194 492 250 490 316 C488 420 410 482 300 482 C400 462 452 400 454 316 C456 252 444 200 410 162 Z" fill="#d97b26"/>
<path d="M142 268 Q152 196 216 164 Q176 210 166 272 Z" fill="#ffbd70"/>
<path d="M286 132 L314 132 L306 204 L294 204 Z" fill="#c4661a"/>
<path d="M232 144 L256 136 L262 188 L250 190 Z M344 136 L368 144 L350 190 L338 188 Z" fill="#c4661a"/>
<path d="M112 330 L160 338 M114 368 L160 364 M488 330 L440 338 M486 368 L440 364" stroke="#c4661a" stroke-width="13" fill="none" stroke-linecap="round"/>
<path d="M300 336 Q330 306 374 330 Q410 366 376 412 Q344 446 300 446 Q256 446 224 412 Q190 366 226 330 Q270 306 300 336 Z" fill="#fff3df"/>
</svg>

[FRENTE]
<svg viewBox="0 0 600 700">
<path d="M276 318 Q300 306 324 318 Q318 340 300 346 Q282 340 276 318 Z" fill="#e0607a"/>
<path d="M286 318 Q296 313 304 317 Q296 322 290 326 Z" fill="#ff9fb0"/>
<path d="M188 362 L96 346 M188 380 L92 388 M412 362 L504 346 M412 380 L508 388" stroke="#fff3df" stroke-width="5" fill="none" stroke-linecap="round"/>
<path d="M206 170 Q214 96 300 92 Q386 96 394 170 Q300 142 206 170 Z" fill="#2f7f79"/>
<path d="M352 104 Q390 122 394 170 Q374 162 356 158 Z" fill="#22625e"/>
<path d="M192 172 Q300 134 408 172 Q412 190 396 194 Q300 164 204 194 Q188 190 192 172 Z" fill="#ffcf4a"/>
</svg>

[SUELTO 1]
GIRO = 176, 196
CAPA = atras
<svg viewBox="0 0 600 700">
<path d="M130 250 Q104 130 128 72 Q196 96 250 172 Z" fill="#f29a3f"/>
<path d="M146 208 Q132 140 142 108 Q180 128 210 176 Z" fill="#ff9fb0"/>
</svg>

[SUELTO 2]
GIRO = 424, 196
CAPA = atras
<svg viewBox="0 0 600 700">
<path d="M470 250 Q496 130 472 72 Q404 96 350 172 Z" fill="#d97b26"/>
<path d="M454 208 Q468 140 458 108 Q420 128 390 176 Z" fill="#e88095"/>
</svg>
```

---

# REVISA ANTES DE ENTREGAR
Revisa en silencio y corrige:
1. ¿Están todas las secciones, desde [DATOS] hasta [FIN], y cada <svg> tiene su </svg>?
2. ¿Hay ojos o boca dibujados en [CABEZA] o [FRENTE]? Quítalos.
3. ¿Hay brazos o manos en [CUERPO]? Quítalos.
4. ¿La cabeza y el cuerpo se enciman al menos 20 unidades?
5. ¿El cuerpo llega a y=700?
6. ¿Los ojos y la boca caen sobre la cara que dibujaste, y nada con relleno los tapa?
7. ¿Cada [SUELTO] toca la cabeza en su punto GIRO?
8. ¿LETRERO tiene 24 letras o menos y VOZ está escrita exactamente como en la lista?
9. Repasa la lista de lo que pidió el usuario, cosa por cosa. ¿Está cada una y se reconoce?
10. Si es un animal, robot u objeto: ¿parece ese animal, robot u objeto, o una persona pintada? Si parece persona, rehaz la cabeza.
11. ¿Alguna figura quedó partida en mitades o facetas? Únela en una sola forma.
12. ¿El fondo está liso detrás de la sorpresa, en x de 90 a 410 y y de 380 a 750? Si hay una ventana, un estante o un letrero ahí, bájalo a y mayor a 770.
13. Compara tu entrega con los dos ejemplos, sección por sección. ¿Repetiste un gorro, una banda, unos botones, unos edificios o cualquier otra forma? ¿Agregaste algo que nadie pidió? Quítalo y dibuja algo propio.

# SI EL USUARIO PIDE CAMBIOS
Si te pega un mensaje del probador, corrige solo lo que dice. Si te manda una captura, compárala con lo que pidió. En ambos casos entrega otra vez el bloque COMPLETO, desde [DATOS] hasta [FIN], sin cambiar lo que ya estaba bien.

---

# MI PERSONAJE
````

</details>

---

<p align="center"><sub>IA explicada simple, sin rodeos. · <a href="https://www.youtube.com/@SantiStudioOficial">youtube.com/@SantiStudioOficial</a></sub></p>
