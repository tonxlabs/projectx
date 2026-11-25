# Project X

The Next.js app lives in `apps/web`. Use Bun to install dependencies and Node.js 20.9 or newer to run Next.js.

```sh
bun install
bun run dev
```

Open [http://localhost:3000](http://localhost:3000).

- `bun run typecheck` checks the project's types.
- `bun run build` creates a production build.
- `bun run start` serves the production build.

## Backend

The Go backend lives in `backend` and needs Go 1.26 or newer. Run it from the repo root, or with `go run .` inside `backend`.

```sh
bun run dev:backend
```

Check it at [http://localhost:8080/health](http://localhost:8080/health). Set `PORT` to use a different port.
