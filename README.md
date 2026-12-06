# Thijs Fit

Persoonlijk fitnessdashboard. Data van de Apple Watch, de weegschaal en MyFitnessPal komt via Apple Health en Health Auto Export binnen, wordt opgeslagen in Supabase en verschijnt in een web-app die je als icoon op je beginscherm zet.

```
Apple Watch / weegschaal / MyFitnessPal
        ↓
   Apple Health
        ↓
Health Auto Export (REST API-automatisering)
        ↓  POST /api/ingest
   Vercel (deze app)  →  Supabase
        ↓
  Thijs Fit op je iPhone
```

## Stap 1 — Supabase

1. Maak een project op supabase.com (regio Frankfurt of Amsterdam).
2. Open **SQL Editor**, plak de inhoud van `supabase/migrations/0001_init.sql` en klik **Run**.
3. Ga naar **Project Settings → API** en noteer de **Project URL** en de **service_role key**.

## Stap 2 — Vercel

1. Importeer deze repo in Vercel (New Project → `sterrenstofai/Fitapp`).
2. Zet bij **Environment Variables**:

| Naam | Waarde |
| --- | --- |
| `SUPABASE_URL` | Project URL uit stap 1 |
| `SUPABASE_SERVICE_ROLE_KEY` | service_role key uit stap 1 |
| `APP_PASSWORD` | wachtwoord om de app te openen |
| `INGEST_TOKEN` | lange willekeurige string, bijv. uit een wachtwoordmanager |
| `DEMO_MODE` | `true` om eerst met voorbeelddata te kijken, daarna `false` |

3. Deploy. Open de URL op je iPhone in Safari → **Deel** → **Zet op beginscherm**.

## Stap 3 — Health Auto Export

Je hebt Premium nodig voor automatische export.

1. Geef de app toegang tot Apple Health (alles wat je wilt volgen).
2. In MyFitnessPal: **Meer → Instellingen → Delen en privacy → HealthKit-delen**, zet voeding aan. Doe hetzelfde in de app van je weegschaal.
3. In Health Auto Export: **Automations → nieuwe automatisering**:
   - Type: **REST API**
   - URL: `https://<jouw-vercel-domein>/api/ingest`
   - Header: `Authorization` = `Bearer <INGEST_TOKEN>`
   - Formaat: **JSON**
   - Health Metrics: in elk geval stappen, gewicht, rusthartslag, hartslagvariabiliteit, slaap, actieve energie, en voeding (energie, eiwit, koolhydraten, vet)
   - Workouts: aan
   - Aggregatie: **per dag**
   - Synchroniseer bijvoorbeeld elk uur
4. Doe eerst een handmatige export van de afgelopen 30 dagen, zodat je herstelscore een basislijn heeft.

Controleren: in Supabase zie je in de tabel `sync_log` per synchronisatie welke metrics binnenkwamen. Wijken de namen af van die in `src/lib/plan.ts`, pas dan die lijst aan.

## Wat de app laat zien

- **Herstel** (0–100): je HRV van vandaag tegenover je eigen gemiddelde van 30 dagen, bijgestuurd met je slaap. Een eigen schatting, geen medische maat.
- **Eiwit en kcal vandaag** uit MyFitnessPal.
- **Gewicht**: gemiddelde van 7 dagen en het verschil met de week ervoor.
- **Krachttrainingen deze week** en je volgende sessie volgens het schema (oneven weken A-B-A, even weken B-A-B, zaterdag hardlopen).

Doelen en startdatum staan in `src/lib/plan.ts`.

## Ontwikkelen

```bash
npm install
cp .env.example .env.local
npm run dev
npm test
```

Gebouwd met Next.js 16 (App Router, Cache Components), Supabase en Inter + Oswald.
