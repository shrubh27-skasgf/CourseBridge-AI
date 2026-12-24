import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return NextResponse.json({ error: 'PDF reading is not configured.' }, { status: 503 });
  try {
    const form = await request.formData();
    const file = form.get('file');
    if (!(file instanceof File) || file.type !== 'application/pdf') {
      return NextResponse.json({ error: 'Please upload a PDF file.' }, { status: 400 });
    }
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: 'PDF files must be 5 MB or smaller.' }, { status: 413 });
    }
    const bytes = Buffer.from(await file.arrayBuffer());
    const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [
          { text: 'Extract the readable text from this PDF faithfully. Preserve headings, lists, equations, and page order where possible. Do not summarize or add information. Return only the extracted text.' },
          { inlineData: { mimeType: 'application/pdf', data: bytes.toString('base64') } }
        ] }],
        generationConfig: { temperature: 0.1, maxOutputTokens: 7000 }
      })
    });
    const result = await response.json();
    if (!response.ok) return NextResponse.json({ error: result?.error?.message || 'Could not read this PDF.' }, { status: response.status });
    const text = result.candidates?.[0]?.content?.parts?.map((part: { text?: string }) => part.text || '').join('') || '';
    if (!text.trim()) return NextResponse.json({ error: 'No readable text was found in this PDF.' }, { status: 422 });
    return NextResponse.json({ text });
  } catch {
    return NextResponse.json({ error: 'PDF import failed. Please try another file.' }, { status: 500 });
  }
}
