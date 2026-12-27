# Ventron AI on Replit

## Run
- Use Node.js 22.12.0 or newer.
- Run `npm install`.
- Press Run or execute `npm start`.
- The server binds to `0.0.0.0` and uses the platform-provided `PORT`.

## Secrets
Add Meta credentials through Replit Secrets, never in source files:
- `MESSENGER_VERIFY_TOKEN`
- `MESSENGER_APP_SECRET`
- `MESSENGER_PAGE_ACCESS_TOKEN`

The optional unofficial effects adapter remains disabled unless deliberately enabled. Do not store private AppState in the repository.

## Health
Check `/health`, `/status` and `/diagnostics` on the published web URL.

Note: a healthy web deployment does not imply the Official Meta Graph API send transport is complete.
