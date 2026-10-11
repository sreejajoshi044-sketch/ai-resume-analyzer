# AI Resume Analyzer deployment from Windows

This copy was prepared from C:\ai-resume-analyzer\ai-resume-analyzer. Original files were preserved. Secrets, uploads, PDFs, virtual environments, and Git history were excluded. This has not been deployed and no cloud database has been created.

## Architecture and limits

Browser → Vercel React/Vite frontend → Render Express + Python Docker service → Neon PostgreSQL.

Vercel supports Node and Python functions, but a Node deployment does not automatically package your Windows Python virtual environment. The existing subprocess uses a Windows-only executable. Standard Functions have request/response payload limits of 4.5 MB, below this application's 5 MiB PDF allowance, as well as duration, memory and bundle limits. The frontend calls Render directly so PDF requests do not pass through Vercel Functions or rewrites. Vite's development proxy does not operate in the production build.

Docker installs both runtimes together. Python dependencies are pinned to versions observed in your installed environment. Python subprocesses have a 60-second timeout. Analysis PDFs are deleted after success/failure; do not use container storage as permanent resume storage. The legacy upload-only endpoint still retains PDFs temporarily. NLP here extracts PDF text and uses skill matching and TF-IDF; scanned image-only PDFs need a separate OCR feature.

## 1. Create hosted PostgreSQL

1. Sign in to https://console.neon.tech and create a project. Choose a region near the Render service.
2. Open Connect, select database/role, and copy the PostgreSQL connection string. Preserve the supplied TLS parameters. Use the pooled URL for the backend and direct URL for migrations/imports. Do not send the password in chat.
3. In Neon's SQL Editor, run schema.sql from this folder. It matches the table structure retrieved from the earlier chat.
4. Keep DATABASE_URL only in Render environment variables. It must never be a VITE_ variable: those are public browser configuration.
5. This creates an empty table. To move existing rows, use Windows pg_dump with --no-owner --no-acl, then restore into a fresh hosted database with psql and ON_ERROR_STOP=1. Do not run schema.sql first if importing a full schema dump. Keep dumps outside Git and use PostgreSQL tools compatible with your local server version. The earlier chat showed zero rows; the current local database was not inspected.

## 2. Upload the prepared copy to GitHub

Open PowerShell in this deployment-ready folder. Create an empty GitHub repository first, without a generated README. Replace YOUR-USER below with your account name. If this folder is already a Git repository, inspect existing remotes instead of reinitializing it.

```powershell
git init
git add .
git status --short
git diff --cached --stat
git commit -m "Prepare resume analyzer for cloud deployment"
git branch -M main
git remote add origin https://github.com/YOUR-USER/ai-resume-analyzer.git
git push -u origin main
```

Inspect staged files before committing. .gitignore excludes secrets, virtual environments, node_modules and uploaded PDFs. Commit both existing package-lock.json files. Use GitHub's normal browser authentication if prompted.

## 3. Deploy Express and Python on Render

1. Sign in to https://dashboard.render.com. Choose New → Web Service and connect the GitHub repository.
2. Select Docker runtime, repository root as the service root, and ./Dockerfile as the Dockerfile path. Do not set root to backend: Docker needs ai-service too.
3. Choose a service plan with sufficient memory for scikit-learn and simultaneous requests. Review current plan pricing and sleep behavior before confirming.
4. Add DATABASE_URL with the Neon connection string. Add FRONTEND_ORIGINS temporarily as http://localhost:5173; update it to the exact Vercel origin after frontend deployment. Docker sets PYTHON_BIN=/opt/venv/bin/python and NODE_ENV=production.
5. Set health check path to /health. Deploy. The app listens on Render's PORT and 0.0.0.0.
6. Copy the HTTPS service URL. Open /health and /api/resume/history. The health endpoint checks the web process; the history endpoint verifies the database and table connection.

The original DB_HOST/DB_PORT/DB_USER/DB_PASSWORD/DB_NAME settings remain supported for local development. Production requires DATABASE_URL. Do not disable TLS certificate verification to hide connection errors.

## 4. Deploy the React frontend on Vercel

1. Sign in to https://vercel.com and choose Add New → Project. Import the same GitHub repository.
2. Set Root Directory to frontend, Framework to Vite, Build Command to npm run build, and Output Directory to dist. frontend/vercel.json includes the SPA fallback.
3. Set VITE_API_BASE_URL to your HTTPS Render service origin, with no /api suffix. Example: https://your-service.onrender.com.
4. Deploy and copy the final production frontend origin, such as https://your-project.vercel.app.
5. In Render update FRONTEND_ORIGINS to that exact origin (no trailing slash). Multiple explicitly trusted origins may be comma-separated. Save and redeploy/restart the service.
6. If you change VITE_API_BASE_URL, redeploy Vercel because Vite embeds it at build time. Add preview origins explicitly when you need preview deployments to call the backend.

## 5. Verify the application

Upload a text-based PDF under 5 MiB with a job description. Confirm that scores, skills and suggestions appear. Refresh the page and confirm the analysis is in history. Check that the hosted table contains the new row. Test a non-PDF and oversized upload; both should fail cleanly. Render logs should show neither a missing Python executable nor a missing resume_analyses table.

Common failures: a /api request returning HTML means frontend API base configuration is missing; a CORS/403 error means FRONTEND_ORIGINS differs from the actual page origin; ENOENT means PYTHON_BIN is wrong; relation does not exist means schema.sql was not applied to the database in DATABASE_URL; invalid JSON from Python means stdout contains something besides the result JSON. Python diagnostic output belongs on stderr.

The current history API returns the last 50 analyses to everyone who can reach the endpoint. CORS is not authentication. Use only demo data until user authentication and per-user database filtering are implemented. Cloud resources and account setup remain pending.

## Local checks and container test

```powershell
cd frontend
npm ci
npm run build
cd ..
docker build -t resume-analyzer .
```

To run Docker locally, start Docker Desktop and provide DATABASE_URL and FRONTEND_ORIGINS through a private env file excluded from Git. Publish port 10000 and test /health, then a real upload. For native Windows development in this copy, set PYTHON_BIN to C:\ai-resume-analyzer\ai-resume-analyzer\ai-service\venv\Scripts\python.exe in backend/.env and start the backend from its folder with npm start.

## Official references

Verification performed: frontend production build passed and backend JavaScript syntax checks passed. Full container build was unavailable because Docker Desktop's Linux engine was not running. The original Windows Python virtual environment could not launch its referenced Python installation, so Python execution remains unverified. A local HTTP smoke check was blocked by sandbox network permissions. Cloud database, upload-to-analysis flow, and production CORS still need end-to-end verification after account setup.

- https://vercel.com/docs/frameworks/frontend/vite
- https://vercel.com/docs/functions/limitations
- https://render.com/docs/docker
- https://render.com/docs/web-services
- https://github.com/neondatabase/website/blob/main/content/docs/get-started/connect-neon.md
