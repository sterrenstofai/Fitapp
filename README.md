# Thijs Fit

Persoonlijk fitnessdashboard. Data van de Apple Watch, de weegschaal en MyFitnessPal komt via Apple Health en Health Auto Export binnen, wordt opgeslagen in Netlify Database (Postgres) en verschijnt in een web-app die je als icoon op je beginscherm zet.

```
Apple Watch / weegschaal / MyFitnessPal
        ↓
   Apple Health
        ↓
Health Auto Export (REST API-automatisering)
        ↓  POST /api/ingest
 Netlify (deze app + Netlify Database)
        ↓
  Thijs Fit op je iPhone
```

Live: https://thijs-fit.netlify.app

## Hosting

- Netlify-project `thijs-fit` (team Sterrenstof). Next.js wordt automatisch herkend.
- De database wordt bij de eerste deploy aangemaakt. Migraties in `netlify/database/migrations/` worden bij elke deploy toegepast. Wijzig nooit een migratie die al is toegepast; maak een nieuwe.
- Omgevingsvariabelen (Netlify → Project configuration → Environment variables):

| Naam | Doel |
| --- | --- |
| `APP_PASSWORD` | wachtwoord om de app te openen |
| `INGEST_TOKEN` | geheime sleutel voor Health Auto Export |
| `DEMO_MODE` | `true` = voorbeelddata tonen (optioneel) |

Een gewijzigde variabele werkt pas na een nieuwe deploy.

## Health Auto Export instellen

Je hebt Premium nodig voor automatische export.

1. Geef de app toegang tot Apple Health (alles wat je wilt volgen).
2. In MyFitnessPal: **Meer → Instellingen → Delen en privacy → HealthKit-delen**, zet voeding aan. Doe hetzelfde in de app van je weegschaal.
3. In Health Auto Export: **Automations → nieuwe automatisering**:
   - Type: **REST API**
   - URL: `https://thijs-fit.netlify.app/api/ingest`
   - Header: `Authorization` = `Bearer <INGEST_TOKEN>`
   - Formaat: **JSON**
   - Health Metrics: stappen, gewicht, rusthartslag, hartslagvariabiliteit, slaap, actieve energie, en voeding (energie, eiwit, koolhydraten, vet)
   - Workouts: aan
   - Aggregatie: **per dag**
   - Synchroniseer bijvoorbeeld elk uur
4. Doe eerst een handmatige export van de afgelopen 30 dagen, zodat je herstelscore een basislijn heeft.

De tabel `sync_log` laat per synchronisatie zien welke metrics binnenkwamen. Wijken de namen af van die in `src/lib/plan.ts`, pas dan die lijst aan.

## Wat de app laat zien

- **Herstel** (0–100): je HRV van vandaag tegenover je eigen gemiddelde van 30 dagen, bijgestuurd met je slaap. Een eigen schatting, geen medische maat.
- **Eiwit en kcal vandaag** uit MyFitnessPal.
- **Gewicht**: gemiddelde van 7 dagen en het verschil met de week ervoor.
- **Krachttrainingen deze week** en je volgende sessie volgens het schema (oneven weken A-B-A, even weken B-A-B, zaterdag hardlopen).

Doelen en startdatum staan in `src/lib/plan.ts`.

## Ontwikkelen

```bash
npm install
npm test        # unit-tests + integratietest tegen een lokale Netlify Database
npm run build
```

Gebouwd met Next.js 16 (App Router, Cache Components), Netlify Database en Inter + Oswald.
