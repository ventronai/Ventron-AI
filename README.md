# Ventron AI

Ventron AI is a modular Node.js Messenger bot framework.

## Runtime

- Node.js 22.12.0 or newer
- CommonJS
- Official Meta Messenger webhook and Graph API integration is kept separate from the optional unofficial effects adapter.

## Native Messenger effects (optional)

The `!effect` command supports these effect names when the optional adapter is enabled:

- Bubble: `love`, `gift`, `celebration`, `fire`
- Avatar: `avatar_love`, `avatar_angry`, `avatar_laugh`, `avatar_cry`

Examples:

```text
!effect list
!effect fire Hello!
!effect avatar_love
```

Avatar effects require an animated GIF attachment to render. FCA-NX 8.0.0 documents automatic matching GIF attachment for love, laugh and cry; angry requires the package's `avatar_angry.gif` asset. Effect rendering depends on Messenger client support and is not guaranteed.

### Important: unofficial adapter

Native effects are not part of the Official Meta Messenger Send API exposed by this project. This optional adapter uses `fca-nx`, an unofficial cookie/AppState-based Messenger client. It is separate from Meta's official Page API. Using unofficial automation may trigger Facebook checkpoints, account restrictions or other enforcement. Use only an account you control, understand the platform terms, and preferably test with a non-primary account. Never send passwords or AppState cookies in chat, issues, or commits.

FCA-NX 8.x is published under AGPL-3.0-or-later. Review its license obligations before using/distributing Ventron in a closed-source or commercial deployment. It is intentionally not included as a mandatory dependency.

### Setup

1. Install Node.js 22.12.0+.
2. Install project dependencies: `npm install`.
3. If you accept the unofficial adapter and its license terms, install the optional package: `npm install fca-nx@8.0.0`.
4. On your server only, create `secrets/messenger-appstate.json` containing the AppState JSON array exported by your own authorized account. Do not commit this file.
5. Set environment variables:

```env
MESSENGER_UNOFFICIAL_ENABLED=true
MESSENGER_APPSTATE_PATH=./secrets/messenger-appstate.json
```

6. Start with `npm start`.

If the adapter is not enabled or AppState is missing, Ventron starts without the optional effects connection; `!effect` reports why it cannot send.

## Official Meta Messenger setup

Configure your Meta Page access token, app secret and webhook verify token on the deployment platform. The official Page API and webhook should be implemented/configured independently. The unofficial adapter does not replace Meta app review, Page permissions or webhook setup.

## Railway

Set the required environment variables in Railway's Variables panel. Never put tokens, app secrets, passwords or AppState JSON in GitHub. Use the generated Railway domain as the Meta webhook callback URL and configure the webhook path used by this project.

## Scripts

- `npm start` — start the runtime
- `npm run check` — syntax-check key runtime files
- `npm run dev` — restart on source changes

## Security

- Keep `.env`, `secrets/`, AppState files and tokens out of Git.
- Rotate any credential accidentally committed.
- Do not use the unofficial adapter to bypass checkpoints or account enforcement.


## Railway deployment checklist

1. Connect the GitHub repository to a Railway project and select the `feature/native-messenger-effects` branch for preview deployment.
2. Railway build: Nixpacks (configured in `railway.json`).
3. Start command: `npm start`.
4. Health check path: `/health`.
5. Runtime: Node.js 22.12.0 or newer (declared in `package.json`).
6. Add environment variables in Railway's Variables panel; do not commit secrets:

```env
HOST=0.0.0.0
PORT=${{PORT}}
MESSENGER_VERIFY_TOKEN=replace-with-a-long-random-value
MESSENGER_APP_SECRET=
MESSENGER_PAGE_ACCESS_TOKEN=
MESSENGER_API_VERSION=v21.0
MESSENGER_UNOFFICIAL_ENABLED=false
MESSENGER_APPSTATE_PATH=./secrets/messenger-appstate.json
```

7. Generate a Railway public domain, then test `/`, `/status`, `/diagnostics` and `/health`.
8. Configure the Meta webhook callback as `https://YOUR-RAILWAY-DOMAIN/webhook` and use the exact same `MESSENGER_VERIFY_TOKEN` in Meta.

**Deployment limitation:** the current official Page API transport in `src/platform/messenger.js` is still a placeholder and returns `MESSENGER_TRANSPORT_NOT_CONNECTED`. A successful Railway health check only proves the Node service is running; it does not mean official Messenger replies are operational. Implement and test the Graph API send transport before announcing the bot as fully connected.

The optional unofficial effects adapter is disabled by default. Enabling it requires a compatible private AppState file mounted or securely supplied on the Railway service. Do not put AppState JSON into GitHub or send it in chat.


## Multi-platform deployment

The repository includes deployment manifests for multiple Node.js hosting platforms:

### Railway
- Uses `railway.json`.
- Connect the GitHub repository and select `feature/native-messenger-effects` for a preview deployment.
- Build with Nixpacks and start with `npm start`.
- Health check: `/health`.

### Render
- Uses `render.yaml` (Blueprint).
- Create a new Blueprint from the GitHub repository and select the feature branch.
- Review the service plan and environment variables, then apply.
- Health check: `/health`.

### Replit
- Uses `.replit` and `replit.md`.
- Import the GitHub repository, install packages with `npm install`, then Run.
- For a public endpoint, create a Replit Deployment and configure Secrets.

### Docker / VPS / any container host
- Build: `docker build -t ventron-ai .`
- Run: `docker run --rm -p 3000:3000 -e PORT=3000 -e HOST=0.0.0.0 ventron-ai`
- Supply required credentials as environment variables or a secure secret manager.

### Procfile-compatible hosts
- The root `Procfile` declares `web: npm start`.

**Important:** these manifests make the project deployable on the platforms; they do not create hosting accounts, authorize provider access, or launch services automatically. Deploy each provider from its dashboard. A green `/health` response confirms the Node service is running only. The Official Meta Messenger Page API send transport remains a placeholder and must be completed before real Page messages can be sent.
