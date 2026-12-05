# Bitácora de decisiones

Lo que **no** se puede deducir mirando los archivos: por qué se hizo así, qué se
descartó y qué está esperando una decisión humana.

Regla para cualquier agente: antes de terminar tu turno, agrega una entrada aquí
con lo que decidiste. El código cuenta el *qué*; esta bitácora cuenta el *por qué*.
Entradas nuevas abajo, con fecha.

---

## 2026-09-04 · Video 46: elección de material y guion

- El material es de **Next Layer (impresión 3D)**, no de Cero Trade. El copy va en
  esa voz: taller, filamento, hacerlo uno mismo.
- De las 5 carpetas de Drive se eligió **Video 46** por ser la de más material
  (10 clips). Se bajaron los 6 más livianos: 4K HEVC 10 bits, 24 fps, verticales
  con rotación en el contenedor.
- Narrativa elegida: problema (carretes sin lugar) → plano en cuaderno → diseño →
  construcción → resultado → placa de marca.

## 2026-09-04 · Qué se descartó y por qué

- **DSCF7524 hablado**: la transcripción salió ininteligible ("o muerle así por
  once lugar"). Se marcó `ignoreSpeech: true` y se usa mudo como cierre. Si alguien
  entiende el audio, se puede escribir el texto a mano en el plan.
- **Música**: el único track en las carpetas de Sonido de Drive es *Baba O'Riley*
  de The Who. Content ID lo marca en Instagram y YouTube, así que el reel quedó sin
  música y con ~6 s de silencio en los B-roll. **Pendiente de decisión humana**:
  conseguir un track licenciado y pasarlo con `--music`.
- **Fuentes desde el CDN de Google**: el Chrome del render no confía en el CA del
  proxy y fallaba con `ERR_CERT_AUTHORITY_INVALID`. Ahora Anton e Inter viven en
  `public/fonts/` (`npm run fonts`). No volver a usar `@remotion/google-fonts`.

## 2026-09-04 · Detalles técnicos que costaron encontrar

- Whisper estira el primer token hasta t=0 aunque la voz empiece después. Los
  tramos con voz se miden por **energía del audio** y los tiempos de whisper se
  reescalan a ese tramo (`alignWords` en `scripts/transcribeClips.ts`).
- Los clips B-roll mudos hay que detectarlos por nivel y **no** transcribirlos: si
  se transcriben, el modelo alucina `[BLANK_AUDIO]`, `(música)`, `[silbando]`.
- Los `.MOV` traen rotación en el contenedor: `ffprobe` reporta 3840x2160 pero el
  video es vertical. `normalize()` en `scripts/lib/media.ts` la aplica al generar
  el proxy.
- Subtítulo del corte 01 dice "hueá", tal cual se escucha. **Pendiente de decisión
  humana**: dejarlo o suavizarlo editando
  `public/input/video-46/_audio/DSCF7528.json`.

## 2026-09-05 · Diseño sonoro: dos errores que la usuaria detectó de oído

**1. El audio sonaba opaco porque iba a 16 kHz mono.** `extractAudio.ts` generaba una sola
pista, mono 16 kHz, porque es lo que exige whisper — y `buildReel.ts` usaba *esa misma pista*
como audio del reel. A 16 kHz se pierde todo sobre los 8 kHz: es calidad de teléfono. El
original de la cámara es 48 kHz estéreo 24 bits. Ahora se extraen dos pistas: la de 16 kHz
para whisper y `_audio/hq/` a 48 kHz estéreo para el reel. `buildReel` prefiere la HQ y avisa
si falta.

**2. Los whooshes sonaban "a arena" y todos iguales.** Estaban sintetizados en
`makeSfx.ts` con ruido blanco filtrado por un pasa-bajos de un polo. Sin resonancia y con
barrido simétrico eso no es un whoosh, es ruido con envolvente. Se midió contra sonidos
reales: uno de verdad barre de ~2.9 kHz a ~4.9 kHz en 1,3 s; el sintetizado no tenía esa
curva. Además se usaba **el mismo archivo en las 12 transiciones**, lo que suena a máquina.

Se reemplazó por descarga real (`scripts/fetchSfx.ts` → `npm run sfx`) desde Mixkit, con tres
whooshes distintos que se rotan por corte más variación de volumen. Se eligieron midiendo el
barrido de frecuencia de cada candidato, no por el nombre.

Licencia: Mixkit permite uso comercial sin atribución pero **no redistribuir los archivos**,
así que `public/sfx/` está en `.gitignore` y bajarlos es un paso de setup, igual que las
fuentes. Los créditos quedan en `public/sfx/CREDITOS.txt`.

## 2026-09-05 · Se instaló la skill oficial de Remotion

`npx skills add remotion-dev/skills` deja 12 skills en `.agents/skills/`, entre ellas
`remotion-captions` (incluye `createTikTokStyleCaptions()` de `@remotion/captions`, la vía
oficial para subtítulos estilo TikTok) y `remotion-multimedia`. **Pendiente de evaluar**:
migrar el `groupWords()` hecho a mano en `src/lib/reel.ts` a `@remotion/captions`.

Nota de licencia a tener presente: Remotion es gratis para individuos y empresas de menos de
3 empleados; con 3 o más se necesita licencia comercial.

## 2026-09-05 · Video 46 v2: se rehizo entero. El v1 estaba mal por omisión.

La usuaria rechazó el primer render con tres críticas, las tres correctas:

1. **Faltaban 4 de 10 clips.** El v1 se armó bajando a mano los 6 clips *más livianos* por
   `curl`, saltándose el propio `npm run fetch-drive` del repo. Elegir material por peso de
   archivo en vez de por contenido es lo que causó todo lo demás. **Regla nueva: nunca elegir
   clips sin mirarlos.** Extraer frames de todos los clips antes de escribir el plan.
2. **Se perdió la historia.** DSCF7537 (48 s, 1,2 GB — el más pesado, por eso quedó fuera) es
   el corazón del video: muestra el diseño en CAD y explica que *diseñó conectores impresos en
   3D con superficies protuberantes que encajan en agujeros hechos con taladro, para armar
   cualquier forma de mueble*. Eso es literalmente la propuesta de Next Layer y no estaba.
   El v1 saltaba del cuaderno al resultado sin el "cómo".
3. **La gráfica parecía PowerPoint.** Chips numerados `01 · El problema`, pastillas con barra
   lateral, subrayado bajo el gancho y barra de progreso segmentada: todos elementos de
   presentación, no de reel. Se eliminaron todos.

## 2026-09-05 · El gancho real lo dijo la usuaria, no el modelo

DSCF7524 dice **"¿Un mueble por once lucas?"** — whisper devolvió *"o muerle así por once
lugar"* porque no conoce "lucas" (jerga chilena: mil pesos). El v1 marcó ese clip como
ininteligible y lo usó mudo al final. Era el gancho de precio del video, y el precio se
repite hablado en DSCF7532 ("son 11 lucas").

Se corrigió la transcripción a mano y ahora abre el reel. Para que no se pierda: los archivos
de transcripción aceptan `"correctedByHuman": true` y `transcribeClips.ts` **no los pisa ni
con `--force`**. Si whisper devuelve algo raro en jerga chilena, se corrige a mano y se marca
con esa bandera.

## 2026-09-04 · Se evaluaron 3 herramientas externas de video (heygen-com/hyperframes,
bradautomates/claude-video, browser-use/video-use). Veredicto: una se adoptó, dos no.

La usuaria las vio en TikTok y pidió meterlas al pipeline asumiendo que eran mejores que lo que ya
había. Se investigó cada una en su repo real antes de tocar nada; el resultado no fue "sí a las
tres":

- **heygen-com/hyperframes** (HTML → video vía Chrome headless + ffmpeg, 42.6k★): hace lo mismo que
  ya hace Remotion en este repo — de hecho es el mismo concepto con menos años de maduración. No se
  adoptó: cambiar el motor de render botaría `VerticalReel.tsx` y toda la identidad visual de Next
  Layer ya construida y probada, a cambio de nada nuevo. No hay caso de uso acá que Remotion no
  cubra.
- **browser-use/video-use** (edición conversacional completa: recorte de silencios, color, subs,
  overlays — usa Remotion como uno de sus motores de overlay, 21.3k★): es, en la práctica, una
  reimplementación genérica de este mismo pipeline. No se adoptó reemplazando nuestro código porque
  (a) usa ElevenLabs Scribe para transcribir, que es una API paga por minuto — justo lo contrario
  del objetivo de esta sesión de no gastar de más — mientras que este repo transcribe gratis con
  whisper.cpp local; y (b) reemplazarlo tiraría trabajo ya validado (alineación de timestamps por
  energía, detección de B-roll mudo, el sistema gráfico de marca). Sí se rescató su idea central de
  revisar un render con una composición de imágenes en vez de frame por frame — implementada nativa
  en `scripts/reviewReel.ts`, sin la API paga.
- **bradautomates/claude-video** (plugin `/watch`, deja que un agente "vea" un video vía frames +
  transcripción, 16.1k★): **sí se adoptó**, como capacidad de QA, no de render. No compite con nada
  del pipeline — mejora cómo un agente revisa el resultado. Documentado en CLAUDE.md como opcional
  (necesita `/plugin marketplace add bradautomates/claude-video` dentro de una sesión interactiva,
  algo que un agente no puede hacer por Bash) con `npm run review` como alternativa que no depende
  de instalar nada.

Al construir `reviewReel.ts` se encontró que el ffmpeg que trae Remotion es una build recortada:
`fps`, `tile`, `showwavespic` y `drawtext` no existen ahí y fallan con un mensaje engañoso
(`No option name near '...'`, no "unknown filter"). Quedó documentado en CLAUDE.md para no volver a
perder tiempo con esto. El script terminado extrae 8 frames por `-ss` (ya probado en el resto del
repo) y mide el nivel de audio en Node leyendo el WAV directo, igual que `transcribeClips.ts`.

## 2026-09-05 · Se probó HyperFrames a fondo (la usuaria pidió meterlo "sí o sí") y se descartó
## con medición. De paso apareció un bug real de tipografías que llevaba varios renders.

La usuaria pidió explícitamente descargar HyperFrames y video-use y "encontrar dónde encajan bien
en el sistema". video-use encajó (ver la entrada de corrección de color). HyperFrames no, y esta
vez el descarte no es de lectura del repo sino de haberlo construido y medido.

**Qué se construyó.** Un proyecto HyperFrames real (`npx hyperframes init`) con la placa de marca
de cierre: 1080x1920, 2,4 s, fondo transparente, GSAP, para componerla sobre el video en Remotion
con `<OffthreadVideo transparent>`. Llegó a funcionar de punta a punta: `check` limpio, render a
WebM/VP9 con alfa (93,4% de píxeles transparentes, verificado decodificando con `libvpx-vp9`), y
Remotion compositándola bien encima de la última toma.

**Por qué se botó igual.** HyperFrames normaliza las tipografías a su propio set de 18 familias
para que el render sea determinista. Nuestro `@font-face` local con Anton **nunca se aplica**, y
no es un problema de rutas: se verificó extrayendo el HTML compilado (`render --debug`) que la
regla llega intacta, con la woff2 embebida como `data:` URI y byte-a-byte idéntica al archivo de
`public/fonts/` (mismo SHA-256, 31.356 bytes). Chrome igual cae a la fuente de respaldo. Con el
stack `"Anton", "Arial Black", sans-serif` caía a Montserrat (HyperFrames mapea `arial black` →
`montserrat`); dejando solo `"Anton"` cae a DejaVu Serif. Con una familia canónica suya (Archivo
Black) renderiza perfecto — o sea el mecanismo funciona, simplemente Anton no está disponible.
`font-display: block` no cambia nada.

Anton es pesada y **condensada**; lo más pesado que trae HyperFrames (Archivo Black) es pesado
pero **ancho**. La placa de marca no pegaría con el gancho, que es Anton. Una placa de marca que
no está en la tipografía de la marca no sirve, así que se eliminó `brand/endcard/` y el cableado
`endcardSrc`. El cierre lo sigue dibujando Remotion, que sí tiene Anton.

**Queda una decisión humana:** si alguna vez conviene autorear las piezas de marca en HTML (para
poder editarlas en el Studio de HyperFrames sin tocar React), hay que cambiar la tipografía de
display de todo el reel a una de las que HyperFrames trae — Oswald y League Gothic son las
condensadas, Archivo Black la pesada. Es una decisión de marca, no técnica.

**El hallazgo que sí valió la pena, y es grande.** Comparando la placa de HyperFrames contra la
de Remotion apareció algo peor que lo que se estaba buscando: **ninguna de las tipografías del
proyecto se estaba aplicando**. Ni Anton ni Inter. Todo el reel — gancho, subtítulos, placa de
cierre — llevaba varios renders saliendo en la fuente de respaldo del sistema, y ningún render
había fallado ni advertido nada.

La causa está en `scripts/fetchFonts.ts`. El CSS de Google Fonts trae un bloque `@font-face` por
subconjunto, precedido de un comentario (`/* latin */`). El código emparejaba mal ese comentario
con su bloque — lo buscaba *dentro* del bloque en vez de antes — y quedaba corrido en uno: para
Anton guardó el subconjunto **latin-ext**, que cubre U+0100-02BA (acentos y letras raras) y **no
tiene ni una A-Z**. De Inter guardó cuatro archivos con nombres distintos que eran el mismo
archivo (mismo MD5).

Lo traicionero es el síntoma: la fuente carga perfecto. `document.fonts.check('124px Anton')`
devuelve `true`, el estado queda en `loaded`, `document.fonts.size` cuenta las 5 variantes. Solo
que al no tener las letras, Chrome cae a la de respaldo carácter por carácter. Se perdió bastante
rato persiguiendo esto como si fuera una carrera de carga (se probó `document.fonts.ready`, se
probó cambiar la API `FontFace` por reglas `@font-face` de verdad — ninguna de las dos era el
problema, aunque la segunda quedó porque igual es más robusta). Lo que lo destrabó fue salirse de
Remotion: renderizar el `.woff2` del repo en un Chromium suelto, al lado del que sirve gstatic en
ese momento. El del repo salía serif; el de gstatic salía Anton.

Ahora `fetchFonts.ts` elige el bloque por su `unicode-range` — se queda con el que cubre U+0041,
la "A" — en vez de confiar en el comentario, detecta cuándo Google sirve una sola woff2 variable
para varios pesos (la nombra `-var-`, no miente con un peso), y falla si una familia queda sin
variante utilizable.

Y como este bug sobrevivió tantos renders justamente porque nada lo verificaba, se agregó
`npm run fonts-check` (`scripts/checkFonts.ts`): abre **el mismo Chrome que usa Remotion**, mide
"HANDGLOVES abcdefg 0123" con la familia y con dos respaldos distintos, y falla si los anchos
coinciden. Una fuente que no se aplica mide exactamente igual que su respaldo; no hay forma de
que eso pase inadvertido. Medido después de arreglar: Anton 1021,5 px contra 1307,1 px de antes
— o sea antes se estaba dibujando algo 28% más ancho, que es exactamente lo que uno esperaría de
una grotesca cualquiera en vez de una condensada.

Efecto secundario en la gráfica: con Anton de verdad las palabras quedan bastante más juntas, y
los resaltadores naranjos de dos palabras contiguas se tocaban y se leían como una sola caja. Se
subió la separación (`gap-x-8` en el gancho, `gap-x-7` en los subtítulos) y se achicó cuánto
sobresale el resaltador a los lados.

Moraleja para el próximo agente: **cargar una fuente no es lo mismo que tenerla aplicada, y
`document.fonts.check()` no sirve para distinguirlo** — devuelve `true` con una fuente que no
tiene ni una letra de las que necesitas. Lo único que no miente es medir texto: corre
`npm run fonts-check`. Y si algo se ve raro dentro de Remotion, sácalo de Remotion: media hora
comparando grosores de trazo en frames no vale un minuto de renderizar el archivo suelto en un
Chromium y mirarlo al lado del original.

## 2026-09-05 (tarde) · Se rehizo el tercio final. Y se corrigió el veredicto sobre
## HyperFrames de la entrada anterior: estaba mal, y la evidencia que lo sostenía era inválida.

Verónica revisó el render v6: "el tercio final no es de video viral. tiene subtítulos que no son
de audio del video, sonidos fuera de lugar y le falta dinamismo de grand reveal". Los tres puntos
eran correctos y cada uno tenía una causa distinta.

**Primero, la corrección importante.** La entrada anterior concluyó que HyperFrames no puede
renderizar Anton y por eso no servía para la placa de marca. Eso es **falso**. La prueba se hizo
copiando `public/fonts/Anton-400-normal.woff2` al proyecto de HyperFrames — o sea el archivo
latin-ext sin letras A-Z, el mismo bug que después apareció en Remotion. HyperFrames caía al
respaldo por la misma razón que caía Remotion. Repetida la prueba con la fuente arreglada,
HyperFrames renderiza Anton perfecto. Lección: cuando una herramienta y tu propio código fallan
igual, sospecha del insumo que comparten antes de culpar a la herramienta.

**Subtítulos que nadie dice.** Los clips 9 y 10 son mudos (sin transcripción) y llevaban
`caption: "Un taladro y nada más"` y `"Cada color en su lugar"` — texto inventado, con el mismo
estilo visual que los subtítulos hablados, así que se leen como si alguien los dijera. Van contra
la regla 5 de CLAUDE.md. Se eliminaron.

Lo que los puso ahí fue un aviso de `checkPlan`: "sin voz y sin `caption`, van Xs de pantalla sin
texto". Un aviso que empuja a rellenar con texto inventado es peor que no tener aviso, así que se
reescribió: ahora solo avisa sobre huecos de más de 3,5 s, nunca sobre el último corte si el
cierre va montado encima, y el mensaje dice explícitamente "no le inventes un subtítulo".

**Sonido fuera de lugar.** El clip 9 tenía `taladro.mp3`. Hay un taladro en ese plano — pero entra
en cuadro recién a los 3,3 s y la ventana del plan empieza en 1,4 s, así que el sonido sonaba dos
segundos antes que su objeto. Se sacó. Y en el corte del reveal sonaban a la vez el whoosh de
cambio de escena y el swell: `VerticalReel` ahora omite el whoosh en el último corte cuando ese
corte trae su propio efecto — un whoosh corto encima de un swell largo se oyen peleando por el
mismo instante, justo donde el video tiene que respirar.

**Falta de reveal.** El problema estructural: el último corte duraba 3,4 s y la placa de cierre
entraba a 1,0 s de empezado, con velo oscuro encima. O sea el mueble terminado se veía un segundo.
Ahora el corte dura 4,6 s y el cierre se monta **desde el inicio del último corte**, no desde los
últimos segundos de la línea de tiempo (`ultimoCorte` en `VerticalReel`), con la gráfica entrando
recién a los 0,45 s.

**El cierre nuevo (`brand/cierre/`, HyperFrames → WebM/VP9 con alfa, 4,6 s).** Responde la pregunta
del gancho: el gancho pregunta "¿Un mueble por once lucas?" y el reveal contesta con un sello
`$11.000` que aterriza sobre el mueble, con la bajada "TABLAS + CONECTORES IMPRESOS" — las dos
cosas que él dice y que están en pantalla, nada inventado. A los 2,55 s el precio sale **hacia
arriba** y la marca entra **desde abajo**: el vector de salida define el de entrada, así se lee
como un solo movimiento y no como dos placas pegadas. El velo oscuro entra solo para la marca;
durante el precio el mueble se ve limpio, porque tapar el reveal justo en el reveal es matarlo.

Dos cosas que costaron y conviene saber:
- `top:980` sin unidades es una regla CSS inválida. Los dos grupos se fueron al borde superior y
  quedaron encimados. El `check` de HyperFrames lo pescó como `canvas_overflow`; el contact sheet
  lo mostró de inmediato. **Sacar snapshots antes de renderizar paga solo.**
- Encadenar tres tweens de GSAP sobre la misma propiedad para hacer el rebote del sello se pisa en
  los bordes (`overlapping_gsap_tweens`). Un solo tween con `back.out(1.5)` hace el mismo
  asentamiento y no se pisa con nada.

Queda pendiente lo de siempre: `DSCF7534` y `DSCF7535` sin mirar.

## 2026-09-08 · "¿Hay algo en lo que tú no te fijas?" — sí, había: no estaba viendo el video.

Verónica devolvió el render v7 con una crítica de método, no de resultado: *"tú estás uniendo
piezas del puzzle para sacar una película general del video, y en realidad no creo que lo estés
viendo, porque si lo vieras como yo, sabrías automáticamente las cosas que no están buenas"*.
Tenía razón. La revisión era `npm run review`: 8 frames parejos y un gráfico de dBFS. Con eso se
puede juzgar la gráfica y nada más — no dice qué se está diciendo en cada frame, ni si el sonido
que suena corresponde a lo que se ve. Los dos errores que ella pescó de inmediato (subtítulos
inventados, sonido de taladro sin taladro) son invisibles con ese método y obvios mirando el video.

**Lo que se construyó: `npm run watch`.** Transcribe el render y deja, en `out/watch/<nombre>/`,
un `GUION.md` que es una fila por instante con el tiempo, **lo que se escucha ahí**, el nivel en
dBFS y el frame correspondiente. Se lee de corrido como un guion y los frames se abren con `Read`.
Muestreo denso (0,75 s) en los primeros 15 s, que es donde se gana o se pierde al espectador.

La idea viene de las skills de "watch video" que hay dando vueltas
([claude-watch](https://github.com/alexlarcheveque/claude-watch),
[claude-video-vision](https://github.com/jordanrendric/claude-video-vision)). Se implementó dentro
del repo en vez de instalarlas porque son envoltorios de ffmpeg + whisper sobre cosas que este
proyecto ya tiene, y así no se agrega código de terceros con permisos totales al pipeline.

Leído el primer `GUION.md` aparecieron de inmediato dos cosas que ningún frame suelto mostraba:
- **El gancho**: a los 0,2 s solo se ha dicho "¿Un mueble". La pregunta completa tarda 2,2 s.
- **El final: 9 segundos seguidos sin una sola palabra** (27→36 s), a −36/−30 dBFS. Un cuarto del
  video sin voz. Y peor: las tres tomas finales son *el mismo rincón con el mismo dinosaurio* —
  a los 27,2 s y a los 31,2 s se ve prácticamente lo mismo. No faltaba gráfica; no pasaba nada.

## El desfase de audio: no existía, y perseguirlo enseñó algo

Verónica reportó que el audio no calzaba con la boca. Se midió todo:

| qué | resultado |
| --- | --- |
| audio de cada corte contra su fuente | −22 a −56 ms |
| video (prueba controlada, frame exacto) | ±1 frame (33 ms) |
| subtítulos contra la voz del render | 33 ms de mediana |
| pistas del contenedor | ambas en 0,000 |
| boca en el instante de cada palabra | calza |

No hay desfase técnico. Pero en el camino **mi primer instrumento dio +0,2 a +0,6 s de falso
desfase** en los cortes acelerados, y casi me manda a "arreglar" un bug inexistente. Dos causas:
(1) `VerticalReel` mete un golpe de escala de 9 cuadros al empezar cada corte, que es movimiento
que el proxy no tiene; (2) para comparar hay que remuestrear el proxy a 30/velocidad fps y eso
mete ±40 ms de jitter. Lo que lo destrabó fue una composición de prueba **sin efectos**, comparando
el frame exacto: ahí `trimBefore` + `playbackRate` aciertan siempre.

`npm run sync` quedó con la lección adentro: mide el AUDIO contra la fuente y el invariante del
plan (imagen y sonido tienen que pedir el mismo instante), y **no** intenta medir el video por
correlación. Medir mal es peor que no medir.

**Lo que sí sonaba mal**, y explica la percepción:
- En una `TransitionSeries` los dos cortes están montados durante el cross-fade, así que sonaban
  **las dos voces a la vez** ~100 ms en cada empalme. Con 11 empalmes es un eco constante. Ahora
  cada corte entra y sale con un fundido del largo de la transición.
- Los cortes de una misma frase iban a 1,1 / 1,15 / 1,2 / 1,25 según el clip. El tempo de la voz
  subía y bajaba dentro de la misma idea y sonaba procesada. Ahora todo lo hablado va a 1,15.
- Los dos risers empezaban a volumen pleno. Un riser que no crece y no desemboca en un corte se
  oye como un ruido que aparece. Ahora crecen y el de apertura termina justo en el primer corte.

## 2026-09-10 · Se instaló el plugin `codex@openai-codex`, declarado a nivel de proyecto

Verónica pidió instalarlo "para poder usarla siempre", pasando los slash commands
(`/plugin marketplace add …`, `/plugin install …`, `/reload-plugins`, `/codex:setup`).
Esos son comandos de la CLI, no herramientas que un agente pueda ejecutar — pero **sí existe
la ruta no interactiva**, que además es la que sirve para el "siempre":

```bash
claude plugin marketplace add openai/codex-plugin-cc --scope project
claude plugin install codex@openai-codex --scope project -y
```

Con `--scope project` la declaración queda en `.claude/settings.json`, que está versionado. Ese
archivo es lo único que persiste: **el contenedor remoto se recicla**, así que instalar a nivel
de usuario (el default) se pierde con la sesión. Ahora cualquier sesión nueva sobre este repo
levanta el plugin sola.

`/codex:setup` resultó ser solo un archivo de comando que le indica al agente qué script correr,
así que se ejecutó a mano:
`node "$CLAUDE_PLUGIN_ROOT/scripts/codex-companion.mjs" setup --json`. Pidió el CLI de Codex,
que se instaló (`npm install -g @openai/codex`, v0.154.0).

**Queda pendiente y no lo puede hacer un agente: `codex login`.** Necesita la cuenta de OpenAI de
una persona. Sin eso el plugin está instalado pero sus comandos no pueden correr. Y como el CLI
vive en el contenedor, en cada sesión remota nueva hay que repetir el `npm install -g` y el login;
lo que no hay que repetir nunca más es la declaración del marketplace.

El plugin aporta `/codex:review`, `/codex:adversarial-review`, `/codex:rescue`, `/codex:transfer`,
`/codex:status`, `/codex:result` y `/codex:cancel` — Codex como segunda opinión sobre el código.

También sigue pendiente, de la sesión anterior: **qué dice exactamente en DSCF7529**. Whisper
entiende "y que nada yo me meto muerecito de aquí, así que ¡hasta luego!", que suena a jerga mal
transcrita. Si se confirma, ese cierre hablado arregla los ~6 s finales sin voz del reel.

## 2026-09-17 · Versión final. El clip que estaba marcado `ignoreSpeech` tenía el mejor remate.

Verónica dijo qué decía DSCF7529: **"IKEA? NADA, yo me armé este mueblecito de aquí"**. Whisper
oía "y que nada yo me meto muerecito de aquí" — "y que" era literalmente *IKEA*. Por esa
transcripción el clip estaba marcado `ignoreSpeech` y el final llevaba seis segundos mudos. Es la
segunda vez que pasa exactamente lo mismo ("once lugar" era "once lucas"): **lo que whisper no
entiende suele ser lo mejor del material**.

En el clip dice la línea de frente y **gira señalando el mueble** justo en "este mueblecito de
aquí", así que el reveal lo hace él. El final quedó partido en dos: la línea con subtítulos
(3,38→6,08 del clip) y una cola sobre el mueble ya presentado donde aterriza la gráfica. El "así
que, hasta luego" que sigue se dejó fuera: el reel cierra en "aquí".

### La cadena para que una corrección humana sobreviva

Corregir `_audio/<clip>.json` no basta. `syncCaptions` transcribe el render y **reescribe los
props**, así que cada render volvía a pisar la corrección con lo que whisper entiende mal. Y esto
ya estaba pasando sin que nadie lo notara: el gancho tenía `correctedByHuman: true` con "once
lucas" desde hace sesiones, y el video entregado decía **"11 lucas"**.

Ahora: `correctedByHuman` → `buildReel` marca el corte con `wordsLocked` → `syncCaptions` conserva
el TEXTO humano. Los TIEMPOS sí salen de la medición, porque los escritos a mano quedaron con 1,2 s
de desfase — justo el problema que la corrección venía a arreglar. Se ancla el arranque al inicio
de voz medido y se reescala solo si los dos largos se parecen; así la pausa dramática entre
"IKEA?" y "NADA" (0,97 s) sobrevive, cosa que un reparto parejo aplastaría.

### Dos trampas nuevas, las dos ya con guardia

1. **`npm run captions` suelto no es idempotente.** La segunda corrida lee como "ritmo humano" lo
   que la primera ya retimó. La primera versión de esto colapsó las 9 palabras de la línea en el
   mismo instante — el subtítulo aparecía de golpe, entero. Los tiempos humanos viven en
   `_audio/<clip>.json` y quien los devuelve a los props es `buildReel`, así que para rehacer
   subtítulos va siempre el ciclo completo.
2. **Un subtítulo apelmazado no es un desfase**, así que ninguna medición de sincronía lo pesca.
   `npm run sync` ahora falla si un corte tiene muchas palabras y pocos instantes distintos.

### Verificado antes de entregar

| | |
| --- | --- |
| tipografías aplicadas de verdad | ✅ Anton 1021,5 px / Inter 1378,7 px |
| audio de cada corte vs su fuente | ✅ peor 0,054 s (tope 0,08) |
| subtítulos vs la voz del render | ✅ mediana 0,055 s (tope 0,15) |
| subtítulos apelmazados | ✅ ninguno |
| pistas del contenedor | ✅ ambas en 0,000 |
| silencio digital | ✅ mínimo −36 dBFS |
| texto en pantalla = lo que se dice | ✅ "once lucas" e "IKEA? NADA…" |
| velocidad | ✅ 1,15 pareja en todo lo hablado |

34,2 s. Sigue pendiente mirar `DSCF7531`, `DSCF7534` y `DSCF7535` antes de descartarlos.

---

## Video 46 · "muebleci" — la ventana cortaba la última palabra

Veronica escuchó lo que ninguna revisión había pescado: la frase final sonaba **"este muebleci"**.
No era el render ni el montaje. La ventana del plan cerraba en **6,08 s** del clip y la palabra
"mueblecito" va de **5,80 a 6,28 s**: el corte caía justo por la mitad.

El origen fue confiar en la transcripción de whisper para decidir dónde termina la frase. Whisper
oía *"me meto muerecito de aquí, así que hasta luego"*. Medido sobre la envolvente de energía en
ventanas de 20 ms, la realidad es otra:

| tramo | lo que se dice |
| --- | --- |
| 3,52–4,08 | IKEA? |
| 4,28–4,84 | NADA, |
| 5,10–5,56 | yo me armé |
| **5,62–6,56** | **este mueblecito de aquí** |
| 6,56 en adelante | silencio (−57 a −65 dBFS) |

El "así que, hasta luego" **no existe**: es "de aquí" mal transcrito. La ventana quedó 3,35→6,75
(la voz entera más margen) y la cola con la gráfica arranca en 6,75. El cierre de HyperFrames pasó
de 3,4 a 3,2 s para calzar con esa cola; la última animación termina en 2,64 s, así que el remate
de marca igual se mantiene 0,56 s en pantalla.

### La guardia: un corte no puede partir una palabra

`npm run check` ahora mide esto, porque es exactamente lo que no se ve mirando frames.

Lo que costó afinar fue **contra qué comparar**. Comparar los bordes crudos de la ventana daba seis
falsos positivos en cadena: whisper **estira la última palabra de cada segmento hasta el borde del
segmento** ("conectores" figura durando 3,86 s, con medio segundo de silencio adentro). Y no hacía
falta: `buildReel` corta silencios, así que el corte real cae en el borde del tramo que detectó el
medidor de energía, y ese borde está en silencio por construcción. **El único borde peligroso es el
que pone la ventana**, o sea cuando la ventana recorta un tramo de voz por dentro.

Con esa regla quedan solo hallazgos reales:

- **cerrar** una ventana por la mitad de una palabra → error, frena el render. No hay lectura en que
  escuchar media palabra sume. Reproducido contra el plan viejo: lo habría frenado.
- **abrir** una ventana por la mitad de una palabra → aviso. A veces es un corte rápido buscado.
  Hoy avisa en los clips 6 y 7 (entran en "superfi|cies" y "cual|quier"). Son reales, pero cambian
  material ya aprobado, así que quedan **a decisión de Veronica**, no tocados.
- `"allowMidWordCut": true` silencia ambos cuando el corte es a propósito.

De paso, un clip marcado `ignoreSpeech` cuya ventana tapa más de 0,6 s de voz ahora avisa: así casi
se pierde el remate de este mismo video.

### Verificado antes de entregar

| | |
| --- | --- |
| tipografías aplicadas de verdad | ✅ Anton 1021,5 px / Inter 1378,7 px |
| audio de cada corte vs su fuente | ✅ peor 0,054 s (tope 0,08) |
| subtítulos vs la voz del render | ✅ mediana 0,055 s (tope 0,15) |
| la última palabra entera | ✅ decae −14 → −20 → −35 → −47 dBFS en 120 ms, no es un tajo |
| `npm run watch` | ✅ en 31,2 s se oye "mueblecito de aquí" completo |
| cierre calzado con su corte | ✅ 96 frames = 3,2 s exactos |
| `npx tsc --noEmit` | ✅ |

34,5 s. Sigue pendiente mirar `DSCF7531`, `DSCF7534` y `DSCF7535` antes de descartarlos, y decidir
qué hacer con las dos entradas por la mitad de palabra.

---

## Video 46 · versión extendida: entran los tres clips que nunca se habían mirado

Veronica: *"yo siempre quise que estos clips también estuvieran… la idea era que fuera dentro del
mismo video y ahí se muestra mucho mejor el proceso"*. Tenía razón y el error es mío: la regla de
mirar todos los clips antes de escribir el plan estaba escrita desde el primer render fallido y
igual no la seguí. `DSCF7531`, `DSCF7534` y `DSCF7535` llevaban semanas en disco sin abrirse.

Lo que había adentro:

| clip | qué es | audio medido |
| --- | --- | --- |
| `DSCF7534` (11 s) | Otra pieza, él de pie explicando con un **cuaderno de planos** | voz |
| `DSCF7535` (4 s) | El cuaderno en primer plano: medidas, "Tipos uniones", el despiece | −64 dBFS, mudo |
| `DSCF7531` (6 s) | Travelling por la repisa: **bobinas de filamento** | −65 dBFS, mudo |

El cuaderno es el hallazgo. El video *afirmaba* "los conectores que diseñé"; ahora se **ve**:
"Mueble cómoda Roja" con las medidas, y la página del despiece con *"Tenemos 9,6 m madera"*,
3 grandes / 6 chicas y la aritmética a mano.

### La transcripción de DSCF7534 estaba mal de dos formas

Venía marcada `correctedByHuman: true`, así que por regla no se toca sin preguntar. Pero al medir
la envolvente no cuadraba, y re-transcribiendo **solo la región limpia** (4,30–9,70 s, aislada en
un WAV aparte) aparecieron dos errores:

1. Ponía *"Fui a comprar las tablas"* en **2,54–4,46 s**, que es silencio medido (−53 a −63 dBFS).
   Whisper corrió la frase hacia atrás hasta el borde del segmento — el mismo vicio que ya había
   dado seis falsos positivos en la guardia de cortes.
2. Inventaba ***"Y eso es todo"*** al final. En la región limpia no aparece: la frase termina en
   "…lo que quería hacer".

Sin esto el subtítulo habría arrancado en "primero," (las palabras anteriores caían fuera del tramo
con voz y `buildReel` filtra por punto medio), o habría mostrado texto que nadie dijo.

**Lección nueva: `correctedByHuman` no garantiza que esté bien, solo que alguien lo tocó.** Cuando
los tiempos no cuadran con la energía, la forma de saber es transcribir el tramo limpio aislado,
no volver a correr whisper sobre el clip entero — el clip entero es justo lo que produce el error.

Los primeros 2,54 s son una **indicación fuera de cámara** (−26/−36 dBFS contra −15 del hablado:
10 dB = lejos del micrófono). El plan arranca en 4,2 s y ese tramo queda fuera, pero no se borró:
sigue en el archivo con una nota. **Queda preguntarle a Veronica qué se dice ahí.**

### Dónde entran, y por qué ahí

El orden es causal, no decorativo:

- `DSCF7534` + `DSCF7535` van **después** de "lo voy a hacer con la impresora del depot" y **antes**
  de "tenía que hacerle unos cortes a las tablas": compró las tablas → anotó todo → recién ahí
  cortó. El insert del cuaderno cae encima de esa frase.
- `DSCF7531` va justo después de "…y unos conectores **de plástico**" → corte a las bobinas de
  filamento. El sonido no se inventa: es B-roll mudo con la cama de música y un `click` en el
  cuaderno, nada de taladros sobre planos sin taladro.

De 34,5 s a **44,9 s**. Es largo para un reel; se aguanta porque los dos inserts mudos funcionan
como respiro entre bloques hablados, no como relleno.

### Verificado antes de entregar

| | |
| --- | --- |
| tipografías aplicadas de verdad | ✅ Anton 1021,5 px / Inter 1378,7 px |
| audio de cada corte vs su fuente | ✅ peor 0,054 s (tope 0,08) |
| subtítulos vs la voz del render | ✅ mediana 0,104 s (tope 0,15) |
| inserts mudos sin subtítulo inventado | ✅ cuaderno y filamento van sin texto |
| sin hoyos de audio | ✅ los tramos mudos van a −24/−44 dBFS, nunca silencio digital |
| texto bloqueado sobrevivió | ✅ el subtítulo dice "tablas" donde whisper oye "talas" |
| `npm run check` | ✅ sin avisos: ya no queda material sin usar |

### `npm run publish-drive`

Bajar de Drive era un comando y subir no existía. Ahora sí, con el scope de escritura separado del
de lectura (`drive.file`, el mínimo) y subida en streaming — googleapis hace resumable solo con un
stream, que es lo único que aguanta 43 MB. **No se pudo probar contra Drive**: un contenedor remoto
no tiene `.env`, así que falta `DRIVE_PUBLISH_FOLDER_ID` y credenciales con permiso de escritura.
El conector de Drive del agente no sirve para esto: sube como base64 dentro de la llamada.

---

## 2026-09-24 · El pipeline pasa a ser agéntico: "haz el siguiente video"

Veronica: *"no estás pensando agénticamente… este pipeline lo vamos a reutilizar
para todos los videos… deja el sistema listo para que cualquier video salga de gran
calibre, con APIs externas para lo que no quiero que hagas con tu propio código"*.
Tenía razón: se venía resolviendo el Video 46 en vez del sistema.

### Drive: el bloqueo de semanas no existía

La raíz (`1ZlHAzBLG40AgwH_Umh-YOCd4M1BGurzt`, ahora en `videos.json`) está
compartida "cualquiera con el link". Se lista con `embeddedfolderview` y se baja con
`drive.usercontent.google.com/download?...&confirm=t`, **sin credenciales**. Todo el
tiempo se buscó un `.env` que el contenedor no conserva y que no hacía falta.
Estructura verificada en los 5 proyectos: los clips raw están SIEMPRE en
`<Video N>/Videos/`; `Sonido/` son voces en off (van sobre B-roll); `Export/` está
vacía incluso en el 46 entregado, así que no sirve como señal: el estado vive en
`videos.json`. Video 45 tiene `NL45.prproj` en `Proyecto/`: alguien lo editó en
Premiere — **preguntarle a Veronica antes de hacerlo**.

### La regla de ingreso, en código

Regla del repositorio pedida por Veronica: enumerar lo que hay en Drive, bajar todo,
verificar que cada archivo se vea o se escuche, y mirar cada clip antes de empezar.
`ingest` (tamaño exacto por `Content-Range` + decodificación) → `MANIFEST.json` con
compuerta; `digest` → una hoja de contactos por clip; `check` exige compuerta,
digest, y que cada clip esté en el plan o en `descartados` con razón. Probado: un
plan que olvida un clip no pasa.

### Gráfica y sonido desde APIs, elegidos por video

- Íconos: Iconify, solo sets con licencia MIT/ISC/Apache verificada en su API.
  El primer resultado no es confiable ("drill" traía un martillo neumático y un
  ícono de "drill down"): ranking por nombre exacto + una hoja de candidatos por
  video.
- Stickers: Noto Animated Emoji (parejo) y LottieFiles (estilo variable).
- Fotos: SourceSplash **descartando Picsum** — cuando no encuentra, devuelve fotos
  al azar sin avisar — y Wikimedia con licencia comercial.
- Veronica: "no priorices lo descargado". La biblioteca es caché y registro de
  licencias; cada intención se busca para el video que la pide.
- Sonido: catálogo de 242 efectos medidos (pico, ataque, cola, nivel, brillo); 92
  aptos. Pico alineado al evento, nivelación entre fuentes, rotación sin repetir
  entre videos, mapeo por eventos de la directiva, `buscar:` para algo específico
  y `ninguno` para anular.
- Cierre con variables de HyperFrames: cada plan trae sus textos; el del 46
  (`public/brand/cierre.webm`) no se tocó.

### Tokens

`CLAUDE.md` bajó de 245 a ~95 líneas (se carga en cada turno); el detalle pasó a
`.claude/skills/reel-nextlayer/references/lecciones.md`. Mirar el material pasó de
decenas de frames sueltos a una hoja por clip; revisar la gráfica, a una hoja de
candidatos antes y un `GRAFICA.jpg` después.

### Descartado, con razón

- `media-use` como base de assets: su catálogo exige login OAuth de HeyGen, que
  muere con el contenedor.
- Screenshots con Chrome headless: se cuelga en este entorno. Las hojas salen con
  el ffmpeg de sistema (completo) y los stills con `npx remotion still`.
- Puter.js para imágenes por IA: en Node exige un token de login en navegador.
- Lots of Sounds: entra al catálogo, pero su muestra gratuita da 12 por término y no
  declara licencia por sonido; en empate gana Mixkit.

### Verificado

Ingreso real de Video 43 y Video 41 (sin credenciales, compuerta OK). Plan
desechable sobre los clips del 41: assets fijados, render de 5,7 s, `GRAFICA.jpg`.
Esa hoja mostró en el primer uso que la foto tapaba la cara (defaults bajados al
torso) y que un sticker vivía 0,2 s (ahora `buildReel` lo avisa). El 46 quedó
blindado: `status` ya no sugiere re-renderizarlo y `npm run reel` se niega sin
`--rehacer-entregado`.

### Pendiente

- **Video 41 en curso**: bajado y con digest; falta mirarlo y escribir el plan.
  Son 2 clips (13 s hablado "¿cuántas cosas sobre mí?" + 24 s de trípode con
  bobinas): material corto, puede que haya que preguntar qué video es.
- **Video 45**: confirmar con Veronica por el proyecto de Premiere.
- Subir a Drive sigue necesitando credenciales con escritura (`publish-drive`).

---

## Video 41 · "5 cosas sobre mí" — primer video hecho con el pipeline nuevo

Veronica: *"es un viral típico, 5 cosas sobre mí, pero es un chiste: en vez de decir
5 cosas sobre mí, aparezco con 5 cosas literalmente sobre mí. Corto y cómico. Debería
decir 5."*

**Material** (compuerta OK, 2 clips, los dos mirados en su hoja):
- `DSCF7555` tiene la línea dos veces, transcrita aislada: 4,2–5,2 s "**cuatro** cosas
  sobre mí" (4 dedos) y 10,8–11,95 s "**cinco** cosas sobre mí". Va la de cinco. Entre
  medio hay algo bajo e ininteligible que no se usa.
- `DSCF7556` es el remate: acostado en la alfombra, filmado desde arriba, con 5 cosas
  encima (bobina naranja, bobina negra, trípode, recipiente rojo, algo dorado en la
  cabeza). La cámara grabó apaisado sin metadato de giro: se rota -90°. Tramo quieto
  3,2–6,4 s.

**Montaje (4,7 s)**: gancho "5 COSAS SOBRE MÍ" mientras muestra la mano abierta (sin
subtítulo: el gancho ya lo dice) → golpe grave sutil en el corte al cenital → 1️⃣–5️⃣
(Noto) cada 0,25 s con su pop, de abajo hacia la cabeza → marca (cierre propio, solo
marca: un precio sería texto que el video no dice).

**Lo que se agregó al sistema por este video** (sirve para todos): `rotate` por clip,
overlays con `x`/`y`/`size`, `subtitulos: false`, el gancho no pasa del primer corte,
sin whoosh en el corte del reveal cuando hay golpe, y el cierre solo se re-renderiza
si cambian sus textos (antes, con cualquier cambio del plan).

**Errores pescados antes de entregar**: los números 1 y 2 quedaban sobre las patas del
trípode (se calibró sobre el render con grilla; el proxy no coincide por el zoom) y los
pops quedaban 20 dB bajo la voz — inaudibles en un celular. Medido aislando el audio sin
música; ahora pican entre −4,6 y −10,7 dBFS, sobre un fondo de −18 a −41.

**Verificado**: fonts-check, check, tsc, sync (audio −0,056 s, subtítulos dentro del
tope), `watch` escucha "¡Cinco cosas sobre mí!", `GRAFICA.jpg` con los cinco números en
su objeto.

**Pendiente**: que Veronica lo apruebe → `videos.json` "entregado". Queda en "en-curso".

### Video 41, versión 2: sin animaciones, sin marca

Veronica: "saca todas las animaciones ... no va brandeado ... deja una pausa un poco
incómoda después de *mí* (un segundo, dos mejor) ... y córtalo sin nada". Y explícito:
**no es una regla para la comedia** — se decide video a video.

**Montaje (5,6 s)**: "cinco cosas sobre mí" → ~0,9 s de silencio de sala (se queda
apuntándose y baja los brazos) → corte seco al cenital, 3,2 s, fin. Sin gancho de
texto, sin números, sin zoom ni golpe de entrada, sin whoosh/riser/golpe, sin música,
sin cierre.

**La pausa**: pidió 1 s o mejor 2; la toma termina en 13,0 s y "mí" en 12,05 s, así
que da ~0,9 s. No hay otra toma de esa línea con más cola (la A dice "cuatro").

**Lo que se agregó al sistema** (interruptores por plan, el default no cambia):
`"camara": "fija"`, `"marca": false` (sin cierre ni tinte; manda sobre `cierre`),
`"musicSrc": "ninguna"`, `"hook": ""` (check avisa en vez de frenar),
`"transitionInFrames": 0` (corte seco, con 1 frame de fundido de voz para que no
haga clic) y `pausaDespues` por clip. Documentado en la plantilla y en la skill como
opciones, no como regla de género.

**Descartado**: sonido directo en el plano cenital — en esa ventana mide −61 dB, es
silencio igual. Un subtítulo estático "5 cosas sobre mí" para quien lo ve sin sonido:
queda como pregunta, ella pidió sacar todo.

**Pescado al verificar** (medir el audio por tramo, no leer el plan): con todo el
sonido en "ninguno", `buildReel` dejaba `sfx` sin definir y Remotion lo rellenaba con
el ejemplo de `Root.tsx` — sonaban un whoosh y un riser que el plan no pedía. Ahora
`sfx` va siempre, vacío si hace falta (misma familia que el `cta` "Next Layer").
Y `sync` daba ❌ midiendo subtítulos que no se dibujan (`subtitulos: false`): ahora
los salta. Quedó: solo la voz, la pausa con su tono de sala (−55 dB, sin bombeo del
loudnorm), el cenital en silencio. check, tsc, fonts-check y sync en verde (audio
−0,056 s); `watch` escucha "Cinco cosas sobre mí." y después nada.

**Pendiente**: aprobación de Veronica → `videos.json` "entregado".

## 2026-10-29 · Capa de contexto: grafo (graphify) y protocolo de memoria

Cris pidió instalar lo que sirva de la lista "nueve repos para tu IA" de
digitalsoulia, con énfasis en memoria persistente y Graphify, siguiendo
*Context Engineering*.

**Lo que se instaló**: Graphify (`graphifyy` en PyPI, repo Graphify-Labs/graphify,
Apache-2.0/MIT). `npm run grafo` → `graphify-out/graph.json` + `GRAPH_REPORT.md`,
603 nodos, 1119 aristas, 22 comunidades; código por AST y encabezados de los `.md`,
sin LLM salvo el nombre de cada comunidad (Haiku vía `claude` CLI si existe).
`.graphifyignore` saca `gsap.min.js` y la media bajada, que eran puro ruido
("Minified Module Internals" ×4). La skill `/graphify` quedó en `.claude/skills/`.
`docs/contexto.md` es el mapa: cuatro capas, orden de lectura, protocolo de cierre.

**Descartado**: los hooks `PreToolUse` que `graphify install` mete en
`.claude/settings.json` (bloquean Read/Grep hasta consultar el grafo; en un
contenedor sin `graphify` fallan en cada herramienta) y su bloque largo en
`CLAUDE.md` (este archivo es corto a propósito; quedó un párrafo). De la lista de
digitalsoulia nada más aplica a este repo: no hay skill de memoria ni Graphify en
esa página; `book-to-skill` serviría para el Brand Book PDF cuando esté en Drive;
`no-ai-slop` solo tiene ejemplos en inglés.

**Cerrado 2026-11-03**: Cris guardó las dos skills (`nextlayer-contexto-vivo`,
`nextlayer-memoria`) y aprobó el merge. Queda: cuando aparezca una comunidad
nueva, revisar el nombre que le pone Haiku.

## 2026-10-29 · Skills de referencia pedidas por Cris (foto de un reel)

Cris pasó una lista de cinco skills vistas en un reel: *IT Reelsmaker*, *Embedded
captions*, *Remotion*, *HyperFrames* y *Media use*, con la regla "las con más
estrellas en GitHub". Cuatro ya estaban: `embedded-captions`, `media-use` y todo
`hyperframes-*` vienen de `heygen-com/hyperframes` (75k★, la más estrellada de su
rubro) y `remotion-*` de `remotion-dev/skills` (5,9k★). `media-use` sigue descartada
como fuente de gráfica (pide login de HeyGen).

"IT Reelsmaker" no existe con ese nombre en GitHub (búsqueda web + lista
`zhuyansen/awesome-claude-video-skills`). Lo más cercano a lo que hace este repo
(clips crudos de celular → reel de Instagram) y con más estrellas:
`tenfoldmarc/video-edit-skill` (109★). Las que tienen más estrellas en la categoría
no calzan: SeeCut (407★) es para chino y usa Gemini vía Antigravity; ReelMimic
(269★) copia el estilo de un video de referencia, no edita tomas habladas.

**Qué se hizo**: `tenfoldmarc/video-edit-skill` entra a `npm run skills` como
referencia (looks, zona segura, trucos de "palabras detrás de la cabeza"). No
reemplaza a `reel-nextlayer`; es material para la guía de estilo que Cris quiere
definir. No se ejecutó `npx skills add` en este turno (bloqueado por el entorno):
corre en la próxima sesión con `npm run skills`.

## 2026-10-29 · La marca de los reels pasa al Brand Book, con energía

Cris revisó el documento de contexto y pidió alinear los estilos del pipeline con
el Brand Book v1 (junio 2026), pero sin perder lo "animado, dinámico, pop" que
necesitan TikTok e Instagram: el Brand Book describe una marca técnica, y eso
sirve para empresas, no para un reel.

**Qué cambió.**
- Paleta: `#0047AB/#00D4FF/#FF6600` → `#011D62` (azul profundo), `#0382F7`
  (azul eléctrico), `#FB830F` (naranjo Next), como default en `VerticalReel`,
  `VerticalClip`, `Root.tsx`, `buildReel.ts`, `cierre.ts`, `processClip.ts` y el
  cierre de HyperFrames. El plan del 46 trae su propio `accentColor` y no se tocó.
- Display: Anton → **Montserrat Black 900** (`fetchFonts.ts`, `fonts.ts`,
  `brand/cierre/`). Montserrat es ancha donde Anton era condensada: el gancho
  bajó de 124 a 104 px con tracking −3, la placa de cierre de Remotion de 132 a
  112 px, y en el cierre de HyperFrames el precio de 250 a 196 px y la marca de
  146 a 124 px.
- La skill tiene una sección nueva, *Marca en los reels: el Brand Book, con
  energía*: qué se mantiene del Brand Book (colores, tipografías, precisión) y
  qué se intensifica en un reel (peso 900, contorno, springs, el naranjo como el
  color que se mueve).

**Verificado**: `npm run fonts` (Montserrat 900 latin, Inter var), `fonts-check`
en verde (Montserrat aplicada de verdad, 1490 px contra respaldo), `tsc` limpio,
`check` del cierre de HyperFrames sin errores, y dos stills de `VerticalReel`
con un gancho de 8 palabras: cabe en 1080 sin partir palabras, el resaltador
naranjo barre bien sobre Montserrat.

**Pendiente de decisión humana**: renderizar el Video 41 (en curso) con la
marca nueva para que Veronica compare; el 46 queda como está (entregado). Si en
el render real el gancho se siente chico, subirlo a 110 px es un cambio de una
línea en `VerticalReel.tsx`.

## 2026-10-30 · Video 44 "Mándamelo a hacer" — primer reel armado con el pool completo

Cris pidió un hilo que mirara de verdad los clips sueltos, encontrara el mejor
gancho aunque hubiera que mezclar carpetas, editara un pendiente y dejara escrito
el flujo real para repetirlo con calidad máxima. Se permitió ayuda de un agente
Sonnet.

**Material** (compuerta OK en los cuatro): 43 (1 clip), 44 (2), 41 (2), 45 (11).
Cada hoja mirada; transcripción tramo por tramo.
- **44 y 45 son la misma historia** (sesión del 18-ago, mismo bidé, misma pieza
  negra impresa que sostiene el panel). El 44 es la versión a cámara, medio
  cantada ("tengo un repuesto que no puedo encontrar o que no existe… ¡mándamelo
  a hacer! yo lo diseño, yo lo arreglo"); el 45 la actuada (el cliente pide "una
  pieza de 10 cm por 5", persecución por la casa, cajón secreto, "¡está
  perfecto!", y un cenital donde se ve el soporte roto y la pieza entrando).
- **43**: parodia de Russell (*Up*) en la puerta, cámara en el suelo, grabado de
  costado (rotar −90). Nada de impresión 3D en cuadro: se preguntó para qué es.
- **41**: ya renderizado, esperando a Veronica; no se tocó.

**Decisión**: Video 44, reforzado con 4 planos del 45 (`"proyecto": "video-45"`).
Gancho **¿Tu repuesto no existe?** sobre "tengo un repuesto que no puedo
encontrar o que no existe": problema del espectador, dicho en cámara. Un agente
Sonnet con el inventario y sin mi conclusión llegó al mismo gancho y a casi la
misma estructura; aportó que el "Perfecto" del 7508 era dudoso (cae sobre negro).

**Montaje (30,7 s, 9 cortes)**: gancho → "se me rompió algo y no pude arreglarlo
con pegamento" → cliente "necesito exactamente una pieza como de 10 centímetros
por 5" → "yo lo diseño, yo lo diseño, yo lo arreglo" con la pieza → cenital x2:
soporte roto, entra la pieza, panel firme → "¡mira, mira, está perfecto!" →
"¡mándamelo a hacer! … esto lo hice yo" → el panel arreglado bajo el cierre
(¿NO EXISTE? · MÁNDALO A HACER · Next Layer, REPUESTOS IMPRESOS EN 3D).

**Descartado**: 7505 7,2–9,2 s ("¡mándalo a hacer weón!", repite la idea), 7506
16,5–21,9 y 32,8–39 s (planos oscuros/movidos), 7508 ("Perfecto" sobre negro),
la persecución y el cajón del 45 (otra historia: es el material del 45), el
efecto "plastic click" (un click de lápiz que sonaba sobre el soporte roto).

**Lo que se agregó al sistema** (sirve para todos los videos):
- `"proyecto"` por clip en el plan: clips de otra carpeta con sus proxies y
  transcripciones. `npm run next -- --solo-material` baja un video sin marcarlo
  en curso.
- `npm run tramos`: retranscribe cada tramo aislado (whisper `-ml 1`), filtra lo
  que whisper inventa en silencio y marca `tramosAislados` (se bloquea como una
  corrección).
- `npm run frames`: tira de frames en los instantes que uno elige, con giro.
- `syncCaptions` empareja palabra por palabra contra el audio montado
  (`alinearPorTexto`) en vez de copiar el ritmo interno del texto bloqueado. El
  primer render daba ❌ en sync (|error| mediano 0,181 s, un corte con 0,7/0,9 s);
  con esto, 0,096 s.
- `references/flujo.md` en la skill: el flujo real paso a paso con su checklist
  de calidad. Lecciones nuevas en `lecciones.md`.

**Pescado al revisar** (3 renders): sticker invisible (enganchado a la última
palabra del corte), "?" del gancho suelto, la placa del cierre tapando el CTA,
el ✅ tapando la mano que entrega la pieza, una mano al borde del plano final, y
renders que caían en el bundle con la caché de webpack tibia (se apagó en
`remotion.config.ts`).

**Pendiente de personas**:
- Veronica/Cris aprueban el render → `videos.json` "entregado".
- ¿Las líneas cantadas del 44 son una canción conocida (parodia) o propia?
- ¿Para qué se grabó el 43 (Russell)? Puede ser gancho de otro video.
- El 45 sigue pendiente con su material (persecución, cajón secreto); tiene un
  proyecto de Premiere, confirmar con Veronica si ya se publicó.

## 2026-10-30 · Video 44, v2 y v3 — "poco cómico" y la instalación en el lugar equivocado

Cris vio la v1 y dijo: "bueno, pero poco cómico; mejora el timing, las gráficas,
las referencias; pones el video instalando el repuesto entre el pedido y cuando lo
traigo, eso no hace sentido". Tenía razón en las dos cosas: la v1 era una
presentación del servicio, no una escena.

**v2 (historia en orden de causa y efecto, 35,6 s, 15 cortes)**: problema → "¡mándalo
a hacer, weón!" (se contesta solo) → el cliente pide "10 por 5" → "Dale, voy" →
búsqueda relámpago por la casa (ampolleta, escalera, aparador, caja del cajón
secreto, la pieza en alto, el grito agachado) → vuelve a la MISMA puerta con la
pieza ("¡mira, mira, está perfecto, weón!") → recién ahí la instalación → CTA → el
panel arreglado bajo el cierre. Material del 45 (`"proyecto": "video-45"`); el 7506
completo ("se me rompió… con pegamento", "yo lo diseño, yo lo arreglo") salió: con
la búsqueda el problema ya estaba dicho y el video se pasaba de 35 s.

**Panel de tres críticos (Sonnet) sobre el render v2**, cada uno con una mirada
(timing cómico, historia, gráfica y sonido) y sin mi opinión; cada hallazgo se
verificó contra la fuente antes de aplicarlo. Lo que salió, y la v3 lo arregla:
- **Los tres remates sin aire**: `pausaDespues` se topa con la ventana, y la
  ventana terminaba 0,08 s después de la última palabra (el aviso salía en la
  consola, no en el render). Ahora: ventana 2,3 s / 5,3 s / 4,5 s y 0,5 / 0,6 /
  ~0,35 s de aire real; el corte que sigue a un remate va sin whoosh (campo nuevo
  `"whoosh": false`).
- **"Dale, voy" inaudible y sin subtítulo**: la bisagra de la historia sonaba 15 dB
  bajo el resto y su tramo de energía medía 0,54 s (< 0,8 s) → caía a B-roll. Se
  ensanchó el tramo en `_audio`, se sube con `"ganancia": 10` (campo nuevo, copia
  del audio) y lleva 🫡.
- **Gráfica**: ya no hay etiquetas que repiten la palabra sobre la palabra graciosa.
  😤 entra con "Mándalo" y sale antes de "weón"; 🎯 en "exactamente" (Noto no tiene
  📏 animado); 💡 la idea, 🤫 justo antes de abrir el aparador, 🏆 la bajada con la
  pieza, ✅ cuando la pieza calza en la instalación (antes tapaba "perfecto, weón"),
  💪 en "esto lo hice" sin sonido y corta antes del callback.
- **Instalación con causa-efecto**: fuente 2,4–9,2 s a x2 (la grieta, la pieza
  entra, el panel queda firme) y termina donde empieza el producto bajo el cierre.
- **Gancho** `"ganchoSegundos": 3.6` (campo nuevo): sigue en pantalla mientras él
  dice "o que no existe".
- **Licencia de los SFX**: casi todos los efectos de la v2 eran de Lots of Sounds,
  que no declara licencia por sonido. `elegir` y `buscarEfecto` ahora los excluyen
  salvo `SFX_LOTS=1`: los de la v3 son todos Mixkit.
- **Bug del renderer** (afectaba a todos los reels): el subtítulo del grupo
  siguiente entraba hasta 0,3 s tarde (`findIndex` elegía el grupo anterior mientras
  durara su permanencia); la palabra final "hacer!" salía un frame. Corregido en
  `KaraokeCaption`.

**Segundo panel (3 críticos, sobre la v3)**: los seis defectos de la v2 estaban
arreglados (aire medido: 0,56 / 0,58 / 0,34 s; "Dale, voy" a -18 dBFS y con
subtítulo; ninguna gráfica sobre la palabra graciosa; instalación con efecto;
solo Mixkit; subtítulos sin retraso). Sin defectos altos. Se aplicó lo demás:
el pedido entra en "necesito" (x1,3 y +3 dB: "Hermano," sonaba 20 dB bajo y dejaba
1,1 s de hueco tras el remate), la ampolleta se prende cuando abre los brazos
(la toma arranca antes, x1,8), el aparador muestra la revelación 0,5 s, 🏆 entra
cuando sube la pieza, 🤏 sobre "10 centímetros" (Noto no trae 📏), el grito de la
búsqueda baja 5 dB, el producto final a x0,45 (cámara quieta), "Dale, voy" con
tiempos medidos por energía. Revisión de código: el limitador de `ganancia` subía
0,9 dB de más (ahora `level=0:latency=1`), la copia con ganancia se rehace si el
audio de origen cambia, `check` frena un id `lots-*` fijado a mano y valida
`ganchoSegundos`.

**Lo que no se tocó, a propósito**: la placa de cierre (bajada azul sobre marino,
poco contraste en el teléfono: es del cierre de marca, decisión de Veronica); los
subtítulos sobre el panel roto en el pedido; fundidos de 3 frames en vez de cortes
secos (con 1 frame el audio puede hacer click).

**v3 (final)**: 34,1 s, 15 cortes, `check` y `tsc` limpios. `sync`: audio por corte
✅ (peor 0,056 s, tope 0,08) — el checker acumulaba redondeo de frames y marcaba
0,09 s de más; ahora acumula en frames. Subtítulos: |error| mediano 0,19 s contra
tope 0,15 → el checker dice ❌. No es un desfase real que se vea: el mismo audio
pasó de 0,095 a 0,19 s al cambiar un par de cortes (whisper `-ml 1` varía ±0,2 s
palabra a palabra según el contexto), y la medición por energía de las líneas
clave da ±0,1 s. Los subtítulos de remate (última palabra) pueden verse hasta
0,2 s antes de la voz. Quien apruebe el video debería mirarlo con sonido.

**Pendiente de personas**:
- ¿DSCF7520 dice "¡La encontré!"? (whisper oye "la corteo" / "La encontré, weón"; sin
  respuesta el grito sigue sin subtítulo.) ¿Y "Dale, voy" o "Dale, wey"?
- ¿Qué es el disco beige que levanta en el CTA (DSCF7505)? Si no es una pieza
  impresa, "esto lo hice yo" apunta a otra cosa.
- ¿Las líneas cantadas del 44 son una canción conocida? ¿Para qué se grabó el 43?
- Crédito en la descripción del post: Noto Emoji Animation, Google (CC BY 4.0).
- Veronica/Cris aprueban → `videos.json` "entregado". No se publicó nada.

## 2026-11-03 · Video 44 v3: Cris lo rechaza para publicar; se anota y se esperan referencias

Cris vio la v3 ("bastante bueno") y devolvió cuatro defectos de fondo. **No se
volvió a editar ni a renderizar el video**: su pedido fue dejarlo anotado, porque
va a empezar a subir referencias ("claramente no lo estás haciendo demasiado
bien"). El 44 queda `en-curso`, **no** `entregado`, y nada se publicó.

**Qué dijo, y dónde quedó escrito cada cosa**:

1. **Colores oscuros, sin corrección por toma.** `npm run color` existía pero no
   estaba en el flujo, y los críticos nunca recibieron la pregunta "¿se ve oscuro?
   ¿salta de oscuro a claro?". Ahora: `flujo.md` paso 8b + checklist; skill,
   *Reglas duras de Cris*, regla 2.
2. **Emoji como iconografía: estrictamente prohibido.** La v3 usó ocho stickers de
   Noto (😤 💡 🤫 🏆 ✅ 💪 🫡 🤏). Cris prefiere fotos de Google o íconos que se vean
   profesionales. Escrito en `CLAUDE.md` (regla 7), en la skill (regla 1 y fila de
   stickers), en `lecciones.md` y en `plans/_plantilla.json` (el ejemplo ya no es
   un emoji). Se usó el emoji porque era lo más rápido de animar; ahí se gana
   tiempo y se pierde la marca.
3. **Se mezclaron dos videos.** El **44** es Cris diciendo "mándamelo a hacer" y
   pasando por cosas de su casa hechas por él. El **45** es la imitación de un reel
   de Instagram donde piden una pieza extraña que no tienen: ese video se hace
   **casi completo**, con a lo más un par de clips del otro. La v3 lo mezcló en
   partes iguales. En la sesión del 30-oct se trató 44 y 45 como "el mismo rodaje"
   y como un pool único porque Cris había dicho "no me importa si mezclas videos de
   todas partes"; ese permiso era para *buscar* el mejor gancho, no para entregar un
   reel con dos historias. Regla 3 de la skill: un reel = un video, y mezclar
   rodajes solo si Cris lo pide para ese reel.
4. **La música suena a tutorial.** La cama por defecto no calza con un reel de
   comedia. Regla 4: `musicSrc` se elige por video y se oye contra la voz.

**Respuestas a las preguntas abiertas**: DSCF7520 **sí** dice "¡La encontré!"; el
disco beige del cierre es **la tapa de una piscina**, no una pieza impresa (la
placa decía "esto lo hice yo" sobre un objeto que no hizo: regla 5, no afirmar lo
que no se sabe). No hace falta la aprobación de Veronica para mergear los PR. Cris
no tiene el link de "It Reels Maker".

**Lo que espera a una persona**:
- Cris sube referencias (cómo hacer reels de ese tipo). Formato acordado con él: el
  reel de referencia como **mp4** (o el link de Instagram) con una **nota de qué copiar**
  (ritmo, color, tipografía, música, gráfica), en una subcarpeta por reel de la carpeta
  de Drive del proyecto. Cuando lleguen: rehacer el
  **45** casi completo (la imitación), con su ritmo, y el **44** como video aparte,
  con color igualado, sin emoji y con otra música. Antes de tocar nada, leer
  `lecciones.md`, *Feedback de Cris sobre el Video 44 v3*.
- El plan para centralizar el contexto de Next Layer sigue abierto (no es de este
  hilo).
- El 43 y los otros pendientes siguen igual.

## 2026-11-03 · La guía de comedia (PR #5) se mergea y se alinea con el feedback de Cris

Cris pidió hacer todos los PR sin la aprobación de Veronica, así que el #5 salió de
borrador y se mergeó tal cual. La guía `references/comedia-y-ritmo.md` se había
escrito antes de que Cris rechazara el Video 44 v3 y dos pasajes chocaban con él, por
eso va un seguimiento que no cambia su sustancia:

- §1 trataba el 44 y el 45 como una sola historia ("cliente necesita una pieza…").
  Ahora son dos videos, cada uno con su línea; la del 45 sale de los clips y queda
  "a confirmar con las referencias".
- §5 recomendaba el emoji animado de Noto con crédito. Ahora dice que no se usa. El
  hint de `npm run assets` (una línea de texto) tampoco lo recomienda, y la plantilla
  de planes cambió su ejemplo `noto:keycap-1` (un emoji) por `ph:number-circle-one`.
- Música (§3) y checklist (§4: cero emoji, color igualado, un solo video, música) con
  lo que Cris pidió. La guía declara que las *Reglas duras de Cris* de la skill mandan.

**Lo que no se hizo**: bloquear `emoji:` en `npm run check`. Sería la compuerta de
verdad, pero el plan del 44 v3 (que Cris pidió no tocar) todavía los usa y `check` lo
frenaría; conviene decidirlo cuando se rehaga el 44.

## 2026-12-05 · Video de motion graphics 3D + 2D: "¿Tenemos un problema?"

Cris pidió un video de motion graphics 3D y 2D sobre lo difícil que es el negocio 3D,
"excelente, bajo la marca de Next Layer, y rápido". No hay clips: es animación pura,
composición nueva `MotionNL` (`src/motion/`), 30 s, 1080×1920.

- Guion: gancho "¿Tenemos un problema?" → "El negocio 3D es difícil" → te piden una pieza
  que no existe / sin plano, sin medidas / la quieren para ayer / imprimir toma 14 horas
  → hora 11, una capa se corre (layer shift en 3D) → "Sí. Y nos encanta resolverlo." →
  el monograma **NL se imprime capa por capa** en three.js (diseño, impresión 3D,
  prototipado) → proyectos para empresas (trofeos, merch, repuestos, maquetas) →
  "Siempre hay una siguiente capa." + Next Layer + @nextlayercl.
- 3D de verdad con `@remotion/three` + `three` (+ `@react-three/fiber@9`, el 8 no acepta
  React 19). Cada capa es la sección horizontal de las letras, así que se ven líneas de
  capa; la capa nueva sale naranja y se enfría a azul. El 2D usa tipografía extruida en
  CSS 3D (`Type3D`), grilla en perspectiva y resaltador naranjo.
- **El contenedor no tiene GPU**: `--gl=angle` falla al crear el contexto WebGL; hay que
  renderizar con `--gl=swangle`. El bundle va con `enableCaching: false` (el error de
  wasm-hash de siempre).
- Música: Kevin MacLeod "Volatile Reaction" (CC BY 4.0, crédito en la descripción).
  El tema sube de golpe a los 29,8 s; se arranca a los 12,3 s para que ese drop caiga
  justo en el reveal del NL. Antes del reveal la música baja al 10 % para el "Sí.".
- Sin emoji: íconos Phosphor (MIT) pintados con máscara en colores de marca.
- `scripts/_stills.mjs <frames…>` saca cuadros sueltos con un solo bundle para revisar
  encuadres rápido.
