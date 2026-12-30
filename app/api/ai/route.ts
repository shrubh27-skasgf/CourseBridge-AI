import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MAX_PROMPT_LENGTH = 30000;
const MAX_HISTORY_ITEMS = 12;
const MAX_HISTORY_ITEM_LENGTH = 5000;
const ALLOWED_MODES = new Set(['chat', 'quiz', 'syllabus']);

export async function POST(request: Request) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    return NextResponse.json(
      { error: 'Gemini is not configured. Add GEMINI_API_KEY in Vercel Environment Variables.' },
      { status: 503 },
    );
  }

  try {
    const body = await request.json();
    const prompt = typeof body?.prompt === 'string' ? body.prompt.trim() : '';
    const mode = typeof body?.mode === 'string' && ALLOWED_MODES.has(body.mode) ? body.mode : 'chat';

    if (!prompt) return NextResponse.json({ error: 'Please enter a question or syllabus text.' }, { status: 400 });
    if (prompt.length > MAX_PROMPT_LENGTH) {
      return NextResponse.json({ error: 'Please keep your request under 30,000 characters.' }, { status: 413 });
    }

    const system = mode === 'syllabus'
      ? 'You are CourseBridge AI. Extract only information explicitly present in the syllabus. Never invent dates. Return valid JSON with course, instructor, assignments (title, dueDate, type, details), and notes. Use null when a date or year is uncertain.'
      : mode === 'quiz'
      ? 'You create fair practice quizzes for high-school and college students. Return ONLY valid JSON in this exact shape: {"questions":[{"question":"...","options":["...","...","...","..."],"correctIndex":0,"explanation":"..."}]}. Create 10 clear multiple-choice questions based only on the supplied material. Every question must have 4 plausible options, exactly one correct answer, correctIndex must be zero-based, and explanation should briefly teach why the correct answer is right. Do NOT include answers or explanations outside the JSON. Never use LaTeX or dollar signs.'
      : 'You are CourseBridge AI, a friendly, accurate academic study buddy. Reply like a helpful person having a normal conversation: clear, natural sentences and short paragraphs. Avoid LaTeX, math delimiters ($ or $), Markdown heading markers (#), tables, and excessive formatting. Write equations in ordinary text, such as 2 + 4 = 6. Do not put # before titles. Use simple bullets only when they genuinely help. Be concise, supportive, and explain concepts with examples. Do not simply complete graded work dishonestly.';

    const history = mode === 'chat' && Array.isArray(body?.history)
      ? body.history
          .slice(-MAX_HISTORY_ITEMS)
          .filter((item: any) =>
            (item?.role === 'user' || item?.role === 'model') &&
            typeof item?.text === 'string' &&
            item.text.trim().length > 0,
          )
          .map((item: any) => ({
            role: item.role,
            parts: [{ text: item.text.trim().slice(0, MAX_HISTORY_ITEM_LENGTH) }],
          }))
      : [];

    const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 25000);

    let response: Response;
    try {
      response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: system }] },
            contents: history.length ? history : [{ role: 'user', parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: mode === 'quiz' ? 0.2 : 0.45,
              maxOutputTokens: mode === 'quiz' ? 3500 : 1800,
              ...(mode === 'syllabus' || mode === 'quiz' ? { responseMimeType: 'application/json' } : {}),
            },
          }),
        },
      );
    } finally {
      clearTimeout(timeout);
    }

    const result = await response.json().catch(() => null);
    if (!response.ok) {
      const status = response.status === 429 ? 429 : response.status >= 500 ? 502 : 400;
      return NextResponse.json(
        { error: result?.error?.message || 'The AI provider could not complete this request. Please try again.' },
        { status },
      );
    }

    let text = result?.candidates?.[0]?.content?.parts
      ?.map((part: { text?: string }) => part.text || '')
      .join('') || '';

    if (mode === 'chat') {
      text = text
        .replace(/\$\$?/g, '')
        .replace(/^\s{0,3}#{1,6}\s+/gm, '')
        .replace(/\*\*(.*?)\*\*/g, '$1')
        .trim();
    }

    if (!text) {
      return NextResponse.json(
        { error: 'Gemini returned no usable text. Try rephrasing your request.' },
        { status: 502 },
      );
    }

    return NextResponse.json({ text, model });
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      return NextResponse.json({ error: 'The AI request took too long. Please try again.' }, { status: 504 });
    }
    return NextResponse.json({ error: 'The AI request could not be completed. Please try again.' }, { status: 400 });
  }
}
