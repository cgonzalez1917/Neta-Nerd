# Tutor setup

Tutor is the signed-in study chat at `#/tutor`. Signed-out visitors are not shown the tab, and `#/tutor` returns them to `#/`. The page sends a question to that person's Grok bot webhook. The bot answers by calling back. The browser polls until the answer is stored.

Nothing in this repository is a standards PDF. Do not commit a copyrighted ANSI, NETA, or NFPA file, scan, or verbatim passage. The chunk index stays in a private R2 bucket.

## Cloudflare Pages bindings

In the Pages project → Settings → Functions, add these bindings. The names have to match. The namespace and bucket can use any display name you create.

| Binding name | Type | Suggested resource |
| --- | --- | --- |
| `TUTOR_JOBS` | KV namespace | `NETA_TUTOR_JOBS` |
| `NETA_LIBRARY` | R2 bucket | `neta-nerd-library` |

`TUTOR_JOBS` holds one record per question for 86400 seconds (24 hours). `NETA_LIBRARY` is optional. When it is missing or empty, Tutor still asks the bot and sends `excerpts: []`.

Progress sync uses the same `TUTOR_JOBS` namespace. Bind `PROGRESS_KV` only if you want that data in its own namespace. When `PROGRESS_KV` is missing, progress is stored in `TUTOR_JOBS` under `progress:<user>`. Those keys do not expire.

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

## Instant answer (optional)

When it is turned on, every Tutor question gets a short streamed answer within a second or two, from `POST /api/tutor/instant`. The bot webhook still fires in parallel, unchanged. Its answer shows up under the instant one as a **Deeper answer** block when the callback lands. Until then a small "deeper answer from field ref coming…" line polls `/api/tutor/status` (first poll right away, then every 1 s). If the bot errors or the page gives up after 90 s, that line goes away quietly and the instant answer stays.

The endpoint checks the same session as `/ask` and uses the same R2 excerpts and progress. It picks the first provider that is set up:

1. **Workers AI (recommended).** In the Pages project, go to Settings → Bindings → Add → Workers AI, and set the variable name to `AI`. Add it to Production (and to Preview if you want it there), then redeploy. The model is `@cf/meta/llama-3.3-70b-instruct-fp8-fast` (a fast non-reasoning model, about $0.29 / $2.25 per million input / output tokens), set by `INSTANT_MODEL` in `functions/api/tutor/_instant.js`. Do not switch to a reasoning model such as Gemma 4: it spends 7 to 12 seconds thinking and can return no answer text. The endpoint reads only the answer text and drops any reasoning field or `<think>` block. Usage bills to the Cloudflare account that owns the Pages project.
2. **OpenAI-compatible API.** Add the encrypted secret `LLM_API_KEY` and the variables `LLM_BASE_URL` (for example `https://api.example.com/v1`) and `LLM_MODEL`. This path is used only when there is no `AI` binding.
3. **Neither.** The endpoint replies `200 { "connected": false, "error": "instant_not_configured" }`. The page skips the instant call for the rest of that visit and shows only the bot answer, as before.

Do not add a `wrangler.toml` or `wrangler.jsonc` just for this binding. A Wrangler file in the repo becomes the source of truth for the whole Pages project, so the KV, R2 and secret settings would have to move into it. Use the dashboard.

Cost guard: each account gets 20 instant answers per 10 minutes (`INSTANT_RATE_LIMIT`, `INSTANT_RATE_WINDOW_S`). The count lives in `TUTOR_JOBS` under `instant-rate:<user>:<window>` with a TTL of 11 minutes. Over the limit, the endpoint returns `429` and the page quietly waits for the bot answer instead. Each answer is capped at 700 output tokens.

The system prompt lives in `functions/api/tutor/_instant-prompt.js` so content changes can be reviewed on their own. The endpoint does not log questions, answers or keys. The bot contract in [`tutor-bot-setup.md`](tutor-bot-setup.md) does not change.

## What the bot receives

`POST /api/tutor/ask` checks the `neta_session` cookie, writes a pending job, and POSTs once to that person's webhook. The request times out after 8 seconds. Headers:

- `Content-Type: application/json`
- `Authorization: Bearer <that person's webhook key>`
- `X-Automation-Key: <the same key>`

Body fields are ordered `type`, `jobId`, `user`, `callbackUrl`, `question`, `progress`, `history`, `excerpts`:

```json
{
  "type": "neta_tutor_question",
  "jobId": "uuid",
  "user": "angelo",
  "callbackUrl": "https://<pages-host>/api/tutor/callback",
  "question": "the question",
  "progress": {
    "recentMisses": [{
      "questionId": "ir-001",
      "question": "short stem",
      "userAnswer": "their choice",
      "correctAnswer": "the right choice",
      "topic": "Insulation Resistance",
      "table": "ANSI/NETA ATS-2025 7.15.1",
      "timestamp": 1710000000000,
      "mode": "practice"
    }],
    "recentQuizzes": [{ "date": "2026-01-02T03:04:05.000Z", "score": 7, "total": 10, "mode": "practice" }],
    "weakTopics": [{ "topic": "Insulation Resistance", "correct": 1, "total": 4, "accuracy": 0.25 }]
  },
  "history": [{ "role": "user", "content": "earlier turn" }],
  "excerpts": [{ "book": "NETA Study Guide", "edition": "public", "section": "Insulation", "page": 4, "excerpt": "short quote from the private index" }]
}
```

`excerpts` is empty when the library is not loaded.

`progress` is that person's study record, compacted for the bot. On the webhook, `recentMisses` is the newest misses, `recentQuizzes` is the last 5 quiz summaries, and `weakTopics` is the lowest-accuracy topics (`accuracy` is `correct / total`, from 0 to 1). All three arrays are empty when nothing is saved yet. The route reads `progress:<user>` from KV and merges a sanitized `progress` object when the signed-in page sends one. The size cap below is what the bot actually receives.

## Webhook body size

The POST body is always valid JSON and at most 16,384 UTF-8 bytes (`WEBHOOK_MAX_BYTES` in `functions/api/tutor/_lib.js`). The length is `new TextEncoder().encode(JSON.stringify(body)).length`. The JSON text is never sliced, so a short delivery cannot cut `callbackUrl` in half.

`buildWebhookPayload` applies these caps first. The ask route still accepts the last 10 browser turns; only the webhook body is tightened.

- `history` keeps the last 6 turns (`HISTORY_MAX_TURNS`). Each message is at most 1,200 characters (`HISTORY_MSG_MAX`). A longer message ends with an ellipsis.
- `excerpts` keeps the best-ranked rows, at most 6 (`WEBHOOK_EXCERPTS_MAX`) and at most 6,000 excerpt characters in total (`WEBHOOK_EXCERPT_CHARS_MAX`). Each excerpt stays at most 600 characters. Book, edition, section, and page are not shortened.
- `progress` sends at most 4 `recentMisses`, 5 `recentQuizzes`, and 6 `weakTopics`. Miss stems are at most 180 characters and each answer is at most 80. The other text fields are clipped the same way, with an ellipsis when they are cut.

If the capped body is still over 16,384 bytes, the lowest-ranked excerpts are dropped, then the oldest history turns, then the question is shortened, until it fits. The bot should still reject a body that is not valid JSON.

## Progress sync

`GET /api/progress` and `POST /api/progress` require the `neta_session` cookie. A missing or bad cookie is `401` with `{ "error": "unauthorized" }`. Signed-out pages do not call either route.

The record key is `progress:<session.user>`. The user id comes from the session only, so one person cannot read or overwrite the other's record. The value lives in `env.PROGRESS_KV` when that binding exists, otherwise in `env.TUTOR_JOBS`. It is not given an expiration. If neither binding has `get` and `put`, the route returns `503` with `{ "error": "progress_not_configured" }`.

`GET` returns `{ "updatedAt", "quizzes", "missed", "topicStats" }`. A person with no record yet gets `updatedAt: null`, empty arrays, and `"topicStats": {}`.

`POST` validates the JSON body, merges it into that person's record, and returns the saved object:

- `quizzes` keeps the newest 50 summaries: `{ "id", "date", "score", "total", "mode", "topics"? }`.
- `missed` keeps the newest 200 questions, one row per `questionId`: `{ "questionId", "question", "topic", "table", "userAnswer", "correctAnswer", "timestamp", "mode" }`. A newer timestamp replaces the older row. String fields are clipped.
- `topicStats` is `{ "<topic>": { "correct", "total" } }`. A merge keeps the higher counts.

The browser keeps the same record in `localStorage` at `neta_progress_v1:<user>`, including the original missed-question `items` map. On sign-in, and on boot while already signed in, it loads `/api/progress` and merges that with the local record so neither copy is dropped. A finished quiz, a missed question, and a clear, resolve, or delete on `#/progress` posts the merged record. Signed out, the log stays on that device and `/api/progress` is not called.

The signed-in Tutor page has **Review my misses**. The signed-in quiz results screen has **Review with Tutor**. That button opens `#/tutor` and asks about the quiz that just finished. Both are absent when signed out.

When the bot has an answer, it POSTs to `callbackUrl` (the JSON field, not a URL from this repo):

- Header: `Authorization: Bearer <TUTOR_CALLBACK_SECRET>`
- Body: `{ "jobId": "<same id>", "answer": "markdown", "citations": [{ "book": "", "edition": "", "section": "", "page": "" }] }`
- Or, on failure: `{ "jobId": "<same id>", "error": "short reason" }`

`answer` stays required. The fields in Callback schema v2 are optional and sit beside it. `/api/tutor/callback` does not accept the session cookie. A missing or wrong bearer token is `401`. The browser then polls `GET /api/tutor/status?jobId=<id>` with the session cookie. One person cannot read the other's job (`403`). A finished job returns `answer` and `citations`, plus `summary`, `breakdown`, `studyNext`, and `quickDrill` when the callback sent them.

## Callback schema v2

The callback still requires `answer` (markdown). The page renders `answer` the way it always has when `breakdown` is missing. When `breakdown` is present, the page shows `summary` on top, then one collapsed row per miss, then `studyNext` and `quickDrill`. Every markdown field is rendered with the same safe renderer as `answer` (`js/tutor-md.js`). Unknown keys are dropped. Strings are trimmed and cut to the cap. The route reads at most 220,000 characters, then applies the caps below.

| Field | Cap |
| --- | --- |
| `answer` | 20,000 characters (required) |
| `summary` | 2,500 characters |
| `studyNext` | 2,500 characters |
| `quickDrill` | 2,500 characters |
| `breakdown` | 10 objects. Later objects are dropped. |
| `breakdown[].qid` | 40 characters |
| `breakdown[].title` | 180 characters |
| `breakdown[].where`, `why`, `wrongFrom`, `memoryHook`, `eli5` | 2,000 characters each |

An item with no title and no text fields is dropped. A missing title falls back to `qid`, then to `Missed question`.

```json
{
  "jobId": "11111111-1111-4111-8111-111111111111",
  "answer": "Markdown fallback if breakdown is absent.",
  "citations": [{ "book": "NFPA 70E", "edition": "2024", "section": "Table 130.4(E)(a)", "page": "" }],
  "summary": "Two patterns across the misses.",
  "breakdown": [{
    "qid": "ir-001",
    "title": "PI cutoff — you said 100 MΩ, answer 5000 MΩ",
    "where": "The table and section to open.",
    "why": "Why the right answer is right.",
    "wrongFrom": "Where the picked answer likely came from.",
    "memoryHook": "A short phrase to remember.",
    "eli5": "The same idea in plain words."
  }],
  "studyNext": "What to read next.",
  "quickDrill": "One question to try, with the answer."
}
```

`wrongFrom` is the tab labeled "Where your answer came from".

## Miss drafts

During a signed-in quiz the page quietly POSTs missed questions to `POST /api/tutor/ask` so a breakdown can be ready before Review with Tutor. Signed-out quizzes do not call it. The body is:

```json
{
  "type": "neta_tutor_miss_draft",
  "session": "quiz session id",
  "misses": [{ "qid": "ir-001", "stem": "the stem", "picked": "their choice", "correct": "the right choice", "topic": "Insulation Resistance" }],
  "progress": {}
}
```

The webhook uses that same `type`. `buildWebhookPayload` still orders `type`, `jobId`, `user`, `callbackUrl`, `question`, `progress`, `history`, and `excerpts`, and keeps the 16,384-byte cap. `misses` is added after `excerpts` and is dropped first if the body must shrink. The question text also names each miss, so a later cap that only keeps the known keys still describes the miss.

Drafts are stored in `TUTOR_JOBS`. The index key is `draft:<user>:<session>`. A second pending or done draft for the same user, session, and `qid` is skipped. Each quiz accepts at most 10 drafts. A user can have one in-flight draft batch; another batch is `429` with `{ "error": "draft_inflight" }` until the callback finishes. The callback uses schema v2, usually with one or more `breakdown` items.

`GET /api/tutor/drafts?session=<id>` (session cookie) returns `{ "session", "drafts": [{ "qid", "jobId", "status", ...review fields when done }] }`. The results screen and Review with Tutor show a finished breakdown immediately and a "drafting…" line while it is pending. They ask only about misses that are not already pending or done.

## Library

Nothing in this repository is a standards PDF or a text extract. Build the index on the machine that already has the files, then upload it to the private R2 bucket `neta-nerd-library`. The Pages binding name is still `NETA_LIBRARY`. The script uses Node only. It writes JSON under `library-out/` (gitignored) and does not print chunk text.

A library of about 22,000 pages does not fit in one `index/chunks.json`. The sharded layout is:

| Object | What it holds |
| --- | --- |
| `index/catalog.json` | Small catalog, kept under about 1 MB. `v`, `builtAt`, one book row per shard (`id`, `title`, `edition`, `publisher`, `topics`, `shard`, `chunkCount`), and a short term list per shard. |
| `index/shards/<slug>.json` | Chunks for one book. A book that would pass 2.5 MB is split into `<slug>-01`, `<slug>-02`, and so on. |

Each chunk stays `{ "id", "book", "edition", "section", "page", "text" }`. On each question the function loads the catalog (cached per isolate), picks the shards whose titles, topics, or terms match, and reads only those shards. It stops at 8 MB of shard JSON per request (`LIBRARY_BYTE_CAP` in `functions/api/tutor/_lib.js`). Each excerpt sent to the bot is at most 600 characters. If `index/catalog.json` is missing, it reads legacy `index/chunks.json`, and if that is missing too, `index/manifest.json` plus each book file. If the bucket is unbound or empty, `excerpts` is `[]`. Upload shards first and the catalog last so a request never sees a new catalog pointing at shards that are not there yet.

### Build and upload the sharded library

The manifest on the operator's machine is `/workspace/fieldtech/references/manifest.json`. The script reads `guides` and `cristian_guides`. It ignores `not_downloaded` and `cristian_duplicates_skipped`. Each entry's text is `text_path` (`pdftotext -layout` output, pages split on form feed). Entries with no extractable text are skipped. The same `id` or `sha256` is indexed once.

Run this from the repo. It builds `library-out/` and uploads every shard, then the catalog last:

```bash
node scripts/build-library-index.mjs \
  --manifest /workspace/fieldtech/references/manifest.json \
  --dir ./library-out \
  --bucket neta-nerd-library \
  --upload
```

`--manifest` defaults to that path and `--bucket` defaults to `neta-nerd-library`, so this is the same command:

```bash
node scripts/build-library-index.mjs --dir ./library-out --upload
```

Without `--upload` the script only writes files and prints one command per object. Upload those yourself, catalog last:

```bash
npx wrangler r2 object put neta-nerd-library/index/shards/<slug>.json \
  --file library-out/index/shards/<slug>.json \
  --remote
npx wrangler r2 object put neta-nerd-library/index/catalog.json \
  --file library-out/index/catalog.json \
  --remote
```

The summary line is `books`, `skipped`, `chunks`, `shards`, `largest` (bytes of the biggest shard), and `catalog` (bytes). Do not commit `library-out/` or `reference-out/`.

`wrangler` here is only the upload tool. The Pages project still has an empty build command.

### Small one-file index

A single public text can still build the legacy `index/chunks.json`. The function uses that object only when `index/catalog.json` is absent. A PDF in this mode needs `pdftotext` from poppler. `@@page 12` on its own line sets the page. A Markdown heading, a numbered heading, or a short all-caps line sets the section.

```bash
node scripts/build-library-index.mjs \
  --book "NETA Study Guide" --edition "public" --section "General" \
  --input ./private/neta-study-guide.txt \
  --dir ./library-out --bucket neta-nerd-library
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
node scripts/build-library-index.mjs --manifest ./private/library.json --dir ./library-out --bucket neta-nerd-library
```

A PDF uses the same flags:

```bash
node scripts/build-library-index.mjs \
  --book "Megger test guide" --edition "public" \
  --input ./private/megger-guide.pdf \
  --dir ./library-out
```

Already-chunked JSON is accepted too: `{ "book", "edition", "chunks": [{ "section", "page", "text" }] }`.

The legacy script writes:

- `library-out/index/chunks.json` — `{ "v": 1, "chunks": [ ... ] }`
- `library-out/index/manifest.json` plus `library-out/books/<slug>.json`

Leave those out of the bucket once `index/catalog.json` is uploaded. The catalog wins when both exist. Do not leave a multi-megabyte `index/chunks.json` in the bucket for the large library. The script prints the exact `wrangler` commands.

Tutor searches the chunks it loaded and sends the top excerpts, with citations, to the webhook. The chat shows the citations the bot returns as chips: `book · edition · section · p. page`.

Public guides already on disk (NETA Study Guide, Formulae Sheet, Exam Content Outlines, USBR FIST manuals, Megger test guides) and the paid books you own belong in that private bucket only. Paid copies include ANSI/NETA ATS-2025, ANSI/NETA MTS-2023, NFPA 70E-2024 and the 2027 deltas, and NEC 2023 and the 2026 deltas. Do not commit them.
