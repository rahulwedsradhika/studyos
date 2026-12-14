import fs from 'node:fs';
const read=(name,fallback={})=>fs.existsSync(name)?JSON.parse(fs.readFileSync(name,'utf8')):fallback;
const migration=read('database/import-output/latest-report.json');
const relationships=read('.local-tools/relationship-audit.json',[]);
const backup=read('.local-tools/backup-restore-report.json');
const associations=read('database/import-output/paper-associations.json');
const quality=read('.local-tools/content-completeness.json');
const sections={
'01_PROJECT_AUDIT':`# Project audit — 17 November 2026

The existing React 19 / React Router 7 HashRouter application is preserved. Vite 5.4.11 builds the frontend; Express 5 serves dist and first-party JSON APIs. npm and package-lock.json are used. Source lives in src/, server/, public/, database/, tests/ and deploy/hostinger/. No PHP or SSR backend is required.

Before this change, all application records used node:sqlite DatabaseSync, even when the health endpoint probed a separate MySQL connection. The earlier export covered an incomplete table list. The new asynchronous query adapter uses mysql2/promise and a bounded pool for real application reads/writes. SQLite remains an explicit development fallback; production rejects it. Supabase is an installed legacy dependency, while the actual authentication client is a first-party proxy; this runtime does not use Supabase/Postgres or RLS.

Authentication uses server-verified Google ID tokens, email OTP and scrypt password hashes. Student JWTs now require an active server-side session record; logout revokes it. Admin sessions are opaque, hashed, expiring records. There is no privileged test-login bypass. Admin pricing/settings require verified roles. Normal student tasks, activity, bookmarks and test history use student ownership checks.

Razorpay stores separate encrypted Test/Live profiles, quotes prices server-side, verifies signatures and capture, and locks fulfillment per order. SMTP uses Nodemailer with TLS certificate verification. Existing content, administration, Email Centre and payment dashboards remain in place. Remote admin forwarding defaults off; caller login tokens are stripped if an explicitly authorized upstream integration is later enabled.

Business hosting was confirmed by the owner. Hostinger documentation lists Express and Node 24 support; the actual account's Web App option, resources, SSH/migration execution and persistent private storage still need confirmation. This is a Node app, not a static-only deployment.

Release blockers: a Google client secret appears in historical Git content; a private SQL export also exists in history. No repository destination has been confirmed for this release, no hosted staging database has been provisioned, and real Google/OTP delivery/payment checkout on hosted MySQL remain unverified. See reports 09, 12 and 14. Current branch: codex/hostinger-mysql-preparation. Existing changes from earlier work remain uncommitted; no push or deployment occurred.
`,
'02_DATA_MIGRATION_REPORT':`# Data migration report

A consistent SQLite backup was opened read-only and imported into a separate local MariaDB 11.8.6 database, ayurvedasidhi_migration_test, on 127.0.0.1:3307. The original database was not rewritten by the import.

54 source tables / 36,520 records were imported, including 19 courses, 83 subjects, 423 modules, 2,780 chapters, 4,129 videos, 3,432 notes, 464 papers and 21,013 questions. This is a preservation report, not a claim that every legacy marketing or sample record has been independently validated as genuine.

The repeat import inserted zero rows. Every existing source-key match was checked for identical column values; differing target records stop the import instead of being overwritten. ${migration.tables?.length||54} source tables reconciled. Source foreign-key violations: zero. Eleven checked learning/student relationships have ${relationships.reduce((n,r)=>n+r.missing,0)} missing parent references. Case-sensitive utf8mb4 keys preserve source identifiers, while DECIMAL represents monetary values. Sanskrit/Hindi/emoji round-trip was tested.

Student records, tasks, bookmarks, watch/test history, encrypted configuration and financial history were retained. The prior demo-cleanup archive stays an archive; it is not restored as active accounts. Existing blogs, testimonials, 60 legacy lessons and seeded course metrics require provenance review before being advertised as verified facts. No new learning content or real student account was invented.

Progress is stored in data_import_progress; batch writes and checkpoints share a transaction. Resuming rechecks already copied rows rather than trusting an offset. Imports preserve source IDs and target-only records. Constraints remain enabled. New target constraints determine parent-first ordering. Private detailed reconciliation and SQLite snapshots live only in ignored database/import-output/ and .local-tools/.

No Hostinger production database has been imported. Do not run this against a populated production database without a backup and approved migration window. A production import refuses active sandbox-funded memberships. Imported sessions/OTPs should be invalidated during the planned cutover; new student session records require normal sign-in.
`,
'03_HOSTINGER_BUILD_CONFIGURATION':`# Hostinger build configuration

Application: Node.js Web App; framework preset: Express; Node version: 24.x. Hostinger's public documentation currently lists 18/20/22/24; this project selects 24 because it imports node:sqlite for development/import tooling. Node 24.22.3 was downloaded from nodejs.org, checksum verified, and used for build/database checks locally.

Install: npm ci (include build dependencies). Build: node deploy/hostinger/build.mjs. Start: node deploy/hostinger/start.mjs. Entry: deploy/hostinger/start.mjs. Static output: dist. The managed app must run the Express server as well as serve dist; deploying dist alone cannot provide login, MySQL or payments.

PORT is read from process.env.PORT. Set HOST=0.0.0.0 on hosting. Production configuration validates MySQL, HTTPS APP_URL, private session/vault secrets, OWNER_EMAIL and an absolute persistent storage directory outside the release directory. Startup checks migration versions; it never seeds/imports/migrates MySQL.

The Node 24 build passed (2,215 modules). Bundle-size warning remains (~1.75 MB JS before gzip); code splitting is a performance follow-up, not a successful optimization claim. No lint or typecheck script is configured in this JavaScript project.

Local Node 24 staging-like startup used NODE_ENV=production, APP_ENV=staging, isolated MySQL and storage outside the deployed directory. /login initially failed when sendFile encountered a hidden parent path; the fixed trusted-file response now handles it. Landing/login rendered at 390 and 1440 widths without JavaScript page errors.

Sources: https://www.hostinger.com/support/how-to-deploy-a-nodejs-website-in-hostinger/ and https://www.hostinger.com/support/how-to-select-the-node-js-version-for-your-application/ . Account-specific capability remains to be checked interactively.
`,
'04_MYSQL_SCHEMA_AND_IMPORT':`# MySQL schema and import

Canonical migrations: database/migrations/mysql/*.sql. The older numbered files directly under database/migrations/ describe an earlier incomplete schema and are not run by the current runner. database/schema.sql is the complete clean-install reference. Use the runner, not multiple overlapping SQL import instructions.

With private database settings loaded: npm run db:migrate. This uses a connection-level advisory lock, checksums and per-statement DDL checkpoints in schema_migrations. All current migrations are additive; destructive statements are rejected. MySQL DDL autocommits, so a failed migration must be investigated and resumed, never declared rolled back automatically.

Import: npm run db:import -- --source /private/path/source.sqlite. The destination name must match explicit DB_NAME/DB_DATABASE. Production requires an additional --allow-production-import flag after approval and a backup. The CLI prints aggregate counts only; reports contain no passwords. Do not commit the source, SQL dumps, reports or credential files.

Schema uses InnoDB/utf8mb4_bin, source primary/unique keys, verified foreign keys, student/time lookup indexes, DECIMAL amounts and UTC ISO timestamp strings matching the existing API. Blank references are not silently rewritten. Parent mismatches fail rather than disabling constraints. Existing values must fit the schema; truncation/uniqueness errors require explicit repair.

Local commands executed: node --env-file=.local-tools/mysql-test.env database/migrate.mjs and node --env-file=.local-tools/mysql-test.env database/import/migrate_sqlite_to_mysql.js --source database.sqlite. Repeat runs passed without duplicate data. Real MySQL tests are restricted to an explicitly named localhost test database; never point tests at production.
`,
'05_ENVIRONMENT_SETUP':`# Environment setup

.env.example is the canonical safe key list. deploy/hostinger/.env.production.example supplies the production public defaults. Fill secrets privately in hPanel/server configuration, never in VITE_* values or chat. APP_URL and EMAIL_APP_URL must both match the actual origin; production uses https://study.ayurvedasidhi.com. Use the real Hostinger-provided DB host/name/user, not assumed account prefixes.

Development: APP_ENV=development and a local MySQL database. Staging: NODE_ENV=production, APP_ENV=staging, a separate staging MySQL database and staging HTTPS origin. Production: both environments production and a separate production database. Separate session/SMTP/test settings by environment. Do not copy staging memberships to production.

Required private bootstrap: DB_HOST/PORT/NAME/USER/PASSWORD, AUTH_SESSION_SECRET (32+ random characters), the ORIGINAL RAZORPAY_ENCRYPTION_KEY for imported encrypted profiles, OWNER_EMAIL for the existing verified superadmin, and PERSISTENT_STORAGE_DIR. Preserve the vault key in a separate encrypted backup; replacing it makes saved gateway credentials unreadable. Runtime DB user should have only required data privileges; use a separate migration operator for DDL/import.

Keep ALLOW_LIVE_PAYMENTS=false. Production blocks sandbox membership fulfillment; perform payment acceptance testing in the separate staging database. Live mode requires separate owner approval and private server enablement. No production key was generated or activated.

SMTP_HOST=smtp.hostinger.com, SMTP_PORT=465, SMTP_SECURE=true, SMTP_USER/SMTP_FROM_EMAIL=noreply@ayurvedasidhi.com; password private. GOOGLE_CLIENT_ID may override admin-managed settings; ID-token popup sign-in does not require a client secret. Do not copy the historically exposed Google secret into a release.

Use PRATYAKSH_CONTENT_MODE=local for imported MySQL metadata. Bunny/PDF playback may still require authorized external sources. PRATYAKSH_REMOTE_ADMIN_ENABLED=false prevents the old portal being treated as this app's database. Set ALLOWED_ORIGINS to exact public origins. Bearer authentication has no ambient authentication cookie; cross-origin mutation requests are rejected in production. A future cookie-based flow must add explicit secure/HttpOnly/SameSite and CSRF handling.
`,
'06_GITHUB_DEPLOYMENT':`# GitHub deployment preparation

Local preparation branch: codex/hostinger-mysql-preparation, created from feature/admin-panel-and-payment-management with existing changes preserved. The existing origin is https://github.com/rahulwedsradhika/pratyakshayurveda.git. This was discovered, not assumed to be the user's intended new deployment destination. No remote was replaced, fetched or pushed in this task, and no commit/PR was created.

The user will supply the actual repository URL. Then verify identity/access, inspect remote branches and determine which branch Hostinger watches before fetching/reconciling. Review all accumulated changes; do not blindly stage the entire workspace. Commit logical reviewed changes only after the historical-secret issue is addressed. Push the tested preparation branch only when authorized. No force push, branch deletion, production merge or automatic go-live is permitted.

The tracked private database/seed_data.sql export has been removed from the index while the local file remains. Its historical blob remains reachable. .env, local databases, uploads, private dumps, test tools and generated reports are ignored. Exposed historical secrets cannot be repaired by a new commit alone: revoke/rotate and coordinate any history cleanup before making a public repository or sending old history to a new destination.

After identity/access and safety checks: git fetch origin; review the target's latest commits; git add explicit-reviewed-paths; git commit; git push -u origin codex/hostinger-mysql-preparation. These are later instructions, not executed actions. No production-connected branch should be pushed until its deployment trigger is understood and approval is recorded.
`,
'07_GOOGLE_AND_EMAIL_VERIFICATION':`# Google and email verification

Existing Google Identity Services and server ID-token verification remain. Google accounts resolve through user_auth_identities and students in MySQL; email verification and provider subject checks must remain authoritative. The configured web Client ID is public; a client secret is unnecessary for this popup sign-in architecture. Revoke/rotate the historically exposed secret in Google Cloud after reviewing any other applications that may use it.

Owner configuration: Google Cloud → APIs & Services → Credentials → the intended Web client. Authorized origins should include https://study.ayurvedasidhi.com and http://localhost:3001; add the separate staging origin for staging checks. Do not change unrelated clients or publish OAuth changes on a guess. Do not paste secrets into chat.

MySQL normal password login, wrong-password denial, protected-route ownership and logout revocation passed over HTTP. Newly issued JWTs include unique session IDs and require a live hashed student_sessions record. Google token verification and OTP SQL paths were converted to asynchronous database operations; a real Google popup and delivered OTP on the hosted origin still require a normal user session. These are BLOCKED acceptance checks, not claimed passes.

SMTP TLS authentication against Hostinger succeeded using the MySQL-backed configuration; no email was sent. Hashed OTPs, expiration, retry/cooldown checks and password recovery code are retained. Real inbox delivery, spam-folder placement, DNS SPF/DKIM/DMARC and the final production sender/origin must be checked after staging setup. A connection probe is not proof of inbox delivery.

Direct /login and refresh work in the compiled staging preview. No admin session was fabricated and no normal admin login was bypassed. Signed-in superadmin browser acceptance remains an owner action.
`,
'08_RAZORPAY_DEPLOYMENT':`# Razorpay deployment

Current gateway remains Test mode. Separate Test/Live encrypted profiles and write-only secrets are preserved. AES-GCM vault encryption requires the original private server key, stored separately from MySQL. Current Test credentials authenticated a read-only Razorpay API request using the migrated MySQL configuration. No keys, merchant webhooks, other websites or Live settings were changed.

The frontend quotes a database plan; the backend reserves valid coupons and creates provider orders with authoritative INR paise values. Checkout verification checks the stored order ID, HMAC signature, captured status, exact amount/currency and independent provider confirmation. Order locks and a unique membership/order fulfillment index prevent concurrent duplicate activation. Webhook handling verifies original raw bytes and order environment before fulfillment. Gateway orders cannot be manually approved through bank reconciliation.

Canonical webhook: https://study.ayurvedasidhi.com/api/payments/razorpay/webhook. Existing /api/payment/razorpay/webhook and /test or /live aliases remain compatible. Configure only the approved deployment's URL in the correct merchant environment, with its own private webhook secret; do not edit other websites' webhooks. The endpoint is not reachable at localhost from Razorpay.

Use the Admin Gateway's sandbox checkout button for real Test-mode UI acceptance after normal administrator login on staging. Relevant events: order.paid and payment.captured; validate event delivery/signatures and duplicate retries. A Test payment can activate membership only in development/staging with their separate databases. APP_ENV=production rejects Test-funded membership even when the Node runtime is otherwise identical. Do not enable Live mode as part of this task.

Automated fake-provider tests cover signatures, capture/amount checks, separate-profile behavior and diagnostic checkout isolation. The earlier user reported successful sandbox popup verification on the old preview; that does not prove hosted MySQL checkout acceptance. A real MySQL-backed captured Test purchase, duplicate webhook delivery over public HTTPS and end-to-end membership access remain BLOCKED until normal staging/browser setup. No real money was charged.
`,
'09_SECURITY_AUDIT':`# Security audit

Git history scan inspected 4,008 historical source/config/text blobs and current tracked files against private environment secret values. One historical docs/LOGIN_ROUTE_REPAIR.md blob contains the currently configured GOOGLE_CLIENT_SECRET. Its value is deliberately not reproduced here. A database/seed_data.sql data export exists in history. Historical .env.example files were flagged for private review by filename, which alone does not establish that those templates exposed real credentials. Current tracked exact-value findings: zero.

Release blocker: review the exposed Google client secret in Google Cloud, identify any consumers, revoke/rotate it and retain only the web Client ID for this app's GIS flow. Do not rotate Razorpay keys or disrupt the shared merchant account. Privately inspect the historical SQL export for personal/configuration data. If a real secret is found there, coordinate its rotation with its owner. Public Git history cleanup, if needed, requires explicit approval and coordination; no force push/history rewrite was performed. A scan for known values cannot prove unknown/old secrets never existed.

Changes: production MySQL/config fail-closed checks; removal of automatic production seeds; configurable existing owner identity; write-only encrypted gateway secrets; authoritative pricing; Test/production fulfillment isolation; per-order locking; student-scoped data; server-side logout; CORS/origin validation; no-store API responses; nosniff/HSTS headers; persistent upload paths; restricted remote admin destination and stripped caller credentials. The old simulated checkout returns 410; failed upload cannot return a fake success. /api/question now requires student entitlement.

Production npm dependency audit: zero known vulnerabilities in installed production packages. This is not a penetration-test certificate. Dev-tool audit, full dynamic fuzzing, hostile multi-process race testing, hosted proxy behavior and normal superadmin browser actions still need broader release review. Session tokens remain bearer tokens held by the existing client; XSS prevention and dependency updates remain important. Runtime DB credentials must not have schema/drop privileges.

No actual secret appears in this report or the new environment templates. Private local environments, dumps, browser profiles and snapshots are ignored. No live student data was modified. Temporary non-admin HTTP fixtures existed only in the isolated local MySQL database and were removed by their exact IDs.
`,
'10_BACKUP_AND_RESTORE':`# Backup and restore

Keep code, MySQL and uploaded files independent. PERSISTENT_STORAGE_DIR must be an absolute private directory outside Hostinger's managed release path, with uploads/ and branding/ subdirectories. Copy existing public/assets/upload and public/assets/checkout-branding into those persistent locations before cutover; preserve paths and verify PDFs/images. Code rollback does not restore database state.

Before every schema/data migration, make a consistent database backup and copy persistent files to a separate protected backup destination. Example operator command: mariadb-dump --defaults-extra-file=/private/mysql-backup.cnf --single-transaction --skip-add-drop-table DATABASE_NAME > /private/backups/timestamp.sql. The private cnf stores credentials; never put passwords in command history or chat. Use Hostinger backups/exports where shell access is unavailable, and confirm the archive includes the actual MySQL database and private files.

Restore into a NEW empty database first, using the database client with that explicit target selected. Verify table counts, content hashes/critical associations, student identity links, membership/payment history, UTF-8, and the original vault key. Restrict/encrypt backup storage and periodically test restoration. Retention and offsite storage need an owner-selected policy; no unsupported automatic-backup promise is made.

Local backup/restore test status: ${backup.restoreEqual?'PASS: '+backup.tables.length+' tables matched content hashes in a separate empty restore database.':'PENDING: see local test output; do not claim restoration yet.'} MariaDB restart persistence: ${backup.restartPersistence?'PASS':'PENDING'}. Test backups and their credential file remain ignored under .local-tools/. No production restore occurred.

Rollback: preserve the current database, select the previously verified code release, and check its compatibility with the current additive schema. If data recovery is needed, restore a verified backup into another database, reconcile payments received since that checkpoint, and only then switch configuration with approval. Never overwrite current financial records with an old dump as a routine code rollback.
`,
'11_FUTURE_UPDATE_WORKFLOW':`# Safe future updates

Develop on a feature branch → local MySQL tests → isolated staging MySQL and public staging acceptance → protected backup checkpoint → owner approval → production deployment → read-only health/auth/content/payment verification.

Build/start commands must never reset, truncate, import or seed production tables. Run additive versioned migrations explicitly with the migration operator and record applied versions/checksums. Migration edits after application are rejected. Add new migrations; do not rewrite successful ones. Keep backward compatibility across release/rollback windows.

Hostinger deployments may replace the checkout under hbuilds/versions; persistent records live in MySQL and files live outside that tree. Never package .env, SQLite files, SQL data dumps, original uploaded PDFs or credential CSVs into GitHub artifacts. Copy persistent storage through a controlled one-time migration and back it up independently.

Use manual production approval initially. Confirm watched branches before pushing. No assumption is made that this repository's current origin or default branch is the intended production trigger. Rotate secrets separately from ordinary UI releases, retaining the vault key needed for encrypted data.
`,
'12_DEPLOYMENT_TEST_RESULTS':`# Deployment test evidence

Executed locally on 17 November 2026:

| Check | Result |
|---|---|
| Isolated npm ci --ignore-scripts | PASS; 211 packages installed from lockfile in .local-tools/clean-checkout |
| Production dependency audit | PASS; zero known vulnerabilities |
| Existing production build | PASS; 2,215 modules; large-bundle warning remains |
| Node 24.22.3 build | PASS; official executable checksum verified |
| MySQL initial migration/import | PASS; 54 source tables, 36,520 records |
| Repeat migration/import | PASS; no added duplicate records |
| Foreign-key/relationship audit | PASS; source violations zero and eleven checked links have zero missing parents |
| Real MariaDB integration under Node 24 | PASS; utf8mb4, application pricing/analytics, injection payload, rollback and version idempotency |
| Selected unit/security regression suite | PASS; 40 tests, zero failures |
| Normal student HTTP flow on MySQL | PASS; password authentication, wrong-password rejection, admin denial, own tasks/membership, live feed, watch history, real paper questions, bookmarks, revoked logout token |
| Node 24 staging-like startup | PASS; NODE_ENV=production, APP_ENV=staging, separate local MySQL, external storage |
| Browser mobile/desktop | PASS; landing/login render at 390/1440; zero JS page errors |
| Read-only Test Razorpay credentials | PASS; authenticated API read using MySQL configuration |
| SMTP TLS authentication | PASS; no email sent |
| Backup/restore and DB restart | ${backup.restoreEqual&&backup.restartPersistence?'PASS':'PENDING'}; see report 10 |
| Git secret history | BLOCKED release: historical Google secret and private SQL export require action |
| Hosted Google sign-in / inbox OTP / captured checkout | BLOCKED; normal hosted staging/browser acceptance not performed |
| Physical iOS playback / all private PDFs | NOT RETESTED; external provider entitlement/device verification required |
| Lint/typecheck | NOT CONFIGURED; JavaScript project has no such scripts |
| GitHub push/Hostinger production deployment | NOT RUN; not authorized |

Representative commands: node --env-file=.local-tools/mysql-test.env database/migrate.mjs; node --env-file=.local-tools/mysql-test.env database/import/migrate_sqlite_to_mysql.js --source database.sqlite; RUN_MYSQL_TESTS=true with node --test tests/mysql_integration.test.mjs; node scripts/mysql_http_smoke.mjs with private test settings; node scripts/smoke_deployment.mjs http://127.0.0.1:3004; node scripts/browser_deployment_smoke.mjs. On PowerShell set $env:RUN_MYSQL_TESTS='true' first. Tests refuse production targets. No test pass is inferred from an unexecuted hosted action.
`,
'13_HOSTINGER_STEP_BY_STEP_GUIDE':`# Interactive Hostinger guide

Proceed one action at a time in the conversation. Owner has confirmed a Business plan; account-specific Web App availability is still to be seen.

Current action: open hPanel → Websites → Create site/Add website and check for Web App or Node.js Apps on the Business plan. Report whether it appears, or provide a redacted screenshot. Do not deploy, attach the final domain or change DNS yet. No secret is needed for this action.

Later sequence, only after each prior result is confirmed: prepare study subdomain without touching main-site/email records; create separate staging/production databases; privately obtain their actual connection settings; verify a migration execution method; run schema/import/reconciliation against staging; confirm the user's actual GitHub repository and approved preparation branch; configure Express/Node 24 build/start; enter private environment variables and external storage; deploy to a temporary staging address; complete normal Google/OTP/admin/payment acceptance; verify persistence/backup/access; obtain explicit final-domain go-live approval. Live payments require separate approval.

At every step state the exact page/action/value, protect unrelated records, request only a completion result or redacted screenshot, and wait. Never request passwords, SMTP credentials, session/vault keys or gateway secrets in chat. Hostinger MCP is not configured in this session; no account state was read or changed through it.
`,
'14_DEPLOYMENT_READINESS':`# Deployment readiness

Classification: NOT READY for production go-live. Local MySQL implementation/build/preparation is substantially verified; this classification is driven by release security and external acceptance blockers, not an assertion that production has already been deployed.

Completed: asynchronous MySQL runtime across database consumers; preserved data with resumable non-overwriting import; additive checksummed migrations; relationship/index/session schema; Test/production payment isolation; session revocation; persistent storage separation; build/start package; Node 24 staging preview; real local database/HTTP/browser tests; environment and operating documentation.

Blockers: revoke/rotate the historically exposed Google client secret and privately review the historical SQL export; confirm intended GitHub destination/access and watched deployment branch; verify account Web App/migration/storage capabilities; provision separate hosted staging/production databases; perform hosted Google sign-in and OTP inbox delivery, normal superadmin acceptance, captured Razorpay Test purchase and duplicate webhook checks; verify external authorized media/PDF access and content provenance. Backups/restoration must be signed off for the actual hosting account.

Git: codex/hostinger-mysql-preparation; work remains uncommitted alongside previous authorized work. No new commit, remote change, push, PR, production deployment, merchant-webhook change or Live activation occurred. database/seed_data.sql is staged for removal from tracking; the local file is preserved and its historical export still needs review.

Next owner action: in Hostinger Websites, check whether Create site/Add website offers Web App/Node.js on the confirmed Business plan. Report that result. Do not switch the public domain or make a purchase. The interactive setup continues from that result.
`
};
sections['02_DATA_MIGRATION_REPORT']+=`\n## Shared test-question association repair\n\nThe source's questions.paper_id can represent only one of several papers sharing a question. Cached authorized snapshots contain 44,444 question placements across all 464 papers. The explicit import_paper_snapshots.mjs import populated test_paper_questions with these links, without duplicating canonical questions or fabricating content. Per-paper variants are supported; this dataset required ${associations.variantSnapshots??'pending'} variants and ${associations.newQuestions??'pending'} new questions. Papers imported: ${associations.papers??'pending'}; linked placements: ${associations.associations??'pending'}; papers without associations: ${associations.papersWithoutAssociations??'pending'}. A repeat import must insert zero new links.\n\nThe application now reads these associations from MySQL before any local cache fallback. The staging preview has no temp_discovery directory. Reference text is absent in ${quality.questionsWithoutReference??'pending'} canonical questions; missing citations are not invented. Missing canonical answer keys: ${quality.questionsWithoutCanonicalAnswer??'pending'}.\n`;
sections['04_MYSQL_SCHEMA_AND_IMPORT']+='\nAfter the SQLite import, run node database/import/import_paper_snapshots.mjs --source /private/authorized/full_papers. This is essential: the legacy single paper_id column loses shared-paper associations. Version 004 creates the normalized junction and optional variant snapshots. Repeat import checks existing positions/content and refuses conflicting overwrites. Keep source snapshots private, and never depend on them being in a deployment checkout.\n';
sections['01_PROJECT_AUDIT']+='\nAdditional fixes from tracing actual routes: test submissions now persist their server-computed results atomically in MySQL; admin course/category/subject/chapter/question/test-series/faculty writes use the local application database with a superadmin gate. Legacy admin pages now attach their normal admin session to same-origin APIs. No real admin login was bypassed; signed-in owner acceptance remains required. Rich question/reference HTML is sanitized with DOMPurify. The React review preserved existing components/hooks while connecting their authenticated requests.\n';
sections['09_SECURITY_AUDIT']+='\nRichText previously inserted raw HTML; it now uses DOMPurify with an HTML-only profile and forbidden embedded/form content. A real-browser malicious-markup test checks removal of executable attributes/URLs while preserving Sanskrit and formatting. OTP consumption uses a single conditional database update so concurrent reuse cannot issue multiple sessions; password recovery revokes older student sessions. Admin fetch only attaches tokens to same-origin first-party APIs. The global question endpoint now requires entitlement.\n';
sections['09_SECURITY_AUDIT']+='\nThe final current-tree scan also includes untracked, unignored source/configuration files. Excluded private snapshots/uploads/artifacts are not deployment source. The exposed historical Google value was not printed or automatically rotated.\n';
sections['12_DEPLOYMENT_TEST_RESULTS']+='\nAdditional checks: shared-paper associations are verified in real MySQL; all 464 papers have a database association list. Normal HTTP submission persists the authoritative paper title and result. A formerly empty shared paper is exercised on the cache-free staging preview. Rich-text XSS is checked in the fresh browser. Legacy admin CRUD role/validation/unpublish behavior is checked in isolated fixtures; actual owner browser acceptance remains pending.\n';
sections['06_GITHUB_DEPLOYMENT']+='\n.github/workflows/deployment-preparation.yml runs Node 24 build, unit/security tests and production dependency audit on pull requests/manual invocation. It contains no deployment or private database import step and has not been run on GitHub.\n';
sections['06_GITHUB_DEPLOYMENT']+='\nThe old temp_discovery cache and generated audit/browser artifacts were also removed from Git tracking while preserving every local file. Their older history remains; review it privately before publishing a repository. Authorized paper data must be imported privately into MySQL, not bundled as discovery-cache files.\n';
sections['14_DEPLOYMENT_READINESS']+='\nLegacy general media upload now reports an actual failure when its authorized service is unavailable; it no longer fabricates success. A permanent general document-upload workflow and a signed-in audit of every legacy admin form remain pending. Custom gateway-logo upload uses persistent storage. Course/question CRUD now operates on MySQL; question bulk import validates complete options and commits batches atomically.\n';
sections['08_RAZORPAY_DEPLOYMENT']+='\nStudent checkout is also disabled when APP_ENV=production while only Test credentials are selected; use the separate staging database for Test purchases. Admin diagnostics remain a separate non-membership Test flow. This avoids displaying a checkout that cannot grant production access.\n';
for(const key of Object.keys(sections))sections[key]=sections[key].replaceAll('2,215 modules','the current module set').replaceAll('40 tests','45 tests').replaceAll('211 packages','213 packages');
sections['12_DEPLOYMENT_TEST_RESULTS']+='\nThe final build transformed 2,218 modules. The production dependency audit was rerun after DOMPurify was added. The separate clean-install verification then installed 213 locked packages.\n';
const changed=['.gitignore','.env.example','package.json','package-lock.json','.github/workflows/deployment-preparation.yml','server/db.js','server/db_mysql.js','server/databaseRuntime.js','server/productionConfiguration.js','server/persistentStorage.js','server/asyncCollections.js','server/curriculumAdmin.js','server/oneTimeCodes.js','server/paperQuestions.js','src/context/AuthContext.jsx','src/services/supabaseClient.js','src/services/adminFetch.js','src/services/safeHtml.js','src/components/RichText.jsx','database/schema.sql','database/indexes.sql','database/README.md','database/migrate.mjs','database/import/source-schema.json','database/import/migrate_sqlite_to_mysql.js','database/import/import_paper_snapshots.mjs'];
changed.push('docs/LOGIN_ROUTE_REPAIR.md','scripts/redact_known_secret_document.mjs');
for(const name of fs.readdirSync('server').filter(n=>n.endsWith('.js'))){const prior='.local-tools/pre-mysql-server/'+name,current='server/'+name;if(fs.existsSync(prior)&&fs.readFileSync(prior,'utf8')!==fs.readFileSync(current,'utf8'))changed.push(current);}
for(const name of fs.readdirSync('src/pages/admin').filter(n=>n.endsWith('.jsx'))){const file='src/pages/admin/'+name;if(fs.readFileSync(file,'utf8').includes('adminFetch as fetch'))changed.push(file);}
changed.push('src/pages/AdminCmsPage.jsx');
for(const name of fs.readdirSync('database/migrations/mysql').filter(n=>n.endsWith('.sql')))changed.push('database/migrations/mysql/'+name);
for(const name of ['.env.example','.env.production.example','README.md','DEPLOYMENT_CHECKLIST.md','build.mjs','start.mjs','runtime.json','hostinger-deploy.sh','verify_hostinger_db.js','ecosystem.config.cjs'])changed.push('deploy/hostinger/'+name);
for(const name of Object.keys(sections))changed.push('docs/'+name+'.md');
for(const name of ['inspect_database.mjs','generate_mysql_schema.mjs','convert_database_async.cjs','minimize_migration_diff.cjs','setup_local_mysql.mjs','restart_local_mysql.mjs','check_mysql_data.mjs','mysql_http_smoke.mjs','prepare_staging_check.mjs','browser_deployment_smoke.mjs','probe_services_mysql.mjs','smoke_deployment.mjs','test_backup_restore_mysql.mjs','scan_secrets.mjs','run_deployment_tests.mjs','run_mysql_tests.mjs','connect_admin_fetch.mjs','write_deployment_reports.mjs'])changed.push('scripts/'+name);
for(const name of ['admin_fetch','admin_student_data','content_source_auth','curriculum_admin','email_templates','gateway_admin','gateway_configuration','lecture_notes','live_classes','membership_pricing','membership_renewal_security','mysql_integration','note_files','one_time_codes','production_configuration','production_gateway','pwa_install'])changed.push('tests/'+name+'.test.mjs');
sections['12_DEPLOYMENT_TEST_RESULTS']+='\n## Preparation file inventory\n\nThis includes touched/new preparation files and updated tests; earlier unrelated workspace changes remain separate.\n\n'+[...new Set(changed)].filter(f=>fs.existsSync(f)).sort().map(f=>'- '+f).join('\n')+'\n';
fs.mkdirSync('docs',{recursive:true});for(const [name,body]of Object.entries(sections))fs.writeFileSync('docs/'+name+'.md',body);
fs.writeFileSync('database/README.md','# Database operations\n\nSee ../docs/04_MYSQL_SCHEMA_AND_IMPORT.md and ../docs/02_DATA_MIGRATION_REPORT.md.\n\nCanonical migrations live under migrations/mysql/. The legacy files directly under migrations/ and the old indexes.sql are not the current runner input. Use npm run db:migrate, then the explicit private-source import command. MySQL startup never seeds or imports data.\n');
fs.writeFileSync('database/indexes.sql','-- Current indexes are versioned in database/migrations/mysql/.\n-- Do not combine legacy index scripts with the current migration runner.\n');
fs.writeFileSync('deploy/hostinger/README.md','# Hostinger package\n\nExpress / Node 24.x. Install npm ci; build node deploy/hostinger/build.mjs; start node deploy/hostinger/start.mjs; output dist. See runtime.json.\n\nRead docs/03_HOSTINGER_BUILD_CONFIGURATION.md through docs/14_DEPLOYMENT_READINESS.md at project root. Configure private environment and storage outside release directories. Explicit migrations/import precede startup; no automatic schema changes or database seeds. Production remains blocked pending documented security and staging acceptance. Do not deploy without approval.\n');
fs.writeFileSync('deploy/hostinger/DEPLOYMENT_CHECKLIST.md','# Deployment acceptance\n\nThe current implementation and evidence are documented in ../../docs/12_DEPLOYMENT_TEST_RESULTS.md and ../../docs/14_DEPLOYMENT_READINESS.md. Follow ../../docs/13_HOSTINGER_STEP_BY_STEP_GUIDE.md interactively. Do not import the historical seed_data.sql or deploy an assumed branch.\n');
fs.writeFileSync('deploy/hostinger/hostinger-deploy.sh','#!/usr/bin/env sh\nset -eu\n# Build preparation only. No git pull, deploy, migration, reset, seed or restart.\nnpm ci\nnode deploy/hostinger/build.mjs\nprintf "%s\\n" "Build complete. Deployment requires the approved Hostinger staging workflow."\n');
const example=fs.readFileSync('.env.example','utf8');
fs.writeFileSync('deploy/hostinger/.env.example',example);
fs.writeFileSync('deploy/hostinger/.env.production.example',example.replace('APP_ENV=development','APP_ENV=production').replace('NODE_ENV=development','NODE_ENV=production').replaceAll('http://localhost:3001','https://study.ayurvedasidhi.com').replace('HOST=127.0.0.1','HOST=0.0.0.0').replace('PORT=3001\n','# PORT is supplied by Hostinger.\n'));
const sql=fs.readdirSync('database/migrations/mysql').filter(n=>n.endsWith('.sql')).sort().map(n=>fs.readFileSync('database/migrations/mysql/'+n,'utf8')).join('\n');fs.writeFileSync('database/schema.sql',sql);
console.log('Wrote all 14 deployment reports and current operating instructions.');
