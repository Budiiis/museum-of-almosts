# The Museum of Almosts

> *A personal AI curator living on a Fly.io Sprite that preserves everything you almost did—and revives one exhibit each day into a small, finished version you can hold today.*

---

## Concept

Everyone carries a quiet archive of unfinished moments: an apology left in Notes, a novel that never got past a napkin outline, a sourdough recipe lost to "Close All Tabs," running shoes parked by the radiator, or a half-built balcony project waiting for a quieter weekend.

**The Museum of Almosts** turns that guilt into gentle art. Instead of another nagging to-do list, your personal agent curates each unfinished moment behind warm museum glass with a brass plaque—**title, date almost-done, short emotional story, category, and status**.

Every day, the agent walks the halls, selects **one** almost, and transforms it into a small finished artifact tailored to its category:

| Category | What You Almost Did | What the Curator Finishes |
|---|---|---|
| **Unsent Drafts** | Apologies, thank-yous, check-ins paused before Send | A ready-to-send **3-sentence message** |
| **Abandoned Ideas** | Novels, zines, creative sparks on margins | A finished **opening paragraph** |
| **Failed Resolutions** | Running at dawn, reading nightly, practicing guitar | A gentle **10-minute plan for today** |
| **Closed Tabs** | Recipes, crafts, rabbit holes lost to restarts | A **distilled 3-point field note** + 5-minute move |
| **Unfinished Projects** | Tape digitizers, repairs, weekend builds | A shippable **v0.1 micro-release blueprint** |

Once revived, the exhibit moves into **The Completed Wing** with its finished artifact framed and ready to copy or use.

---

## Running on a Fly.io Sprite

This app is purpose-built for a persistent **Fly.io Sprite** environment:

- **Zero dependencies**: Built purely on Node.js built-in modules (`http`, `fs`, `path`, `crypto`, `url`). No `node_modules`, instant cold start, tiny footprint.
- **Sprite HTTP contract**: Binds to `0.0.0.0` and listens on `process.env.PORT || 8080`, exposing a `/health` endpoint for readiness checks.
- **Local durable persistence**: Museum state is atomically persisted (temp file + `fs.renameSync`) to `data/museum.json` (configurable via `DATA_FILE`) and auto-seeded with 12 fictional exhibits on first boot.
- **Modular revival engine**: Category-specific revival logic lives in [`src/reviver.js`](src/reviver.js), cleanly separated from HTTP routing ([`server.js`](server.js)) and persistence ([`src/store.js`](src/store.js)).

### Run Locally or Inside a Sprite

```bash
npm start
# or with a custom port
PORT=8080 npm start
```

Open `http://localhost:8080` in your browser.

---

## Sprites Connector Wiring (Zero Keys Inside the Sprite)

Live on a Fly.io Sprite: https://museum-of-almosts-carj6.sprites.app
(mirror on a plain Fly app: https://museum-of-almosts.fly.dev).

[`src/connector.js`](src/connector.js) talks to the Sprites connector
gateway at `http://sprite.internal/v1/gateway`. `GET /api/connector/status`
reports which connectors this Sprite may use. When a revival finishes,
`POST /api/revive` archives the finished artifact through the first
connected connector — GitHub (opens a `[Completed Wing]` issue in this
repo) today, Box manifest-ready. The gateway attaches the credential;
no provider token ever enters the Sprite. Outside a Sprite the archive
step degrades gracefully to `unavailable-outside-sprite`.

## Box Connector Plan (Zero Keys Inside the Sprite)

Every revived artifact belongs in durable personal cloud storage so the user can open their finished letters, opening chapters, and 10-minute plans from any device. Rather than injecting Box OAuth tokens or client secrets into the Sprite container, artifacts are routed through the **Fly.io Sprites Connector Gateway**:

```text
+-----------------------------------+         +--------------------------------------+         +----------------------+
|  Fly.io Sprite (Unprivileged VM)  |         |   Sprites Connector Gateway (Host)   |         |      Box API v2      |
|                                   |         |                                      |         |                      |
|  1. Curator revives MOA-001       |  HTTP   |  2. Verifies Sprite identity &       |  HTTPS  |  3. Uploads file to  |
|  2. Saves artifact to museum.json | ------> |     scoped Box folder policy         | ------> |     /MuseumOfAlmosts |
|  3. POST /connectors/box/upload   | (no key |  4. Injects Box OAuth Bearer token   | (Bearer |     /CompletedWing/  |
|     { path, markdown, metadata }  |  header)|     from encrypted secret vault      |  token) |     MOA-001-*.md     |
+-----------------------------------+         +--------------------------------------+         +----------------------+
        ▲
        │ Zero Box credentials, refresh tokens, or API keys ever enter the Sprite filesystem or env.
```

### How It Works

1. **No secrets in the Sprite**: The Sprite has no `BOX_CLIENT_SECRET`, `BOX_ACCESS_TOKEN`, or refresh token in `process.env` or on disk. Even if an agent prompt or process inside the Sprite were compromised, no Box credentials exist to exfiltrate.
2. **Scoped connector capability**: The Sprite calls a local connector gateway endpoint (e.g. `POST $SPRITE_CONNECTOR_URL/box/files/upload`) with a plain artifact manifest (`catalogNumber`, `destinationPath`, Markdown body).
3. **Gateway-enforced boundaries**: The Sprites Connector Gateway authenticates the Sprite's workload identity, enforces a strict prefix allowlist (`/MuseumOfAlmosts/CompletedWing/*.md`), attaches the user's Box OAuth token at the boundary, and forwards the upload to Box.
4. **Reproducible manifest**: Today, [`src/reviver.js`](src/reviver.js) already emits the exact `boxManifest` payload (`connector: "sprites-box-gateway"`, `authBoundary: "gateway-managed-zero-keys-in-sprite"`, `destinationPath`) ready to wire directly to the live gateway URL.

---

## 30-Second Demo Script

- **0:00 – 0:06 (Hook & Gallery):** *"We all have a graveyard of things we almost did—unsent apologies, closed tabs, half-written novels. This is The Museum of Almosts, a personal AI curator running zero-dependency on a Fly.io Sprite."* (Scroll slowly across the warm dark spotlight cards and brass plaques.)
- **0:06 – 0:12 (Inspect an Exhibit):** Click **MOA-001** (*Apology to Marcus After the Missed Graduation*) to show its museum plaque—date almost-done, medium, and emotional story. Close the plaque.
- **0:12 – 0:22 (The Daily Revival):** Click **`✦ Revive Today's Almost`**. Let the 2-second golden spotlight ritual sweep and unveil the finished artifact (e.g. a ready-to-send 3-sentence message or 10-minute plan). Point out the Box Connector Gateway badge (*"archived via Sprites Connector Gateway—zero keys ever enter the Sprite"*).
- **0:22 – 0:27 (Completed Wing & Live Stats):** Click **`Admire in Completed Wing`**—show the revived exhibit framed in the Completed Wing with its finished artifact and the live completion rate ticking upward.
- **0:27 – 0:30 (Personal Touch):** Click **`Donate an Almost`** to show anyone can archive their own unfinished moment right into the JSON store.

---

## API Overview

| Method & Path | Description |
|---|---|
| `GET /health` | Sprite health probe (`{ ok: true, service, port }`) |
| `GET /api/museum` | Returns all exhibits, category metadata, stats, and today's pick |
| `GET /api/exhibits/:id` | Returns a single exhibit plaque |
| `POST /api/exhibits` | Catalogs a new almost (`title`, `category`, `dateAlmostDone`, `story`, optional `medium`) |
| `POST /api/revive` | Revives today's selected almost (or a specific `{ id }`) and returns the finished artifact + Box manifest |

## Project Structure

```text
museum-of-almosts/
├── package.json        # Zero dependencies; "start": "node server.js"
├── server.js           # Built-in Node.js HTTP server (PORT || 8080)
├── src/
│   ├── seed.js         # 12 fictional touching dummy exhibits & 5 categories
│   ├── reviver.js      # Category-templated revival generators & daily curator pick
│   └── store.js        # Atomic JSON file persistence (data/museum.json)
├── public/
│   ├── index.html      # Single-page museum gallery UI
│   ├── styles.css      # Warm dark gallery, gold accents, spotlight & ceremony animations
│   └── app.js          # Interactive gallery, modals, revival ritual, stats & clipboard
└── README.md
```
