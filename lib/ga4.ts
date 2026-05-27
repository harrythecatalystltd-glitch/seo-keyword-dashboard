import { google } from 'googleapis';
import { GA4Overview, GA4Trend, GA4Page, GA4Source } from '@/types';
import { SITE_CONFIG } from './site-config';

const PROPERTY = `properties/${SITE_CONFIG.ga4PropertyId}`;

function getAnalytics() {
  const json = process.env.GOOGLE_SERVICE_ACCOUNT_JSON;
  if (!json) throw new Error('GOOGLE_SERVICE_ACCOUNT_JSON is not set.');
  const credentials = JSON.parse(json);
  const impersonate = process.env.GSC_IMPERSONATE_EMAIL;
  const auth = new google.auth.GoogleAuth({
    credentials,
    scopes: ['https://www.googleapis.com/auth/analytics.readonly'],
    ...(impersonate ? { clientOptions: { subject: impersonate } } : {}),
  });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return google.analyticsdata({ version: 'v1beta', auth: auth as any });
}

function dim(row: { dimensionValues?: Array<{ value?: string | null }> | null }, i: number): string {
  return row.dimensionValues?.[i]?.value ?? '';
}

function met(row: { metricValues?: Array<{ value?: string | null }> | null }, i: number): number {
  return parseFloat(row.metricValues?.[i]?.value ?? '0') || 0;
}

function formatDate(d: string): string {
  // GA4 returns dates as YYYYMMDD
  return `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}`;
}

export async function fetchGA4Overview(days = 90): Promise<GA4Overview> {
  const analytics = getAnalytics();
  const startDate = `${days}daysAgo`;

  // Run all three reports in parallel
  const [trendRes, pagesRes, sourcesRes] = await Promise.all([
    // Trend: sessions, users, conversions by date
    (analytics.properties.runReport as Function)({
      property: PROPERTY,
      requestBody: {
        dateRanges: [{ startDate, endDate: 'today' }],
        dimensions: [{ name: 'date' }],
        metrics: [
          { name: 'sessions' },
          { name: 'activeUsers' },
          { name: 'conversions' },
        ],
        orderBys: [{ dimension: { dimensionName: 'date' } }],
      },
    }),

    // Top pages by sessions
    (analytics.properties.runReport as Function)({
      property: PROPERTY,
      requestBody: {
        dateRanges: [{ startDate, endDate: 'today' }],
        dimensions: [{ name: 'pagePath' }],
        metrics: [
          { name: 'sessions' },
          { name: 'activeUsers' },
          { name: 'conversions' },
        ],
        orderBys: [{ metric: { metricName: 'sessions' }, desc: true }],
        limit: 20,
      },
    }),

    // Traffic sources
    (analytics.properties.runReport as Function)({
      property: PROPERTY,
      requestBody: {
        dateRanges: [{ startDate, endDate: 'today' }],
        dimensions: [{ name: 'sessionSource' }, { name: 'sessionMedium' }],
        metrics: [
          { name: 'sessions' },
          { name: 'conversions' },
        ],
        orderBys: [{ metric: { metricName: 'sessions' }, desc: true }],
        limit: 15,
      },
    }),
  ]);

  const trendRows: GA4Trend[] = (trendRes.data?.rows ?? []).map((row: object) => ({
    date: formatDate(dim(row as Parameters<typeof dim>[0], 0)),
    sessions: met(row as Parameters<typeof met>[0], 0),
    users: met(row as Parameters<typeof met>[0], 1),
    conversions: met(row as Parameters<typeof met>[0], 2),
  }));

  const pageRows: GA4Page[] = (pagesRes.data?.rows ?? []).map((row: object) => ({
    page: dim(row as Parameters<typeof dim>[0], 0),
    sessions: met(row as Parameters<typeof met>[0], 0),
    users: met(row as Parameters<typeof met>[0], 1),
    conversions: met(row as Parameters<typeof met>[0], 2),
  }));

  const sourceRows: GA4Source[] = (sourcesRes.data?.rows ?? []).map((row: object) => ({
    source: dim(row as Parameters<typeof dim>[0], 0),
    medium: dim(row as Parameters<typeof dim>[0], 1),
    sessions: met(row as Parameters<typeof met>[0], 0),
    conversions: met(row as Parameters<typeof met>[0], 1),
  }));

  const totalSessions = trendRows.reduce((a, r) => a + r.sessions, 0);
  const totalUsers = trendRows.reduce((a, r) => a + r.users, 0);
  const totalConversions = trendRows.reduce((a, r) => a + r.conversions, 0);
  const conversionRate = totalSessions > 0
    ? Math.round((totalConversions / totalSessions) * 10000) / 100
    : 0;

  return {
    totals: { sessions: totalSessions, users: totalUsers, conversions: totalConversions, conversionRate },
    trend: trendRows,
    topPages: pageRows,
    sources: sourceRows,
  };
}
