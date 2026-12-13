# Q1 Sales Report — Interactive Dashboard (PS DigiLabs)

A live, interactive React + TypeScript implementation of the **Q1 Sales Report** Figma mockup, built to showcase publicly in the Selected Work section of [www.psdigilabs.in](https://www.psdigilabs.in) and hosted free on **Cloudflare Pages** (public URL, unlimited static bandwidth, zero login gate).

## Features
- **Faithful Figma Layout**: Floating purple pill sidebar, underlined `Q1 SALES REPORT` header, 3 KPI cards with floating percentage callout badges, Goal radial donut ring, and smooth 30-point purple spline chart.
- **Interactive Controls**:
  - Hover or click any chart checkpoint to inspect daily sales index, revenue, and closed deals.
  - Click **My Account** or the top-right menu icon to switch quarters (`Q1`–`Q4`) or toggle **Live Stream Simulation**.
  - Use the left floating purple sidebar to explore **Feedback**, **Reports & CSV Export**, **Channel Analytics**, **Dashboard**, and **Showcase Info**.

## Local Development
```bash
npm install
npm run dev
```

## Production Build
```bash
npm run build
```
Outputs static files to `dist/`.

## Free Public Hosting on Cloudflare Pages
1. Push this folder (`D:\q1-sales-dashboard`) to a GitHub repository (public or private).
2. Open **Cloudflare Dashboard** → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
3. Select the repository and configure:
   - **Framework preset:** `Vite`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Click **Save and Deploy**. Your site goes live at a public `*.pages.dev` URL with no login required.
5. *(Optional)* Under **Custom domains**, bind a subdomain such as `sales-demo.psdigilabs.in` and link or embed it in the Selected Work section of `www.psdigilabs.in`.
