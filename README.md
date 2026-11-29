# Bornan QA Practice

A personal QA practice portfolio built on public demo sites ([SauceDemo](https://www.saucedemo.com) for UI and [Restful Booker](https://restful-booker.herokuapp.com) for API). It holds a small Playwright smoke suite that mirrors manual test cases (`playwright/`), a Postman API collection (`postman/`), a bug report template with severity and priority labels, and a CI workflow that runs both suites on every push. Test plans, manual test cases and traceability live in a companion Google Sheet; bugs and test runs are tracked in monday.com. It is not affiliated with, and never tests, any Bornan Sports Technology system.

> Automated tests and docs marked `DRAFT (AI)` were drafted with AI assistance and are being reviewed by me.

## Run the tests

Requires Node.js 20+.

```bash
# UI tests (Chromium + Firefox)
cd playwright
npm ci
npx playwright install chromium firefox
npx playwright test
npx playwright show-report

# API tests (from the repo root)
npx newman run postman/restful-booker.postman_collection.json
npx newman run postman/booking-validation.postman_collection.json   # negative checks, expected to fail (known 500 bug)
```

CI (`.github/workflows/qa.yml`) runs both on push and uploads the Playwright HTML report as an artifact.
