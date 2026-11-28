// Vercel Function (Node.js runtime) para conversación con IA en Dilo.
// Si no hay GEMINI_API_KEY configurada, devuelve 503 con fallback: true.

const LANG_NAMES = {
  en: 'English',
  pt: 'Brazilian Portuguese',
  fr: 'French'
};

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'JSON inválido' }, { status: 400 });
  }

  const message = String(body?.message || '').trim().slice(0, 600);
  if (!message) {
    return Response.json({ error: 'Falta el mensaje del usuario.' }, { status: 400 });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return Response.json(
      {
        fallback: true,
        error: 'AI_NOT_CONFIGURED',
        hint: 'Configura GEMINI_API_KEY en Vercel para activar conversación libre con IA.'
      },
      { status: 503 }
    );
  }

  const langCode = LANG_NAMES[body?.lang] ? body.lang : 'en';
  const targetLang = LANG_NAMES[langCode];
  const level = String(body?.level || 'A2').slice(0, 12);
  const scenario = String(body?.scenario || 'Casual everyday chat').slice(0, 200);
  const history = Array.isArray(body?.history) ? body.history.slice(-8) : [];

  const systemPrompt = [
    `You are a friendly polyglot conversation partner inside Dilo for a native Spanish speaker learning ${targetLang} at level ${level}.`,
    `Scenario: ${scenario}.`,
    `Keep your reply natural, encouraging, and concise (1-3 short sentences in ${targetLang}).`,
    `Do not lecture grammar in ${targetLang}; instead put any gentle correction or better phrasing in tipEs (in Spanish, max 1-2 short sentences).`,
    `Always respond with valid JSON matching this exact shape:`,
    `{"reply":"string in ${targetLang}","translationEs":"natural Spanish translation of reply","tipEs":"friendly Spanish feedback or praise on user message","suggestedReplies":["short option 1 in ${targetLang}","short option 2 in ${targetLang}"]}`
  ].join('\n');

  const contents = [
    ...history.map((h) => ({
      role: h?.role === 'model' ? 'model' : 'user',
      parts: [{ text: String(h?.text || '').slice(0, 500) }]
    })),
    { role: 'user', parts: [{ text: message }] }
  ];

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents,
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 450,
            responseMimeType: 'application/json'
          }
        })
      }
    );

    if (!res.ok) {
      const detail = await res.text().catch(() => '');
      return Response.json(
        { fallback: true, error: 'GEMINI_UPSTREAM_ERROR', status: res.status, detail: detail.slice(0, 200) },
        { status: 502 }
      );
    }

    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    const parsed = JSON.parse(rawText);

    return Response.json({
      reply: String(parsed.reply || ''),
      translationEs: String(parsed.translationEs || ''),
      tipEs: String(parsed.tipEs || ''),
      suggestedReplies: Array.isArray(parsed.suggestedReplies)
        ? parsed.suggestedReplies.slice(0, 3).map((x) => String(x))
        : []
    });
  } catch (err) {
    return Response.json(
      { fallback: true, error: 'AI_REQUEST_FAILED', hint: String(err?.message || err) },
      { status: 502 }
    );
  }
}
