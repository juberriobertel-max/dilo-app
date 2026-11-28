# Dilo — Aprende inglés, portugués y francés con método políglota

Aplicación web y PWA progresiva diseñada para hispanohablantes usando los **6 pilares políglotas**:
1. **Input comprensible (`i+1`)** con reproductor en 3 fases y glosario contextual tocable.
2. **Vocabulario de alta frecuencia** (`Top 100` → `B2 Pro`, más de 300 frases por ruta en inglés).
3. **Output temprano sin perfeccionismo** (*Diario de voz* desde el día 1).
4. **Shadowing guiado** (guía de acento y pausas, reducciones reales, modo Eco x3 y comparación Modelo vs Mi voz).
5. **Micro-hábitos diarios** (bloques de 5/15/30 min, anclas de rutina, archivo `.ics` de calendario y escudo semanal de racha).
6. **Puente desde el español** (cognados automáticos, falsos amigos, cambios de chip y Kit Top 30).

---

## 1. Abrir en local

- **Opción rápida (sin servidor):** abre `index.html` o `Dilo_ aprende inglés.html` con doble clic en Chrome o Edge. Todos los datos y módulos cargan vía scripts clásicos compatibles con `file://`.
- **Opción servidor local (para probar PWA / Service Worker / `/api/chat`):**
  ```bash
  npx serve .
  ```
  O con Vercel CLI:
  ```bash
  npx vercel dev
  ```

---

## 2. Publicar en Vercel en 3 minutos

1. Sube esta carpeta a un repositorio en GitHub (o importa directo con `npx vercel`).
2. En **Vercel**: *Framework Preset → Other* (es sitio estático + `/api/chat.js`).
3. Conecta tu dominio propio en **Settings → Domains**.
4. Listo: `vercel.json` configura URLs limpias (`/privacy`, `/terms`) y cabeceras de seguridad.

---

## 3. Activar cuentas y sincronización en Supabase

1. Crea un proyecto gratuito en [Supabase](https://supabase.com).
2. Abre **SQL Editor**, pega el contenido de [`supabase/schema.sql`](./supabase/schema.sql) y ejecútalo.
   - Crea `public.user_progress` (con RLS estricto por usuario) y `public.analytics_events`.
3. En **Authentication → Providers**, activa **Email** y/o **Google** (agrega la URL de tu dominio en *Redirect URLs*).
4. Copia tu **Project URL** y **anon public key** (nunca la `service_role`) en [`config.js`](./config.js):
   ```js
   window.DILO_CONFIG = {
     supabaseUrl: 'https://TU-PROYECTO.supabase.co',
     supabaseAnonKey: 'TU-ANON-KEY',
     analyticsProvider: '',
     analyticsDomain: '',
     aiEndpoint: '/api/chat',
     audioBaseUrl: '',
     proCheckoutUrl: ''
   };
   ```

La app fusiona automáticamente progreso local y remoto con `mergeStates()` para no sobrescribir avances entre celular y PC.

---

## 4. Activar conversación libre con IA (Gemini)

1. Obtén una API Key en [Google AI Studio](https://aistudio.google.com).
2. En **Vercel → Project Settings → Environment Variables**, agrega:
   - `GEMINI_API_KEY` = tu clave secreta.
3. El endpoint [`api/chat.js`](./api/chat.js) responderá automáticamente con el personaje de la escena y feedback amable en español. Si aún no existe `GEMINI_API_KEY`, la app muestra un aviso claro y mantiene activas todas las **Escenas guiadas**.

---

## 5. Pre-generar audios reales MP3 (opcional)

Para pasar de síntesis del navegador (`speechSynthesis`) a audios MP3 consistentes en CDN:
```bash
# Ver cuántas frases únicas se generarían sin gastar créditos:
node scripts/generate-audio.mjs --dry-run

# Generar MP3 y audio/manifest.json:
OPENAI_API_KEY=sk-... node scripts/generate-audio.mjs
```
Luego pon `audioBaseUrl: '/audio'` en [`config.js`](./config.js).

---

## 6. 10 guiones de TikTok con deep-link directo a Dilo

1. **"Ya sabes 400 palabras en inglés por esta regla (-ción → -tion)"**  
   Link: `https://TU-DOMINIO/?tab=puente&sec=cog`
2. **"No digas 'actually' cuando quieres decir 'actualmente'"**  
   Link: `https://TU-DOMINIO/?tab=puente&sec=ff`
3. **"Haz shadowing 45 segundos conmigo: wanna, gonna y gotcha"**  
   Link: `https://TU-DOMINIO/?tab=hablar&mode=shadow`
4. **"Mi regla de 15 minutos con el café para no abandonar el inglés"**  
   Link: `https://TU-DOMINIO/?tab=hoy`
5. **"3 errores de español traducido literal (I have 20 years / I am agree)"**  
   Link: `https://TU-DOMINIO/?tab=puente&sec=chp`
6. **"Las 30 frases comodín para sobrevivir tu primera semana"**  
   Link: `https://TU-DOMINIO/?tab=puente&sec=surv`
7. **"Escucha esta historia en inglés SIN subtítulos primero (método i+1)"**  
   Link: `https://TU-DOMINIO/?tab=input&story=h11`
8. **"Pide un café en Nueva York sin trabarte (escena interactiva)"**  
   Link: `https://TU-DOMINIO/?tab=escenas&scene=sc1`
9. **"Habla 30 segundos al día aunque te equivoques (Diario de voz)"**  
   Link: `https://TU-DOMINIO/?tab=hablar&mode=vlog`
10. **"Aprende portugués o francés usando tu español como trampolín"**  
    Links: `https://TU-DOMINIO/?lang=pt&tab=puente` · `https://TU-DOMINIO/?lang=fr&tab=puente`