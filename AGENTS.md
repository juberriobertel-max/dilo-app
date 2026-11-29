# AGENTS.md — Contexto Completo del Repositorio Dilo

Este archivo provee a cualquier asistente de IA o herramienta MCP el contexto exacto de arquitectura, componentes, reglas de diseño Ant Design 5 y pipeline Pixel Art del proyecto **Dilo**.

## 1. Resumen del Proyecto
- **App**: Plataforma web progresiva (PWA) para aprender inglés, portugués y francés desde español con método políglota (input comprensible, shadowing, pronunciación, juegos cognitivos, ligas reales y comunidad).
- **Stack**: Vanilla JS modular (`window.DILO_*`), HTML5, CSS3 con tokens oficiales de **Ant Design 5**, sprites **Pixel Art** en atlas **TexturePacker**, backend en **Supabase** (`holkqcghbknxpeydvvvp`) y función serverless `/api/chat.js` en Vercel.
- **Producción**: `https://dilo-app-sage.vercel.app/`

## 2. Orden de Carga de Scripts (`index.html`)
1. `config.js` (`window.DILO_CONFIG`)
2. `data/en-lessons.js`, `data/en-stories.js`, `data/en-speaking.js`, `data/en-bridge.js`, `data/extra-langs.js` (`window.DILO_DATA`)
3. `js/storage.js` (`window.DILO_STORE`, persistencia local + Supabase Auth/Sync)
4. CDN externos: `lucide@0.475.0` y `canvas-confetti@1.9.3`
5. `js/sprite-atlas.js` (`window.DILO_SPRITE_ATLAS` — generado por `scripts/build-sprites.mjs`)
6. `js/art.js` (`window.DILO_ART` — renderizador Pixel Art + Lucide)
7. `js/audio.js`, `js/pronunciation.js`, `js/progression.js`, `js/leagues.js`, `js/analytics.js`, `js/reminders.js`, `js/soundscape.js`
8. `data/features-data.js` (`window.DILO_FEAT_DATA`), `js/features-audio.js`, `js/features-games.js`, `js/features-community.js`
9. `js/app.js` (`window.DILO_APP` — router SPA, ejercicios y Chrome de aplicación)

## 3. Reglas de Interfaz (Ant Design 5)
- Consulta `docs/DESIGN_SYSTEM.md` antes de crear o modificar estilos.
- **Estilo limpio y sin distracciones**: usar siempre los tokens `--ant-color-*`, radios `8px`/`12px`, bordes finos `1px` y contrastes accesibles (WCAG AA).
- **Reset oficial**: `antd@5.24.5/dist/reset.css` cargado antes de `styles.css`.
- **Nunca quitar `[hidden]{display:none!important}`** de `styles.css`: controla modales y el botón de OAuth opcional.
- **Temas claro y oscuro**: gobernados por `document.documentElement.dataset.theme` (`light` / `dark`).

## 4. Recursos Visuales Pixel Art (Opción A + TexturePacker)
- Fuente única: `scripts/build-sprites.mjs`.
- Salidas generadas automáticamente con `node scripts/build-sprites.mjs`:
  - `assets/sprites/dilo-sprites.svg` (sprite sheet vectorial con `shape-rendering="crispEdges"`, usado en producción CSS).
  - `assets/sprites/dilo-sprites.png` (sprite sheet RGBA8888 equivalente para inspección/TexturePacker).
  - `assets/sprites/dilo-sprites.json` (atlas en formato **TexturePacker JSON Hash** con `frames` y `meta`).
  - `js/sprite-atlas.js` (atlas síncrono consumido por `window.DILO_ART`).
- Todo sprite debe escalarse con factores enteros (`1x`, `2x`, `3x`, `4x`) usando `.px-sprite` (`image-rendering: pixelated; image-rendering: crisp-edges;`).

## 5. Reglas de Datos Reales y Moderación
- **Cero usuarios ficticios o de referencia**: ni `js/leagues.js`, ni `js/features-audio.js`, ni `js/features-community.js` deben inyectar usuarios inventados ni etiquetas `Referencia`. Cuando no hay más participantes, mostrar `.ant-empty-note`.
- **Moderación (#26)**: `table_messages` requiere aceptar reglas (`S.rulesAccepted`) y ofrece reporte/bloqueo (`moderation_reports`).
- **Audio y copyright**: paisajes sonoros generados vía Web Audio API (`js/soundscape.js`); el reto de subtítulos no aloja material protegido.

## 6. Despliegue y Verificación
- **Service Worker (`sw.js`)**: incrementar `CACHE_NAME` (`dilo-cache-v9`) siempre que cambie algún script o asset.
- **Comandos en Windows PowerShell**: no usar `&&`; separar instrucciones por línea. Verificar sintaxis con `node --check`.
- **Subida a GitHub**: usar la herramienta MCP `github:push_files` en archivos UTF-8 de texto/SVG/JSON (no pasar PNG binarios a `push_files`).
