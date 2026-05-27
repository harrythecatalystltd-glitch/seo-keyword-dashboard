# Catalyst SEO Keyword Dashboard

A private Next.js dashboard for keyword research and Google Search Console analytics.

---

## What It Does

**Page 1 — Keyword Analyser**
- Fetches top 10 UK Google results via SerpAPI
- Extracts People Also Ask questions
- Scores keyword difficulty 0–100 (green / orange / red)
- Generates 12 blog headline suggestions ranked by likelihood to rank

**Page 2 — GSC Dashboard**
- Pulls live data from your Google Search Console property
- Top 50 keywords by impressions with clicks, CTR, and position
- 90-day position trend chart for any selected keyword
- Top pages by clicks
- Quick Win opportunities (positions 5–15)
- Filter by date range and device type

---

## Setup Guide

### 1. Clone and install

```bash
cd seo-dashboard
npm install
```

### 2. Get a SerpAPI key

1. Go to [serpapi.com](https://serpapi.com) and sign up for a free account
2. Free tier gives you **100 searches/month**
3. Copy your API key from the dashboard

### 3. Set up Google Search Console API

#### a. Create a Google Cloud project
1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Create a new project (e.g. "Catalyst SEO Dashboard")
3. Enable the **Google Search Console API** (APIs & Services > Enable APIs > search for "Search Console")

#### b. Create a service account
1. Go to **IAM & Admin > Service Accounts**
2. Click **Create Service Account**
3. Name it (e.g. "seo-dashboard")
4. Click **Create and Continue**, skip role assignment, click **Done**

#### c. Download the JSON key
1. Click on your new service account
2. Go to **Keys** tab
3. Click **Add Key > Create new key > JSON**
4. Download the file — keep it safe, do not commit it

#### d. Add the service account to Search Console
1. Go to [search.google.com/search-console](https://search.google.com/search-console)
2. Open your property settings
3. Go to **Settings > Users and permissions**
4. Click **Add user**, enter the service account email (ends in `@....iam.gserviceaccount.com`)
5. Set permission to **Full**

### 4. Configure environment variables

Copy the example file:

```bash
cp .env.local.example .env.local
```

Fill in your values in `.env.local`:

```
SERPAPI_KEY=your_serpapi_key_here
GSC_PROPERTY_URL=sc-domain:thecatalystmethod.co.uk
GOOGLE_SERVICE_ACCOUNT_JSON={"type":"service_account",...}
```

For `GOOGLE_SERVICE_ACCOUNT_JSON`: paste the **entire contents** of your downloaded JSON key file as the value. Locally you may need to collapse it to one line or use multiline syntax for your shell.

### 5. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Deploying to Vercel

### 1. Push to GitHub
```bash
git init
git add .
git commit -m "Initial SEO dashboard"
git remote add origin https://github.com/yourusername/seo-dashboard.git
git push -u origin main
```

### 2. Import to Vercel
1. Go to [vercel.com/new](https://vercel.com/new)
2. Import your GitHub repository
3. Leave framework as **Next.js** (auto-detected)

### 3. Add environment variables in Vercel
In **Project Settings > Environment Variables**, add:

| Name | Value |
|------|-------|
| `SERPAPI_KEY` | Your SerpAPI key |
| `GSC_PROPERTY_URL` | `sc-domain:thecatalystmethod.co.uk` |
| `GOOGLE_SERVICE_ACCOUNT_JSON` | Full JSON contents of your service account key file |

> **Tip:** Vercel handles multiline JSON values correctly — paste the entire JSON blob as-is.

### 4. Deploy
Click **Deploy**. Your dashboard will be live at your Vercel URL.

---

## Environment Variables Reference

| Variable | Required | Description |
|----------|----------|-------------|
| `SERPAPI_KEY` | Yes | API key from serpapi.com |
| `GSC_PROPERTY_URL` | Yes | Your Search Console property (e.g. `sc-domain:example.com`) |
| `GOOGLE_SERVICE_ACCOUNT_JSON` | Yes | Full JSON of your Google service account key file |

---

## Tech Stack

- **Next.js 15** with App Router
- **Tailwind CSS** — dark mode styling
- **Recharts** — position trend charts
- **googleapis** — Google Search Console API (server-side only)
- **SerpAPI** — UK Google SERP data
- **Lucide React** — icons
- **Vercel** — deployment target (London region)
