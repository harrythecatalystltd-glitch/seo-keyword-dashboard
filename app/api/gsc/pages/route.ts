import { NextRequest, NextResponse } from 'next/server';
import { fetchGSCPages } from '@/lib/gsc';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const days = parseInt(searchParams.get('days') ?? '90', 10);

    const pages = await fetchGSCPages(days);

    return NextResponse.json({ pages });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to fetch GSC pages.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
