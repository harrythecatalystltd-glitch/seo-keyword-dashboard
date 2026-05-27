import { google } from 'googleapis';
import { GSCKeyword, GSCPage, GSCTrend } from '@/types';

type Row = {
  keys?: string[] | null;
  clicks?: number | null;
  impressions?: number | null;
  ctr?: number | null;
  position?: number | null;
};

function getSearchConsole() {
  const json = process.env.GOOGLE_SERVICE_ACCOUNT_JSON;
  if (!json) throw new Error('GOOGLE_SERVICE_ACCOUNT_JSON is not set.');
  const credentials = JSON.parse(json);
  const impersonate = process.env.GSC_IMPERSONATE_EMAIL;
  const auth = new google.auth.GoogleAuth({
    credentials,
    scopes: ['https://www.googleapis.com/auth/webmasters.readonly'],
    ...(impersonate ? { clientOptions: { subject: impersonate } } : {}),
  });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return google.searchconsole({ version: 'v1', auth: auth as any });
}

function getProperty(): string {
  const prop = process.env.GSC_PROPERTY_URL;
  if (!prop) throw new Error('GSC_PROPERTY_URL is not set.');
  return prop;
}

function dateRange(days: number): { startDate: string; endDate: string } {
  const end = new Date();
  const start = new Date();
  start.setDate(end.getDate() - days);
  return {
    startDate: start.toISOString().slice(0, 10),
    endDate: end.toISOString().slice(0, 10),
  };
}

async function queryGSC(requestBody: Record<string, unknown>): Promise<Row[]> {
  const sc = getSearchConsole();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const res = await (sc.searchanalytics.query as any)({
    siteUrl: getProperty(),
    requestBody,
  });
  return (res.data?.rows ?? []) as Row[];
}

export async function fetchGSCKeywords(days = 90, device?: string): Promise<GSCKeyword[]> {
  const { startDate, endDate } = dateRange(days);

  const requestBody: Record<string, unknown> = {
    startDate,
    endDate,
    dimensions: ['query'],
    rowLimit: 50,
  };

  if (device && device !== 'all') {
    requestBody.dimensionFilterGroups = [{
      filters: [{ dimension: 'device', operator: 'equals', expression: device.toLowerCase() }],
    }];
  }

  const rows = await queryGSC(requestBody);
  return rows
    .map(row => ({
      query: (row.keys ?? [''])[0],
      clicks: row.clicks ?? 0,
      impressions: row.impressions ?? 0,
      ctr: Math.round((row.ctr ?? 0) * 10000) / 100,
      position: Math.round((row.position ?? 0) * 10) / 10,
    }))
    .sort((a, b) => b.impressions - a.impressions);
}

export async function fetchGSCPages(days = 90): Promise<GSCPage[]> {
  const { startDate, endDate } = dateRange(days);

  const rows = await queryGSC({
    startDate,
    endDate,
    dimensions: ['page'],
    rowLimit: 25,
  });

  return rows
    .map(row => ({
      page: (row.keys ?? [''])[0],
      clicks: row.clicks ?? 0,
      impressions: row.impressions ?? 0,
      ctr: Math.round((row.ctr ?? 0) * 10000) / 100,
      position: Math.round((row.position ?? 0) * 10) / 10,
    }))
    .sort((a, b) => b.clicks - a.clicks);
}

export async function fetchKeywordTrend(keyword: string): Promise<GSCTrend[]> {
  const { startDate, endDate } = dateRange(90);

  const rows = await queryGSC({
    startDate,
    endDate,
    dimensions: ['date', 'query'],
    rowLimit: 1000,
    dimensionFilterGroups: [{
      filters: [{ dimension: 'query', operator: 'equals', expression: keyword }],
    }],
  });

  return rows
    .map(row => ({
      date: (row.keys ?? [''])[0],
      position: Math.round((row.position ?? 0) * 10) / 10,
      clicks: row.clicks ?? 0,
      impressions: row.impressions ?? 0,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
}
