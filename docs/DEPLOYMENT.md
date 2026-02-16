# Deployment (SecForge / AWS App Runner)

This app is a **Next.js** (Node.js) application. The production URL is [coin-integration-assesment.secforge.stg.security.ledger.com](https://coin-integration-assesment.secforge.stg.security.ledger.com/).

## App Runner configuration

The repo includes **`apprunner.yaml`** at the root so AWS App Runner can build and run the app from source:

- **Runtime:** Node.js 18
- **Build:** `npm ci` then `npm run build`
- **Start:** `npm start` (Next.js production server)
- **Port:** 3000

## If deployment fails

1. **Ensure the App Runner service uses the config file from the repo**
   - In AWS Console → App Runner → your service → **Configuration** tab.
   - Under "Source and deployment", confirm **Configuration source** is **Use a configuration file from your source repository** (and that the file is `apprunner.yaml` at the repo root).
   - If it was created for the old Python/FastAPI stack, switch the runtime to **Node.js** and either point to this config file or set:
     - **Build command:** `npm ci && npm run build`
     - **Start command:** `npm start`
     - **Port:** 3000

2. **Ensure the service is using this repository and the `main` branch**
   - After merging the chain integration assessment app into `main`, the deployment is triggered by the existing GitHub Actions workflow (`.github/workflows/deploy.yml`), which runs `aws apprunner start-deployment`. The **build** itself runs on App Runner using the code from the connected repo/branch.

3. **Check build logs in App Runner**
   - In AWS Console → App Runner → your service → **Deployments** → select the failed deployment → **View logs** to see the exact build or runtime error.

## Local production build

To reproduce the deployment build locally:

```bash
npm ci
npm run build
npm start
```

Then open http://localhost:3000 (Next.js uses port 3000 for `next start` unless `PORT` is set).
