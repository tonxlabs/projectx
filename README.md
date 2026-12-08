# Byfolk

[Onboarding service list](docs/Onboarding.md)

The Next.js app lives in `apps/web`. Use Bun to install dependencies and Node.js 20.9 or newer to run Next.js.

```sh
bun install
bun run dev
```

Open [http://localhost:3000](http://localhost:3000).

- `bun run typecheck` checks the project's types.
- `bun run build` creates a production build.
- `bun run start` serves the production build.

## Front end

`apps/web` uses Tailwind CSS v4, shadcn/ui, Storybook and Playwright.

- **Design tokens** live in [apps/web/app/globals.css](apps/web/app/globals.css) as CSS variables in two layers: brand primitives (`--brand-orange`, `--brand-ink`) and semantic tokens (`--primary`, `--background`, `--border`...) that change for dark mode. Components only use the semantic tokens through utilities like `bg-primary`. Name Figma variables the same way so they map one to one.
- **Dark mode** uses next-themes. It follows the system setting by default and sets a `dark` class on `<html>`. Style dark variants with `dark:`.
- **Components** from shadcn/ui live in `apps/web/components/ui`. Add more with `bunx shadcn@latest add <name>` from `apps/web`.

| Command (from the repo root) | What it does |
| --- | --- |
| `bun run lint` | ESLint (Next.js, TypeScript, Storybook rules) |
| `bun run format` / `bun run format:check` | Prettier, with Tailwind class sorting |
| `bun run storybook` | Storybook at [http://localhost:6006](http://localhost:6006) |
| `bun run test:e2e` | Playwright tests, including screenshot checks. Run `bunx playwright install chromium` in `apps/web` once first. |

Screenshot baselines are stored per platform in `apps/web/e2e/*-snapshots`. After an intended visual change, update them with `bun run --filter @byfolk/web test:e2e:update`.

TypeScript 7 has no programmatic API yet, so the root `package.json` aliases `typescript` to TypeScript 6 for ESLint and keeps TypeScript 7 as `@typescript/native`. Remove the alias once typescript-eslint supports TypeScript 7.

## Backend

The Go backend lives in `backend` and needs Go 1.26 or newer. Run it from the repo root, or with `go run .` inside `backend`.

```sh
bun run dev:backend
```

Check it at [http://localhost:8080/health](http://localhost:8080/health). Set `PORT` to use a different port.

## Git hooks

[.pre-commit-config.yaml](.pre-commit-config.yaml) checks staged files on each commit. It runs Prettier, ESLint and the typecheck for `apps/web`, gofmt and `go vet` for `backend`, Gitleaks for secrets, and basic file checks. After `bun install`, set it up once per clone with [uv](https://docs.astral.sh/uv/). This also covers every worktree of the clone, because worktrees share `.git/hooks`.

```sh
uv tool install pre-commit
pre-commit install --allow-missing-config
```

`--allow-missing-config` lets you still commit on branches that don't have the config yet.

Run `pre-commit run --all-files` to check every file. Gitleaks is the exception: it scans only staged changes, even with `--all-files`. To scan the repository's whole history for secrets, run `go run github.com/zricethezav/gitleaks/v8@v8.30.0 git`.

The typecheck and `go vet` check the whole project, so they run on every commit. Hooks that fix files (Prettier, ESLint, gofmt, whitespace) stop the commit: review the changes, stage them, and commit again.
