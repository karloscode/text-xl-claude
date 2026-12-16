<div align="center">

[EN](README.md) · **ES**

# Text-xl para Claude

**Tu canal de YouTube sin cara, de la idea al MP4 terminado, sin salir de Claude.**

Guiones escritos para que el espectador llegue al final · narración en 13 idiomas · el vídeo
montado con subtítulos palabra a palabra, en tu propio ordenador.

[Crear cuenta en Text-xl](https://text-xl.com/?utm_source=github&utm_medium=readme&utm_campaign=claude-plugin) ·
[Instalar](#instalar) · [Qué puedes pedirle](#qué-puedes-pedirle-a-claude) · [Cómo funciona](#cómo-funciona) · [Preguntas](#preguntas)

<img src="assets/example-frames.jpg" width="100%" alt="Seis fotogramas de un vídeo hecho de principio a fin con Text-xl y este plugin: título, cartela de capítulo, citas y cierre, con subtítulos palabra a palabra" />

<sub>Fotogramas de un vídeo de 5 minutos hecho de principio a fin con este plugin: guion, narración
y montaje. La paleta, las fuentes y los subtítulos salen del estilo visual del propio canal.</sub>

</div>

---

## Por qué existe

Si le pides "un guion de YouTube" a un chatbot, te da una redacción genérica: una intro lenta,
relleno en el medio y un gancho que el vídeo nunca cumple. Y luego aún te faltan la voz, los
subtítulos y el montaje, en tres herramientas más.

Text-xl es un **harness hecho solo para guiones de YouTube**, y este plugin lo conecta con Claude:

| | Un prompt en un chatbot | Text-xl + este plugin |
| --- | --- | --- |
| Quién escribe | Un modelo, de una pasada | Un director (Claude Opus 5.5) planifica; escribe el modelo que mejor encaja con el tema y el estilo; editores y correctores lo repasan |
| La voz de tu canal | Se la explicas en cada prompt | **ADN del canal**: tono, punto de vista, palabras que nunca usa, lo que nunca afirmará; se guarda una vez |
| Retención | Suerte | Revisada: gancho y promesa del título, puntos de fuga, originalidad ("¿lo podría haber hecho cualquiera?"), riesgo de contenido reutilizado |
| Empaquetado | Lo haces tú | Títulos con fórmulas distintas para test A/B, texto de miniatura, descripción, etiquetas y capítulos |
| Voz | Otra suscripción | Narración en 13 idiomas con voz femenina y masculina, clonación de voz, ilimitada, generada en tu navegador |
| Vídeo | Otra herramienta y subtítulos a mano | Montado aquí con subtítulos palabra a palabra sobre el audio real y sonido a -14 LUFS, la norma de YouTube |

## Qué puedes pedirle a Claude

> *"Búscame un nicho de estoicismo donde un canal pequeño tenga hueco."*
>
> *"Escribe el próximo vídeo de mi canal de historia: cómo acabó de verdad la Biblioteca de Alejandría. 10 minutos."*
>
> *"Ha sacado un 71 de calidad. Arregla lo flojo sin perder la voz del canal."*
>
> *"Nárralo con mi voz clonada y luego monta el vídeo con el estilo visual del canal."*
>
> *"El mismo vídeo en Short vertical."*

## Qué incluye

**1. Conector de Text-xl (MCP)**: tu cuenta de Text-xl dentro de Claude.

- `list_channels`, `get_channel`, `import_channels`: tus canales con su ADN y su estilo visual.
- `plan_script`, `submit_script`: el director de Text-xl planifica, Claude escribe siguiendo el
  plan y el ADN, y Text-xl lo revisa.
- `create_script`: o que Text-xl escriba el guion entero.
- `review_script`, `fix_script`: nota de calidad y arreglos concretos.
- `generate_titles`: títulos con fórmulas distintas, listos para test A/B.
- `search_niches`: radar de nichos con la API oficial de YouTube (vídeos que superan la mediana de su canal).
- `request_narration`, `get_narration`, `list_voices`: narración, WAV y una línea de tiempo con
  frases y palabras medidas.

**2. Skill `textxl-video`**: del guion y la narración al MP4 terminado.

- Crea un proyecto de [HyperFrames](https://github.com/heygen-com/hyperframes) (código abierto,
  HTML + GSAP) o de [Remotion](https://www.remotion.dev) si ya lo usas.
- Subtítulos palabra a palabra con los tiempos medidos: nada estimado ni transcrito otra vez.
- Primero acuerda las escenas contigo (una tabla con lo que se dice y lo que sale en pantalla),
  con la paleta, las fuentes y el ritmo de tu canal.
- Mezcla el sonido: narración, música opcional que baja cuando habla la voz y efectos cortos en
  los cambios de escena generados al momento, todo a **-14 LUFS / -1,5 dBTP**.
- Control de calidad antes de entregar: textos cortados o solapados, zonas seguras de Shorts,
  subtítulos tapando lo importante, fotogramas vacíos, y al final códec, tamaño, duración y volumen.
- Reglas para que el canal siga siendo monetizable: solo material propio o con licencia, un
  `credits.md`, y aviso para marcar en YouTube el contenido sintético cuando toque.

El vídeo se renderiza en tu ordenador. No se sube nada a YouTube: lo publicas tú.

## Instalar

En Claude Code:

```
/plugin marketplace add karloscode/text-xl-claude
/plugin install text-xl@text-xl
```

La primera vez que uses una herramienta de Text-xl, Claude te pedirá iniciar sesión en Text-xl.

En claude.ai puedes añadir solo el conector: [claude.ai/customize/connectors](https://claude.ai/customize/connectors)
→ Añadir conector personalizado → `https://text-xl-project.uc.r.appspot.com/api/mcp`.

**Para la skill de vídeo:** Node 22 o superior y FFmpeg. HyperFrames descarga su propio Chrome
la primera vez que renderiza.

## Cómo funciona

```
 radar de nichos ──▶ plan (director) ──▶ guion (escritor + editores) ──▶ revisión y arreglos
                                                                              │
   MP4 ◀── render ◀── control de calidad ◀── mezcla ◀── escenas ◀── narración + tiempos por palabra
```

1. **Canal.** Impórtalo o créalo en Text-xl; genera su ADN y su estilo visual una vez.
2. **Guion.** Pídele el vídeo a Claude. Text-xl planifica, escribe y revisa; tú ves la nota.
3. **Narración.** En Text-xl (Chrome o Edge de escritorio), narra con **Tiempos por palabra** marcado.
4. **Vídeo.** Pídele a Claude: *"Monta el vídeo de mi último guion de Text-xl."* La skill descarga
   el WAV y la línea de tiempo, acuerda las escenas contigo, mezcla, revisa y renderiza.

## Preguntas

**¿Necesito cuenta de Text-xl?** Para el conector, sí: guiones, revisiones y narración van con tu
plan de Text-xl. [Ver planes](https://text-xl.com/?utm_source=github&utm_medium=readme&utm_campaign=claude-plugin).
El plugin, la skill y sus scripts son gratis y con licencia MIT.

**¿Cuesta algo renderizar el vídeo?** No hay factura de API: HyperFrames y Remotion renderizan en
tu ordenador. La música y las imágenes son tuyas, con licencia o generadas por ti.

**¿Qué idiomas?** Guiones en el idioma de tu canal; narración en 13 idiomas con voz femenina y
masculina, además de tu voz clonada.

**¿Vídeos largos y Shorts?** Los dos: 1920×1080 para vídeos largos y 1080×1920 para Shorts, con las
zonas seguras de Shorts, Reels y TikTok revisadas.

**¿YouTube lo verá como contenido "reutilizado" o "no auténtico"?** Los guiones se revisan por
originalidad y punto de vista, y la skill solo usa material del que puedas enseñar licencia.
Guarda el `credits.md` que genera.

## Licencia

MIT. HyperFrames (Apache 2.0) y Remotion (licencia propia; las empresas a partir de cierto tamaño
necesitan licencia de empresa) los instalas tú aparte.
