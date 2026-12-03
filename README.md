# ILLAM360 frontend

React and Vite frontend for the ILLAM360 website and customer, partner, and admin portals.

## Run locally

```sh
npm ci
npm run dev
```

In development, `/api` requests are proxied to `http://localhost:5000`.

## Deploy to Vercel

1. Import the `yasthakir/illam360-frontend` repository in Vercel.
2. Keep the project root at the repository root. Vercel uses `vercel.json` to run `npm run build` and publish `dist`.
3. Add `VITE_API_URL` to the Vercel project environment variables. Set it to the Render API URL ending in `/api`, for example `https://illam360-api.onrender.com/api`.
4. Redeploy after adding or changing the environment variable.

The rewrite in `vercel.json` serves the React app for client-side routes such as `/admin`, `/partner`, and `/review/...`.
