# Tutor setup

Tutor is the signed-in study chat at `#/tutor`. Signed-out visitors are not shown the tab, and `#/tutor` returns them to `#/`. The page sends a question to that person's Grok bot webhook. The bot answers by calling back. The browser polls until the answer is stored.

Nothing in this repository is a standards PDF. Do not commit a copyrighted ANSI, NETA, or NFPA file, scan, or verbatim passage. The chunk index stays in a private R2 bucket.

## Cloudflare Pages bindings

In the Pages project → Settings → Functions, add these bindings. The names have to match. The namespace and bucket can use any display name you create.

| Binding name | Type | Suggested resource |
| --- | --- | --- |
| `TUTOR_JOBS` | KV namespace | `NETA_TUTOR_JOBS` |
| `NETA_LIBRARY` | R2 bucket | `neta-library` |

`TUTOR_JOBS` holds one record per question for 86400 seconds (24 hours). `NETA_LIBRARY` is optional. When it is missing or empty, Tutor still asks the bot and sends `excerpts: []`.

## Cloudflare Pages secrets

Settings → Environment variables → Encrypt. Do not commit the values. Do not put a webhook URL, key, or the callback secret in git.

| Name | What it is |
| --- | --- |
| `TUTOR_WEBHOOK_URL_ANGELO` | Angelo's Grok bot webhook URL (`https`) |
| `TUTOR_WEBHOOK_KEY_ANGELO` | Bearer key for Angelo's webhook |
| `TUTOR_WEBHOOK_URL_CRISTIAN` | Cristian's Grok bot webhook URL (`https`) |
| `TUTOR_WEBHOOK_KEY_CRISTIAN` | Bearer key for Cristian's webhook |
| `TUTOR_CALLBACK_SECRET` | Secret the bot sends back on the callback |

Generate the callback secret locally and paste it into Pages. Do not commit the output:

```bash
node -e 'console.log(require("crypto").randomBytes(32).toString("hex"))'
```

Sign-in still uses `PIN_HASH_ANGELO`, `PIN_HASH_CRISTIAN`, and `SESSION_SECRET`. If `TUTOR_JOBS`, `TUTOR_CALLBACK_SECRET`, or that person's webhook URL and key are missing, `POST /api/tutor/ask` returns `503` with `{ "error": "tutor_not_configured" }`. The page says Tutor is not connected for the account and does not spin.

## What the bot receives

`POST /api/tutor/ask` checks the `neta_session` cookie, writes a pending job, and POSTs once to that person's webhook. The request times out after 8 seconds. Headers:

- `Content-Type: application/json`
- `Authorization: Bearer <that person's webhook key>`
- `X-Automation-Key: <the same key>`

Body:

```json
{
  "type": "neta_tutor_question",
  "jobId": "uuid",
  "user": "angelo",
  "question": "the question",
  "history": [{ "role": "user", "content": "earlier turn" }],
  "excerpts": [{ "book": "NETA Study Guide", "edition": "public", "section": "Insulation", "page": 4, "excerpt": "short quote from the private index" }],
  "callbackUrl": "https://<pages-host>/api/tutor/callback"
}
```

`history` is the last 10 turns. `excerpts` is empty when the library is not loaded.

When the bot has an answer, it POSTs to `callbackUrl` (the JSON field, not a URL from this repo):

- Header: `Authorization: Bearer <TUTOR_CALLBACK_SECRET>`
- Body: `{ "jobId": "<same id>", "answer": "markdown", "citations": [{ "book": "", "edition": "", "section": "", "page": "" }] }`
- Or, on failure: `{ "jobId": "<same id>", "error": "short reason" }`

`/api/tutor/callback` does not accept the session cookie. A missing or wrong bearer token is `401`. The browser then polls `GET /api/tutor/status?jobId=<id>` with the session cookie. One person cannot read the other's job (`403`).

## Library, two steps

Build the index on your own machine with `scripts/build-library-index.mjs`. It uses Node only. A PDF also needs the `pdftotext` binary from poppler. The script writes JSON under `library-out/` (gitignored) and prints `wrangler r2 object put` commands. It does not upload, and it does not print the chunk text.

**First**, index free public guides you already have locally:

- NETA Study Guide
- Formulae Sheet
- Exam Content Outlines
- USBR FIST manuals
- Megger test guides

**Later**, add the paid books you own. Keep those files on disk and in the private R2 bucket only:

- ANSI/NETA ATS-2025
- ANSI/NETA MTS-2023
- NFPA 70E-2024, plus the 2027 deltas when you have them
- NEC 2023, plus the 2026 deltas when you have them

Example for one public text file. `@@page 12` on its own line sets the page. A Markdown heading sets the section.

```bash
node scripts/build-library-index.mjs \
  --book "NETA Study Guide" --edition "public" --section "General" \
  --input ./private/neta-study-guide.txt \
  --dir ./library-out --bucket neta-library
```

Several files can share a manifest. Paths are relative to the manifest file:

```json
{
  "books": [
    { "file": "neta-study-guide.txt", "book": "NETA Study Guide", "edition": "public", "section": "General" },
    { "file": "formulae.txt", "book": "Formulae Sheet", "edition": "public" }
  ]
}
```

```bash
node scripts/build-library-index.mjs --manifest ./private/library.json --dir ./library-out --bucket neta-library
```

A PDF uses the same flags. `pdftotext -layout` splits pages on form feeds:

```bash
node scripts/build-library-index.mjs \
  --book "Megger test guide" --edition "public" \
  --input ./private/megger-guide.pdf \
  --dir ./library-out
```

Already-chunked JSON is accepted too: `{ "book", "edition", "chunks": [{ "section", "page", "text" }] }`.

The script writes both layouts:

- `library-out/index/chunks.json` — one object, `{ "v": 1, "chunks": [ ... ] }`
- `library-out/index/manifest.json` plus `library-out/books/<slug>.json`

Each chunk is `{ "id", "book", "edition", "section", "page", "text" }`.

Upload **either** the combined index **or** the manifest plus each book. The worker reads `index/chunks.json` when that object has chunks. Otherwise it reads `index/manifest.json` and the book keys. Do not leave a stale `index/chunks.json` in the bucket if you meant to use the manifest. The script prints the exact `wrangler` commands, using the bucket name from `--bucket` (default `neta-library`). Example:

```bash
wrangler r2 object put 'neta-library/index/chunks.json' \
  --file 'library-out/index/chunks.json' \
  --content-type application/json \
  --remote
```

`wrangler` here is only the upload tool. The Pages project still has an empty build command. The binding name on Pages is `NETA_LIBRARY`, which can point at the bucket you just filled.

Tutor searches that index with a small keyword / term-frequency score and sends the top excerpts, with citations, to the webhook. The chat shows the citations the bot returns as chips: `book · edition · section · p. page`.
