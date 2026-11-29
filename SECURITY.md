# Security Policy — AarogyaAir

## Supported Versions

| Version | Supported |
| ------- | --------- |
| `0.1.x` (AarogyaAir 2.1, `main`) | Yes |

## Reporting a Vulnerability

If you discover a security, privacy, authentication, or AI guardrail vulnerability in AarogyaAir, please **do not** open a public issue with exploit details.

1. Contact the repository maintainer directly via GitHub Security Advisories ("Report a vulnerability" in the repository **Security** tab).
2. Include steps to reproduce, affected files/endpoints, and potential impact.
3. We aim to acknowledge reports within 48 hours and publish fixes before public disclosure.

## Built-in Security Controls

- **Zero Secrets in Client Bundles:** `GENAI_API_KEY`, server environment secrets, and Admin/service credentials never appear in `src/` or `dist/`. Checked automatically by `npm run check:client-secrets` (`scripts/check-client-secrets.mjs`).
- **Firestore & Backend Isolation:** Personal profiles, exposure logs, alerts, and scenarios are strictly scoped to `request.auth.uid` / verified Firebase JWT `uid`. Cross-user lookups on user-scoped routes return `404 Not Found` to avoid leaking resource existence.
- **Institutional RBAC Isolation:** Schools/institutions allow reading only by authorized `memberUids`, advisory publishing only by `owner | admin | coordinator`, and member management only by `owner | admin`. Student health records are never collected.
- **Deterministic First, AI Second:** Gemini outputs are JSON-parsed, schema-checked (`zod`), action-ID allowlisted, and cross-checked against `RiskContext` numeric tolerances and forbidden-claim filters before reaching clients.
- **Helmet CSP, Validation & Rate Limiting:** All responses carry strict security headers (`helmet`), request size caps (`413`), per-IP rate limits (`429` + `Retry-After`), redacted logs, and canonical error envelopes (`{ error: { code, message } }`).
- **Full Account Deletion:** Authenticated users can permanently purge both Firebase Auth credentials and server/Firestore data from Settings -> Delete Account (`DELETE /api/profile/account`).
