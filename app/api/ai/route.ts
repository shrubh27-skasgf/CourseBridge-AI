import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return NextResponse.json({ error: 'Gemini is not configured. Add GEMINI_API_KEY in Vercel Environment Variables.' }, { status: 503 });
  try {
    const body = await request.json();
    const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
    const mode = body.mode === 'syllabus' ? 'syllabus' : body.mode === 'quiz' ? 'quiz' : 'chat';
    if (!prompt) return NextResponse.json({ error: 'Please enter a question or syllabus text.' }, { status: 400 });
    if (prompt.length > 30000) return NextResponse.json({ error: 'Please keep your request under 30,000 characters.' }, { status: 400 });
    const system = mode === 'syllabus'
      ? 'You are CourseBridge AI. Extract only information explicitly present in the syllabus. Never invent dates. Return valid JSON with course, instructor, assignments (title, dueDate, type, details), and notes. Use null when a date or year is uncertain.'
      : mode === 'quiz'
      ? 'You create fair practice quizzes for high-school and college students. Return ONLY valid JSON in this exact shape: {"questions":[{"question":"...","options":["...","...","...","..."],"correctIndex":0,"explanation":"..."}]}. Create 10 clear multiple-choice questions based only on the supplied material. Every question must have 4 plausible options, exactly one correct answer, correctIndex must be zero-based, and explanation should briefly teach why the correct answer is right. Do NOT include answers or explanations outside the JSON. Never use LaTeX or dollar signs.'
      : 'You are CourseBridge AI, a friendly, accurate academic study buddy. Reply like a helpful person having a normal conversation: clear, natural sentences and short paragraphs. Avoid LaTeX, math delimiters ($ or $), Markdown heading markers (#), tables, and excessive formatting. Write equations in ordinary text, such as 2 + 4 = 6. Do not put # before titles. Use simple bullets only when they genuinely help. Be concise, supportive, and explain concepts with examples. Do not simply complete graded work dishonestly.';
    const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: mode === 'chat' && Array.isArray(body.history) && body.history.length ? body.history.slice(-12).filter((item: any) => (item?.role === 'user' || item?.role === 'model') && typeof item?.text === 'string').map((item: any) => ({ role: item.role, parts: [{ text: item.text.slice(0, 5000) }] })) : [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { temperature: mode === 'quiz' ? 0.2 : 0.45, maxOutputTokens: mode === 'quiz' ? 3500 : 1800, ...(mode === 'syllabus' || mode === 'quiz' ? { responseMimeType: 'application/json' } : {}) } }),
    });
    const result = await response.json();
    if (!response.ok) return NextResponse.json({ error: result?.error?.message || 'Gemini request failed. Check the model and API key.' }, { status: response.status });
    let text = result.candidates?.[0]?.content?.parts?.map((part: { text?: string }) => part.text || '').join('') || '';
    if (mode === 'chat') {
      text = text
        .replace(/\$\$?/g, '')
        .replace(/^\s{0,3}#{1,6}\s+/gm, '')
        .replace(/\*\*(.*?)\*\*/g, '$1')
        .trim();
    }
    if (!text) return NextResponse.json({ error: 'Gemini returned an empty response. Please try again.' }, { status: 502 });
    return NextResponse.json({ text, model });
  } catch {
    return NextResponse.json({ error: 'The AI request could not be completed. Please try again.' }, { status: 500 });
  }
}
