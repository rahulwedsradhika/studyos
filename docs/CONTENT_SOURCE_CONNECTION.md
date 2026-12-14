# Production classroom source connection

The local membership/admin session and the original production provider session are separate. An active local admin or paid member does not automatically have an enrolled account on the original provider.

Observed on 2026-11-16 using read-only requests:

- Course catalog and chapter metadata: HTTP 200, successful.
- `video/chapter/:id`: HTTP 403, enrolled-course access required.
- `notes/chapter/:id`: HTTP 200 with `status: false`, enrolled-course access required.
- `test-paper/student/:id`: HTTP 200 with `status: false`, Unauthorized Access.

No production content credential was configured in the project's `.env` during diagnosis.

The local development `.env` is set to `PRATYAKSH_CONTENT_MODE=local` while the live provider is unavailable. Lecture, notes, question, and practice paper routes read from the local database without probing the live content API. The existing membership check still runs first. Empty chapters return an empty list rather than an unrelated lecture. To resume live-first behavior with a lecture snapshot fallback, set `PRATYAKSH_CONTENT_MODE=live-first` and `PRATYAKSH_CONTENT_SNAPSHOT_ON_AUTH_DENIAL=true`; live-only mode never uses the local fallback.

## Connect an authorized source account

Have the source provider issue a bearer token with permission for this application's licensed courses. Configure it on the Express server only:

```dotenv
PRATYAKSH_CONTENT_TOKEN=<authorized-production-provider-token>
```

Restart the Express process after updating the environment. Do not use a local admin token, Google ID token, browser cookie, or a `VITE_` variable for this setting. The configured token is used only by the Express content gateway behind its membership check; it is not automatically enabled in the public preview adapter. Requests fail on upstream redirects to avoid forwarding credentials elsewhere.

The provider must authorize the account for the requested courses. If an authorized token still returns access denied, the provider needs to correct the account's enrollment or issue an appropriate integration credential.

Without the explicit snapshot setting, HTTP errors and access-denied JSON are reported as `CONTENT_SOURCE_AUTH_REQUIRED`. Question and paper endpoints continue to fail closed on provider denial.
