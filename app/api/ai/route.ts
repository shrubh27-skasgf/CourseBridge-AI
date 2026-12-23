import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return NextResponse.json({ error: 'Gemini is not configured. Add GEMINI_API_KEY in Vercel Environment Variables.' }, { status: 503 });
  try {
    const body = await request.json();
    const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
    const mode = body.mode === 'syllabus' ? 'syllabus' : 'chat';
    if (!prompt) return NextResponse.json({ error: 'Please enter a question or syllabus text.' }, { status: 400 });
    if (prompt.length > 30000) return NextResponse.json({ error: 'Please keep your request under 30,000 characters.' }, { status: 400 });
    const system = mode === 'syllabus'
      ? 'You are CourseBridge AI. Extract only information explicitly present in the syllabus. Never invent dates. Return valid JSON with course, instructor, assignments (title, dueDate, type, details), and notes. Use null when a date or year is uncertain.'
      : 'You are CourseBridge AI, a friendly and accurate academic study coach for high-school and college students. Explain concepts clearly, encourage learning, use examples, and do not simply complete graded work dishonestly. Be concise and supportive.';
    const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { temperature: 0.35, maxOutputTokens: 1800, ...(mode === 'syllabus' ? { responseMimeType: 'application/json' } : {}) } }),
    });
    const result = await response.json();
    if (!response.ok) return NextResponse.json({ error: result?.error?.message || 'Gemini request failed. Check the model and API key.' }, { status: response.status });
    const text = result.candidates?.[0]?.content?.parts?.map((part: {text?: string}) => part.text || '').join('') || '';
    if (!text) return NextResponse.json({ error: 'Gemini returned an empty response. Please try again.' }, { status: 502 });
    return NextResponse.json({ text, model });
  } catch {
    return NextResponse.json({ error: 'The AI request could not be completed. Please try again.' }, { status: 500 });
  }
}
