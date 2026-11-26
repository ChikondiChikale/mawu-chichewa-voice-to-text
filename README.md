# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:


# MAWU

MAWU turns spoken Chichewa into editable text. The mobile-first React app records audio in the browser and sends it to the Express API, which forwards it to Sunbird AI. Transcript history is stored locally in the browser.

## Requirements

- Node.js 22 or newer
- A Sunbird AI API token with access to audio transcription

## Run locally

Create `server/.env` with the API token:

```env
AUTH_TOKEN=your_sunbird_api_token
```

Install dependencies and start the frontend and API in separate terminals:

```sh
npm ci
npm --prefix server ci
npm run dev
```

```sh
npm --prefix server start
```

Open the Vite URL printed in the first terminal. Microphone access requires localhost or HTTPS. The Vite development server proxies `/api` to the local API on port 5000.

## Deploy to Render

The included `render.yaml` describes a single web service that builds the frontend and serves it with the API. To deploy:

1. Push this project to a Git provider supported by Render.
2. In Render, create a Blueprint from the repository and apply the `mawu` web service.
3. Enter the Sunbird AI token when Render prompts for the `AUTH_TOKEN` secret.
4. Wait for the deploy to become healthy, then open the service URL on a phone.

Render builds with `npm ci && npm --prefix server ci --omit=dev && npm run build` and starts with `npm start`. Express serves the production client and API from the same HTTPS origin. Audio uploads are held in memory, limited to 25 MB, and are not retained on the server. The `/healthz` endpoint is used for deployment health checks.

## Checks

```sh
npm run lint
npm run build
```
