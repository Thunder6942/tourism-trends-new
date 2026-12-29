# India Tourism Insights Dashboard

Interactive web dashboard visualizing domestic and international tourism trends across India (2015–2024), built with React, Vite, Tailwind CSS, Chart.js, D3.js, and Supabase.

## Features
- **Interactive KPIs & Trends:** Animated KPI cards, dual-handle year range slider (2015–2024), and Chart.js visualizations covering domestic/international visitors, GDP contribution, seasonality, and foreign arrival origins.
- **State-Level D3 Map:** Interactive choropleth map of Indian states/UTs with visitor metrics, tooltips, and state-specific highlights and attractions.
- **Auth & Feedback (Supabase):** Email/password authentication (sign up, login, password reset) and a user feedback form backed by a Supabase `feedback` table.
- **AI Tourism Assistant:** Floating chat widget wired to a Supabase Edge Function (`supabase/functions/chat`) for travel FAQs and dashboard questions.
- **UI Extras:** Dark/light mode toggle, scrolling highlights ticker, and Lucide iconography.

## Tech Stack
- **Frontend:** React, Vite, Tailwind CSS, Chart.js (`react-chartjs-2`), D3.js, Lucide React
- **Backend / Services:** Supabase (Auth, Database, Edge Functions)

## Local Setup
Requires Node.js 18+.

```bash
npm install
npm run dev
