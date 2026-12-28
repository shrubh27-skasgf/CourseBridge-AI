import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  const base = process.env.ML_SERVICE_URL;
  if (!base) {
    return NextResponse.json({ error: 'ML_SERVICE_URL is not configured. Add your deployed Render ML service URL in Vercel environment variables.' }, { status: 503 });
  }
  try {
    const payload = await request.json();
    const response = await fetch(`${base.replace(/\/$/, '')}/predict/personalized-time`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      cache: 'no-store',
    });
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch {
    return NextResponse.json({ error: 'Could not reach the CourseBridge ML service.' }, { status: 502 });
  }
}
