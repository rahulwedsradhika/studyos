# Current email templates

The Email Centre at `/#/admin/email` manages ten Pratyaksh Ayurveda templates.
The shared HTML uses tables, inline styling, a 600px fluid layout, responsive
padding and a plain-text alternative. It does not depend on external images,
fonts or scripts. Email clients may render rounded corners differently.

## Runtime connections

| Template | Current trigger |
| --- | --- |
| email_verification_otp | Student email verification request |
| login_otp | Student OTP sign-in request |
| admin_login_otp | Invited administrator OTP sign-in request |
| password_recovery_otp | Password recovery request |
| system_smtp_test | Administrator explicitly sends a test |
| welcome_student | Available for manual composition; no automatic trigger |
| membership_activated | Available for manual composition; no automatic trigger |
| payment_confirmation | Available for manual composition; no automatic trigger |
| membership_expiry_reminder | Available for manual composition; no scheduler |
| account_notification | Available for manual composition |

Template enablement does not create a scheduler or send an email. This upgrade
does not dispatch messages. Only send payment confirmations after checking the
authoritative payment record. Membership renewal wording permits renewal after
expiry, and does not advertise payment while a membership is active.

## Links and sender

`EMAIL_APP_URL` is an optional server-only HTTPS origin, defaulting to
`https://pratyakshayurveda.in`. Rendered links use the application's hash routes.
System link variables override caller variables. The mailbox stays the existing
configured SMTP mailbox; the sender display name is Pratyaksh Ayurveda.
`SMTP_FROM_NAME` overrides the database display name. Passwords remain in the
server environment and never appear in template previews.

## Editing and previews

Use Templates → Preview to switch between desktop, mobile and plain text.
Preview HTML is isolated in a sandboxed iframe. Authentication templates must
retain `{{otp_code}}` in both bodies. Unknown variable names and multiline
subjects are rejected. Composition provides fields for the selected template's
variables, escapes HTML values, and rejects unresolved tokens before dispatch.
Preview sample values are examples, not student or payment records.

## Upgrade and recovery

`upgradeEmailTemplates` applies `pratyaksh-email-design-2026-11-v1` once.
Prior rows are saved as JSON in `email_template_backups` by template key.
Existing enabled/disabled states and IDs are retained. Later administrator edits
survive restarts. Per-template Restore Default uses the new canonical design;
it is an explicit administrator action.

Verification: `node --test tests/email_templates.test.mjs` and `npm run build`.
SMTP connection verification does not send a message or prove inbox placement.
