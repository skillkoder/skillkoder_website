# SkillKoder Website

The public website is a React frontend in [`frontend`](./frontend). It is designed to build and deploy as a static site; course, blog, career, location and SEO content is stored in the frontend source.

## Run locally

```powershell
cd frontend
npm install
npm start
```

The development server opens the site at `http://localhost:3000`.

## Build and test

```powershell
cd frontend
npm test -- --watchAll=false
npm run build
```

No application backend is required to run or build the website. Course pages use the local catalogue in `frontend/src/content`, and contact, demo and enrollment forms prepare an email draft for the visitor to send from their email app. Brochures are static PDF downloads.
