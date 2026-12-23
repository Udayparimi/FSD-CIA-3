# Student project tracker

**Which proposals still need attention before submission?** A course coordinator can track proposed, ongoing and completed projects, find a student or guide and review submission dates against the stage counts.

<a href="docs/review/desktop.webp"><img width="75%" src="docs/review/desktop.webp" alt="Submission schedule with four projects across three stages"></a> <a href="docs/review/mobile.webp"><img width="22%" src="docs/review/mobile.webp" alt="Submission schedule with four projects across three stages on a phone"></a>

*Synthetic submissions on a local MongoDB instance · [Desktop](docs/review/desktop.webp) · [Mobile](docs/review/mobile.webp)*

## How it works

React renders the submission schedule and stage filters. Express validates project fields at `/projects`. Mongoose persists the records in MongoDB. The browser derives summary counts from the loaded projects.

## Run locally

Use Node.js 24, npm and a local MongoDB 8 instance on loopback. Start with a **fresh, dedicated database**. The commands use a POSIX shell from the repository root. On PowerShell, set the same variables in the API process environment. The example URI contains no credentials.

```sh
cd backend
npm ci
export MONGO_URI=mongodb://127.0.0.1:27017/review_fsd_cia_3
npm start
```

Start the frontend in a second terminal from the repository root.

```sh
cd frontend
npm ci
npm start
```

Open `http://localhost:3000/`. The included API listens on loopback port 5000.

## Try it and verify

1. Add a fictional proposal called Campus wayfinding, choose a guide and enter a submission date.
2. Move it to Ongoing and search by title. Verify the stage count and date, then refresh to confirm persistence.
3. Filter for Completed. A proposal still in progress should disappear. Clear the filter and verify the row returns.

Run `npm run build` in frontend for the production bundle.

## Access and recovery

Use synthetic data on loopback. Development access is unauthenticated. The private HTTPS configuration supports a single trusted operator. Keep the database private. Follow the [operations guide](OPERATIONS.md) for HTTPS, secret separation, encrypted archives, restore drills and an optional backup timer. Run `python ops/test_backup.py` after installing the recovery dependencies. No live service or backup schedule is enabled by this repository.

**Next step** · Add per-guide permissions and a change history before opening access to a department.

### Media and license

The screenshots show this project running locally. Dependencies retain their own licenses. No standalone project license is included. Ask the author before redistribution.
