// Configuración pública de Dilo (segura para exponerse en el navegador).
// Conectado al proyecto Supabase "dilo-app".
window.DILO_CONFIG = {
  supabaseUrl: 'https://holkqcghbknxpeydvvvp.supabase.co',
  supabaseAnonKey: 'sb_publishable_E5_Z29-2AIZ9o3SM_TqIEQ_kxGsZ-qg',
  analyticsProvider: '', // '', 'plausible', o 'posthog'
  analyticsDomain: '',
  aiEndpoint: '/api/chat',
  ttsEndpoint: '/api/tts',
  audioBaseUrl: '', // Ej: '/audio' si generaste MP3 con scripts/generate-audio.mjs
  proCheckoutUrl: '' // Enlace de pago (Stripe / LemonSqueezy / MercadoPago)
};
