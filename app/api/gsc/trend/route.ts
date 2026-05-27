import { NextRequest, NextResponse } from 'next/server';
import { fetchKeywordTrend } from '@/lib/gsc';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const keyword = searchParams.get('keyword');

    if (!keyword) {
      return NextResponse.json({ error: 'keyword parameter is required.' }, { status: 400 });
    }

    const trend = await fetchKeywordTrend(keyword);

    return NextResponse.json({ trend });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to fetch trend data.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
