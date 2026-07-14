# BugForge

BugForge is a small production-style project-management application scaffold built for investigation, fixing, verification, and documentation exercises.

Candidate name: Harsh Vardhan Singh

## Stack

- Next.js frontend in `apps/web`
- Express API in `apps/api`
- MongoDB persistence through Mongoose
- Docker Compose for local orchestration
- GitHub Actions CI workflow

## Local Development

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env` if you want local environment overrides.
3. Start both apps: `npm run dev`

The API will use MongoDB when `MONGO_URI` is present and will fall back to an in-memory store when it is not. Production should use MongoDB.

## Scripts

- `npm run lint`
- `npm run test`
- `npm run build`

## Submission Files

- [candidate-checklist.md](candidate-checklist.md)
- [ai-usage-report-template.md](ai-usage-report-template.md)
- [engineering-report.md](engineering-report.md)

## Notes

The initial workspace was empty. This repository therefore starts as a clean baseline for the BugForge assessment rather than a repair of pre-existing code.