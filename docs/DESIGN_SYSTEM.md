# Sistema de Diseño Dilo — Ant Design 5 + Pixel Art Sprite Sheet

## 1. Tokens Ant Design 5 (`styles.css`)
Dilo utiliza tokens oficiales de **Ant Design 5** tanto en modo claro (`data-theme="light"`) como oscuro (`data-theme="dark"`):

| Token Ant Design 5 | Claro | Oscuro | Alias interno | Uso |
| :--- | :--- | :--- | :--- | :--- |
| `--ant-color-primary` | `#1677ff` | `#1668dc` | `--b` | Botón primario, progreso, selección |
| `--ant-color-primary-bg` | `#e6f4ff` | `#111a2c` | `--bs` | Fondo de elementos activos |
| `--ant-color-success` | `#52c41a` | `#49aa19` | `--g` | Respuesta correcta, completado |
| `--ant-color-warning` | `#faad14` | `#d89614` | `--y` | Avisos, tips políglotas, jefe |
| `--ant-color-error` | `#ff4d4f` | `#dc4446` | `--r` | Error, reporte |
| `--ant-color-bg-layout` | `#f5f5f5` | `#000000` | `--bg` | Fondo general de página |
| `--ant-color-bg-container` | `#ffffff` | `#141414` | `--card` | Tarjetas, navegación, modales |
| `--ant-color-bg-elevated` | `#fafafa` | `#1f1f1f` | `--elev` | Superficies internas e inactivas |
| `--ant-color-border` | `#d9d9d9` | `#424242` | `--border-ctrl` | Controles e inputs |
| `--ant-color-border-secondary` | `#f0f0f0` | `#303030` | `--line` | Divisores y bordes de tarjeta |

## 2. Catálogo de Componentes HTML/CSS
- **Layout Desktop / Mobile**: `.app-shell` (sidebar `.side-nav` + `.app-main` + `.status-rail` en `>=1180px`, `.hd` + `.bnav` en móvil).
- **Contenedores**: `.card`, `.goal`, `.hero-card`, `.rail-card`, `.stage-card` (`border-radius: 12px`, `border: 1px solid var(--line)`).
- **Botones Ant**: `.btn` (primario), `.btn.sec` (default outline), `.btn.ok` (éxito), `.btn.alt` (resaltado/amarillo), `.btn.sm` (tamaño compacto 32px), `.lnk` (enlace textual).
- **Píldoras y pestañas**: `.chip`, `.chip.on`, `.subbar`, `.impact-strip`, `.badge`, `.badge.lv`, `.badge.pro`.
- **Progreso sin dependencias externas**:
  - Barra lineal: `progress.dilo-prog`
  - Anillo circular: `.radial-progress` (`--value`, `--size`, `--thickness`)
- **Estados vacíos reales**: `.ant-empty-note` para clasificaciones, clubes y muro sin usuarios ficticios.
- **Modales**: `.modal-bg` + `.dilo-modal` (con cierre `✕` y tecla/clic exterior).

## 3. Pipeline Pixel Art y Anti-Desenfoque (TexturePacker)
Todos los recursos Pixel Art viven agrupados en un único sprite sheet `256 × 128` px con margen de `2px` por tile:
- **Sprite Sheet SVG (producción web)**: `assets/sprites/dilo-sprites.svg`
- **Sprite Sheet PNG (TexturePacker RGBA8888)**: `assets/sprites/dilo-sprites.png`
- **Atlas JSON Hash**: `assets/sprites/dilo-sprites.json`
- **Atlas runtime JS**: `js/sprite-atlas.js` (`window.DILO_SPRITE_ATLAS`)

### Reglas CSS obligatorias contra pixel blur
```css
.px-sprite, .px-art, img.px-art {
  image-rendering: -moz-crisp-edges;
  image-rendering: -webkit-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
  -ms-interpolation-mode: nearest-neighbor;
}
```

### Escalado entero en `DILO_ART.sprite(name, requestedSize)`
`js/art.js` calcula `scale = Math.max(1, Math.round(requestedSize / frame.w))` para garantizar siempre múltiplos enteros (`1x`, `2x`, `3x`, `4x`) y evitar bordes borrosos al escalar.

Para regenerar el sprite sheet tras editar `scripts/build-sprites.mjs`:
```powershell
node scripts/build-sprites.mjs
```
