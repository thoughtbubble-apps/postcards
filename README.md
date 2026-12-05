# PostcardPop

Create and share digital postcards with [PostcardPop](https://postcardpop.briansunter.com/).

## Tech Stack

- **React 19** + TypeScript
- **Vite** — build tool and dev server
- **Bun** — package manager and runtime
- **Vitest** — unit testing
- **Cypress** — E2E testing
- **Leaflet** — interactive maps via react-leaflet

## Development

```bash
bun install
bun run dev
```

Open [http://localhost:5173](http://localhost:5173)

## Build

```bash
bun run build
```

Output goes to `build/` directory.

## Test

```bash
bun run test        # run once
bun run test:watch  # watch mode
```

## Production deployment

Run `bun run deploy:cloudflare` with Node.js 22.18 or later and Bun installed. This builds root-relative assets and publishes them to Cloudflare Workers using `cloudflare.config.ts`.

## CI

GitHub Actions also runs:

- The existing GitHub Pages deployment
- Running unit tests on pull requests
- Cypress E2E tests
- Lighthouse performance audits
