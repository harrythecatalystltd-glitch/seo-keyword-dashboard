import { NextRequest, NextResponse } from 'next/server';
import { fetchGA4Overview } from '@/lib/ga4';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const days = parseInt(searchParams.get('days') ?? '90', 10);

    const data = await fetchGA4Overview(days);
    return NextResponse.json(data);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to fetch GA4 data.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
