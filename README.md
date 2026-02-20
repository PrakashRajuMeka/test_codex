# Apollo to Affinity Prospect Pipeline (Node.js + Angular)

Internal web app to eliminate manual list building:

- GUI accepts prospect search criteria.
- Uses Apollo People API search.
- Retrieves up to N contacts (default 300).
- Deduplicates and normalizes contacts.
- Keeps only records with Email OR LinkedIn URL.
- Exports CSV and Excel files.
- Automatically pushes all eligible contacts to a fixed Affinity list every run.

## Architecture

- `server/`: Express API for Apollo search, data cleaning, export, and Affinity push.
- `client/`: Angular standalone UI for running and monitoring each import.

## Run locally

1. Copy `.env.example` to `.env` and fill keys.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start server:
   ```bash
   npm run start:server
   ```
4. In another terminal, start Angular UI:
   ```bash
   npm run start:client
   ```

> Note: In locked environments where npm registry access is blocked, dependency installation may fail.

## API

### `POST /api/prospects/run`

Request:

```json
{
  "criteria": {
    "keywords": "machine learning",
    "titles": ["Recruiter"],
    "locations": ["United States"]
  },
  "limit": 300
}
```

Response includes total fetched, eligible deduped count, Affinity push summary, and download URLs.
