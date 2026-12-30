import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  const base = process.env.ML_SERVICE_URL?.trim();
  if (!base) {
    return NextResponse.json(
      { error: 'ML_SERVICE_URL is not configured. Add your deployed Render ML service URL in Vercel environment variables.' },
      { status: 503 },
    );
  }

  let endpoint: URL;
  try {
    endpoint = new URL(base);
    if (endpoint.protocol !== 'https:' && endpoint.hostname !== 'localhost' && endpoint.hostname !== '127.0.0.1') {
      throw new Error('HTTPS is required for the ML service URL.');
    }
  } catch {
    return NextResponse.json({ error: 'ML_SERVICE_URL must be a valid HTTPS service URL.' }, { status: 500 });
  }

  try {
    const payload = await request.json();
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      return NextResponse.json({ error: 'A valid prediction request is required.' }, { status: 400 });
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    let response: Response;
    try {
      response = await fetch(new URL('/predict/personalized-time', endpoint), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
        cache: 'no-store',
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timeout);
    }

    const data = await response.json().catch(() => null);
    if (!response.ok) {
      return NextResponse.json(
        { error: data?.detail || data?.error || 'The ML service rejected this prediction request.' },
        { status: response.status >= 500 ? 502 : 400 },
      );
    }
    return NextResponse.json(data);
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      return NextResponse.json({ error: 'The ML service timed out. Please try again.' }, { status: 504 });
    }
    return NextResponse.json({ error: 'Could not reach the CourseBridge ML service.' }, { status: 502 });
  }
}
