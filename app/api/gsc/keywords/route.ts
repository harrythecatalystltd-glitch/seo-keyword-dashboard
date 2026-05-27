import { NextRequest, NextResponse } from 'next/server';
import { fetchGSCKeywords } from '@/lib/gsc';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const days = parseInt(searchParams.get('days') ?? '90', 10);
    const device = searchParams.get('device') ?? 'all';

    const keywords = await fetchGSCKeywords(days, device);

    const quickWins = keywords.filter(k => k.position >= 5 && k.position <= 15);

    const totals = keywords.reduce(
      (acc, k) => ({
        clicks: acc.clicks + k.clicks,
        impressions: acc.impressions + k.impressions,
      }),
      { clicks: 0, impressions: 0 }
    );

    const avgCtr =
      totals.impressions > 0
        ? Math.round((totals.clicks / totals.impressions) * 10000) / 100
        : 0;

    const avgPosition =
      keywords.length > 0
        ? Math.round((keywords.reduce((a, k) => a + k.position, 0) / keywords.length) * 10) / 10
        : 0;

    return NextResponse.json({
      keywords,
      quickWins,
      totals: {
        ...totals,
        avgCtr,
        avgPosition,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to fetch GSC data.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
