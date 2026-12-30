# Paisa Paudha v2.3.0

Private, browser-only financial calculators for India. No accounts, API, paid dependencies, or build server required. This complete release is a local upgrade of the supplied v2.2.0 ZIP, not a deployment or GitHub change.

## Run on Windows

1. Extract the entire ZIP to a new folder.
2. Open the folder in VS Code or PowerShell.
3. Run:

```powershell
python -m http.server 8000 --bind 127.0.0.1 --directory public
```

4. Visit http://127.0.0.1:8000/ in your browser. Use Ctrl+C in the terminal to stop.

Opening the root `index.html` directly also works for calculations. The server is recommended: reliable same-origin browser storage, install/offline support, and share URLs require a web origin. A localhost URL is not remotely accessible.

## What's included

- One persistent header, calculator directory and footer across same-language calculator changes; only the workspace updates. Browser back/forward and direct routes work.
- 23 tools, each with English and Hindi pages (46 HTML routes). All existing v2.2.0 tool URLs remain; Goal SIP and Compare now have dedicated URLs.
- Search by name, category, English/Hindi terms or slug. Collapsible directory on mobile; light and dark themes.
- Input validation, reset, consistent metrics, appropriate charts, tabular details on time-series and loan EMI tools, CSV exports, browser Print / PDF, and share links with an explicit privacy prompt.
- Saved calculations and multiple manually maintained goals on this device. Legacy `pp-plans` entries are migrated into the new format on first save; `pp-goals` is retained. Theme uses the existing storage key. Draft inputs stay in session storage during a tab's browsing session; no account sync.
- Offline support after successful first online load and service worker installation. All calculator files are local, with no remote fonts or chart CDN. Offline and install require HTTP localhost or HTTPS, a supporting browser, and available storage. An existing browser's older cached version may need a refresh.

## Tools

| Category | Tools |
| --- | --- |
| Investments | SIP / lump sum, return comparison, ROI, CAGR, compound interest, stock average, XIRR |
| Savings | FD, RD, PPF, Sukanya Samriddhi |
| Loans | EMI, loan prepayment |
| Retirement | SWP, FIRE, NPS, EPF |
| Tax | GST, income tax |
| Planning | Goal SIP, inflation, emergency fund, goal tracker |

Share links contain the numerical inputs in the URL fragment; never publish personal financial information. Saved data is specific to the browser origin and profile, not synced. Clearing site data removes it. Export important plans before clearing browser storage. Print / PDF uses the browser's print dialog (choose Save as PDF). No PDF server or library is required.

## Source and development

| File | Purpose |
| --- | --- |
| source/catalog.py | Bilingual calculator metadata, validation bounds, assumptions |
| source/generate.py | Generates 46 static pages, catalog.js and SW asset list |
| source/sw-template.js | Offline cache logic |
| public/finance.js | Pure calculation functions, shared result structures |
| public/app.js | Persistent shell navigation, inputs, charts, state, exports |
| public/style.css | Single responsive design system |
| public/*.html | Generated SEO-friendly entry pages with direct navigation links |
| tests/test.cjs | Node arithmetic and regression tests |
| tests/audit.py | Playwright integration and responsive checks |

Regenerate after editing catalog or HTML shell (the normal source of truth):

```sh
python -X utf8 source/generate.py
node tests/test.cjs
```

Browser test (optional development dependency):

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/audit.py
```

If using an existing Chromium binary, set CHROME_BINARY to its executable path. Tests start their own temporary local HTTP server. No network or API access is needed for the app.

## Optional deployment — only when you approve

Vercel config remains static: framework Other, repository root, no build command, output directory `public`. No environment variables. Test your own preview before deploying. No generated source or tests are served from public. No remote repository changes, push, branch, PR or deployment were performed for this release.

## Financial model limits

All results are illustrative and not financial advice or a regulatory audit. Returns/rates are editable assumptions, not live rates. Taxes and fees are omitted unless explicitly calculated. Large values are floating-point estimates, not accounting-precision calculations.

- SIP and Goal SIP use start-of-month deposits and nominal annual rate / 12; lump sum uses annual compounding. NPS and FIRE use month-end deposits. FIRE excludes investment volatility, longevity and spending changes.
- RD is an approximation using fractional-quarter periods. PPF and Sukanya use year-opening contributions and constant assumed rates; exact scheme eligibility, maturity dates, extension rules and changing rates are not modelled.
- EPF uses financial-year opening balance, actual EPF credits excluding EPS, next-month interest on contributions, annual credit. NPS applies the chosen annuity allocation and payout rate; actual permitted allocations and entitlement vary.
- XIRR uses actual days / 365, nets same-date flows, requires exactly one sign change, and rejects extreme negative rates or an unsupported root. Stock average excludes charges.
- SWP may make a partial last withdrawal; loan prepayment adjusts monthly reducing principal and assumes no fee, same EMI, and a smaller final payment if needed.
- Tax is an estimate for resident individuals, tax year 2026–27 new regime, ordinary taxable income AFTER deductions, capped at ₹50 lakh (no surcharge cases). Includes rebate, marginal relief and 4% cess; excludes special-rate gains and other credits/TDS. The previous tax model is retained; verify filing details independently.
- GST accepts a single user-provided rate; it does not identify the tax classification.

### Official reference links

- Income Tax Department: https://www.incometaxindia.gov.in/documents/20117/15766092/FAQs-Budget-2026.pdf
- PPF scheme: https://www.indiapost.gov.in/VAS/DOP_PDFFiles/Savings%20Bank/Public%20Provident%20Fund%20Scheme%202019%20English.pdf
- Sukanya scheme: https://www.indiapost.gov.in/documents/offerings/schemesandservices/posb/SukanyaSamriddhiAccountScheme2019English.pdf
- NPS: https://npstrust.org.in/sites/default/files/NPS_Pension_Calculator_User_Manual.pdf

See RELEASE.md for changes and TEST-REPORT.md for verified checks.
