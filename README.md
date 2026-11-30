# Divvy — Personal & Group Budgeting

**CSE 416 · Eva · Vivian · Nicole · Sidhya**

Documentation reviewed against `main`: **November 30, 2026**

Divvy combines personal budgets, connected bank transactions, receipt scanning, and shared expenses. Each person's share of a group expense feeds into their personal budget, with bank matching to prevent double counting. It tracks payment confirmations; it does not transfer money. All amounts are in USD.

## Try the app

| Resource | Link |
|---|---|
| iPhone beta | [Install through TestFlight](https://testflight.apple.com/join/6BzJdym2) |
| Web app | [Open Divvy](https://cse-416-project-tau.vercel.app) |
| Feedback | [Divvy App Testing Feedback](https://docs.google.com/forms/d/e/1FAIpQLSdPskNnw-0wMLgfCQ9eu5mYyKoU8LQZhpYsg16VM2BcDojqvw/viewform) |
| API health | [`/api/health`](https://cse-416-project-tau.vercel.app/api/health) |

On an iPhone, open the beta link, install Apple's TestFlight app if prompted, then install Divvy and create an account. Bank linking is optional for manual group expenses. Guest mode also supports temporary receipt splitting without an account.

**Suggested review:** create a group → add or scan an expense → choose an equal, itemized, or custom split → check personal budget shares → report and confirm payment. Also try transaction categorization and monthly category limits. Report confusing screens or bugs through the feedback form, with reproduction steps and device details; omit sensitive financial information.

## What is implemented

| Area | Current functionality |
|---|---|
| Accounts & privacy | Username/email/phone login, Google sign-in, profile editing, password changes, hashed recovery codes, optional email reset links, and account deletion subject to financial-history restrictions. Signed httpOnly session cookies and member-scoped authorization. |
| Friends & groups | User search, friends, optional contact matching, Owner/Admin/Member roles, General/Trip/Recurring groups, member management, archive/restore, and owner-confirmed permanent deletion. Manual archiving requires resolved splits. |
| Expenses & receipts | Manual entry or Azure receipt extraction; optional date; quantities, tax, tip, fees; equal/item/custom splits validated to the cent; stored receipt attachments; private per-person budget categories. |
| Settlements & notifications | Any member can split current unresolved expenses. Previous settlement periods stay separate. Debtors report payment and method; creditors confirm receipt. Consolidated group payment tasks, collection progress, reminders, and a Notifications inbox persist across sessions. |
| Personal budgets | Dining, Groceries, Transit, Shopping, Other; saved monthly limits and history; spending breakdowns and category drill-downs; CSV export; spending/income charts; up to eight saved What-if scenarios, with comparison and explicit application to real limits. |
| Banking | Plaid account linking, login-time/on-demand incremental sync, reconnection, account hiding/renaming, encrypted access tokens, transaction deduplication, category overrides, exclusions, and group-expense/repayment matching. |
| Recurring & trips | Recurring schedules from weekly through yearly/custom intervals; payer/share changes become the default for upcoming cycles. Deleting a schedule preserves generated past expenses. Trip dates and removable planned-expense previews; no private trip-budget UI. |
| Mobile | Capacitor iPhone shell, native Google sign-in bridge, contact selection and CSV sharing, Light/Dark themes, safe-area layouts, pull-to-refresh, and left-edge swipe-back. Home prioritizes to-dos; detailed payment tasks appear above the group list. |

### Recent changes

- **One transaction review flow:** Personal Budget has one Recent transactions card with an attention count. Review uses All, Needs category, and Excluded tabs; outstanding category tasks span all months, while All/Excluded use the selected month.
- **Automatic categorization:** provider categories and merchant rules map purchases to existing budget categories. Unknown purchases count under Other and show a red Needs category badge until reviewed. Deposits/refunds are automatically excluded from spending and normal transaction lists; provider-identified income can still appear in income charts.
- **Simpler review:** category and exclusion controls remain; note entry, new category splits, and manual income selection are removed. Historical notes/splits remain compatible. Linked transaction categories can change and update the owner's personal group share without changing anyone else's category.
- **Combined budget insights:** spending amounts and percentages now appear in Category plan. Without a limit, colored bars show share of monthly spending; with a limit, they show limit usage and over-limit amounts. The separate View insights page is removed.
- **Expense and mobile cleanup:** expense forms fit narrow screens; detail avatars are informational. Permanent expense deletion supports explicit acknowledgment when payment history exists and updates affected notifications/balances. It cannot undo real transfers; financial editing with payment history remains restricted.
- **Plaid OAuth return support:** merged code reads `PLAID_REDIRECT_URI`, includes it when creating Link tokens, and resumes Link at `/oauth-return` using the saved token and `receivedRedirectUri`. It completes connection or reauthentication before returning to Connected accounts. Register the exact HTTPS redirect URI in the Plaid dashboard; production institution access and the TestFlight/Safari return flow still require verification.

## Financial rules

- Money is stored as integer cents; shares must equal the expense total. Retried creates use client request IDs to avoid duplicates.
- A payer's linked full bank charge is replaced by their own share in budget totals. Every participant's share counts once; private categories remain independent.
- A reported repayment uses one matching bank transfer or one generated personal entry, replacing the corresponding share rather than adding a second expense. Later sync can reconcile the generated entry.
- Reporting money sent does not clear a debt until the creditor confirms it. Previously settled expenses never enter a new settlement again.
- Bank charges link only when matching is unambiguous; manual search handles uncertain matches. Credit-card payoffs are excluded to avoid counting purchases twice.
- Receipt extraction requires review before saving. Group data and bank activity are protected by authorization checks.

## Architecture & deployment

| Component | Technology / hosting |
|---|---|
| Web client | React 19, TypeScript, Vite, CSS; Vercel |
| API | Node.js, Express, TypeScript; same-origin Vercel Functions at `/api/*` |
| Database | Prisma Postgres Free with Prisma ORM |
| iPhone app | Capacitor 8, Swift Package Manager, Xcode; bundle ID `com.cse416.divvy` |
| External services | Plaid for bank data, Azure Document Intelligence for receipts, Resend for configured email flows |
| Quality checks | Vitest, Supertest, Newman/Postman, Playwright, GitHub Actions, unsigned iOS simulator compilation |

TestFlight distributes the iPhone shell, which loads the production HTTPS app. Web and mobile therefore use the same API and shared database. Web/API changes take effect through Vercel; native SDK, plugin, or Capacitor configuration changes require a new Xcode archive and TestFlight upload. Check the deployed commit before assuming every merge is live.

**Database history:** production moved from Neon to a fresh Prisma Postgres database on November 9 after Neon blocked reads for quota exhaustion. Former Neon records were not imported or deleted. Subsequent deployments apply pending migrations without resetting or reseeding existing Prisma records. Render is retired from production traffic after its bandwidth limit was reached. See [database cutover](docs/prisma-postgres-migration.md).

**Scheduling:** Vercel uses an authenticated daily cron at `/api/jobs/daily` for recurring expenses, inactive-group maintenance, receipt-upload cleanup, and eligible weekly summaries. Set `CRON_SECRET`; standalone development uses its own scheduler. Daily cron timing does not guarantee exact recurring or email delivery times. See [deployment and schedules](docs/vercel-deployment.md) and [weekly email](docs/weekly-email.md).

**Usage reductions:** short-lived shared GET caching, request deduplication, invalidation after writes/auth changes, paused hidden-screen polling, paginated past expenses, lazy detail fetching, separately cached images, unread-count requests, and database-side balance aggregation reduce repeated fetching. A measured before/after reduction has not yet been established. See [database transfer and pagination](docs/database-transfer.md).

## Run locally

Requirements: **Node.js 22+, npm 10+, PostgreSQL**; Docker is optional for the supplied database.

1. Copy `.env.example` to `.env`. Set `DATABASE_URL`, a strong `JWT_SECRET`, and the relevant local origins. Keep credentials out of source control.
2. Start PostgreSQL. The included Docker database uses `postgres` / `postgres`, database `cse416`, on **localhost:5433**.
3. From the repository root:

```sh
docker compose up -d postgres
npm ci
npm run prisma:generate
npx prisma migrate deploy
npm run dev
```

The client normally runs at `http://localhost:5173`; the API uses port 3000. If using an existing PostgreSQL instance, skip the Docker command and set its connection URL instead. After pulling dependency or migration changes, stop dev servers and repeat install, generation, and migration commands. Seed only a disposable local/test database with `npm run prisma:seed`.

### Provider configuration

Manual login, recovery codes, and manual expenses work without external-provider credentials. Configure optional features server-side through `.env` locally and Vercel environment variables in production:

| Feature | Configuration / guide |
|---|---|
| Google login | Web client IDs and allowed origins; native iOS callback configuration. [Google setup](docs/google-auth.md) |
| Bank connections | `PLAID_CLIENT_ID`, `PLAID_SECRET`, `PLAID_ENV`, optional `PLAID_REDIRECT_URI`, and stable token encryption settings. Use Sandbox for development. [Banking setup](docs/banking-backend.md) |
| Receipt scanning | Azure endpoint/key and configured scan limits. [Receipt setup](docs/receipt-parsing.md) |
| Email | Resend key, verified sender, `APP_ORIGIN`, and explicit weekly-email configuration. [Weekly email](docs/weekly-email.md) |
| Scheduled jobs | Server-only `CRON_SECRET`. [Vercel setup](docs/vercel-deployment.md) |

Production Plaid credentials and the HTTPS `/oauth-return` URI were saved in Vercel on November 28. This configuration alone does not verify provider approval or real-bank OAuth. Never put provider secrets in `VITE_*` variables. Keep `BANK_TOKEN_KEY` (or its `JWT_SECRET` fallback) stable so existing bank tokens remain decryptable.

### iPhone development

On a Mac with Xcode and the appropriate Apple Developer access:

```sh
npm ci
npm run mobile:sync
npm run mobile:google -- --check
npm run mobile:open
```

Select the **App** scheme and signing team. Increment the build number above the latest uploaded build, archive for an iOS device, then upload through Organizer to App Store Connect. See [iOS/TestFlight instructions](docs/ios-testflight.md). CI compilation does not replace physical-device Google, camera, contacts, or bank OAuth testing.

## Tests & CI

Use a dedicated PostgreSQL **test** database with all migrations applied. Backend/API/browser tests create real records; do not point them at production.

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm run test:api:ci
npx playwright install chromium
npm run test:e2e
```

`test:api:ci` starts the built API before running the Postman collections; `test:api` expects an already running API. GitHub Actions validates Prisma and migration status, runs lint/types/unit/integration/API/browser checks and builds, and compiles the iOS Google bridge without signing. Playwright reports are uploaded on failures. Plaid tests mock the provider, including redirect-token and OAuth return behavior; they do not prove a live bank connection works.

## Known limitations & next priorities

- **Release verification:** native Google sign-in and production bank OAuth need physical-device checks, including Safari/app return behavior. Register the redirect in Plaid and confirm access to the intended institutions. TestFlight availability is separate from full App Store approval.
- **Sync and timing:** bank sync runs on login or Sync now, without provider webhooks or logged-out scheduled bank sync. Daily Vercel maintenance can delay recurring generation; weekly email needs a verified sender, enabled configuration, and user opt-out work before broader rollout.
- **Data and lifecycle:** trip planning is local preview state, guest drafts disappear on refresh, and adding a member grants access immediately rather than waiting for invitation acceptance. Old monthly budget snapshots cannot be reconstructed.
- **Scope:** no real-money transfers, multi-currency, debt netting, payer recommendations, multi-photo receipt merging, QR friend discovery, offline writes, or installable PWA. Android distribution is not configured.
- **Scale:** monitor database operations/storage, hosting usage, and provider quotas as testing expands. Quantify caching improvements and test repeated multi-user reconciliation before M6; paid capacity may be needed for wider use.

## Detailed documentation

| Topic | Guide |
|---|---|
| Development & environment | [Development notes](docs/development.md) |
| Deployment & database history | [Vercel](docs/vercel-deployment.md) · [Prisma cutover](docs/prisma-postgres-migration.md) · [Usage reductions](docs/database-transfer.md) |
| Mobile & authentication | [iOS/TestFlight](docs/ios-testflight.md) · [Google sign-in](docs/google-auth.md) |
| Banking & budgets | [Plaid API](docs/banking-backend.md) · [Budgets/What-if API](docs/budget-backend.md) |
| Groups & expenses | [Expense API](docs/expense-backend.md) · [Settlements](docs/period-settlements.md) · [Recurring/archives](docs/recurring-and-archives.md) |
| Receipts & email | [Receipt parsing](docs/receipt-parsing.md) · [Weekly summaries](docs/weekly-email.md) |

The README summarizes current source behavior. Topic guides contain deeper API/setup details; older milestone history remains available in Git history.
