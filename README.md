# CopasLah landing page

Single-page marketing site for [CopasLah](https://github.com/chrystalio/copaslah), a local macOS clipboard manager. Built with Astro and Tailwind CSS v4 as a static bundle. Motion is CSS-only; a small script powers the light/dark theme toggle.

## Commands

| Command | Action |
| :--- | :--- |
| `npm install` | Install dependencies |
| `npm run dev` | Start the local dev server |
| `npm run build` | Build the static site to `dist/` |
| `npm run preview` | Preview the production build locally |

## Configuration

The canonical URL and Open Graph URLs come from `SITE_URL`, falling back to `https://copaslah.example` in `astro.config.mjs`. Set `SITE_URL` to the final public hostname before deploying.

All download CTAs point to `https://github.com/chrystalio/copaslah/releases/latest`.

## Deployment

The site ships as a multi-stage Docker image: `node:22-alpine` builds `dist/`, then `caddy:2-alpine` serves it on port 80 with `zstd`/`gzip` compression.

```sh
cp .env.example .env
# set SITE_URL to the public hostname
docker compose up -d --build
```

The container listens on `127.0.0.1:8080` on the host. `SITE_URL` is a build argument, so rebuild after changing it.

Caching headers:

- `/_astro/*`: `Cache-Control: public, max-age=31536000, immutable`
- `/` and `/index.html`: `Cache-Control: public, max-age=300, must-revalidate`

Cloudflare Tunnel example, when `cloudflared` runs on the host:

```yaml
ingress:
  - hostname: copaslah.example
    service: http://localhost:8080
  - service: http_status:404
```

If `cloudflared` runs in a shared Docker network instead, remove the published port and route to `http://copaslah-web:80` on that network. Add a Cloudflare Cache Rule for the hostname so static assets are served from the edge rather than home upload bandwidth.

### Jenkins

`Jenkinsfile` builds and pushes `${DOCKER_HUB_USER}/copaslah-web:latest`, then SSHes to the target node and restarts the container published on port `3082` (mapped to container port `80`).

Required Jenkins global environment: `DOCKER_HUB_USER`, `DEPLOY_TARGET_IP`, and optionally `SITE_URL`. Required credentials: `docker-hub-creds` and `jenkins-deploy-ssh`.

Point the Cloudflare Tunnel hostname at `http://localhost:3082`. The Jenkinsfile publishes the port on all interfaces like the other services; change `-p ${HOST_PORT}:80` to `-p 127.0.0.1:${HOST_PORT}:80` if you prefer loopback only (and `cloudflared` runs on the host).

## Project structure

```text
src/
├─ assets/
│  ├─ brand/             App icon, menu bar glyph, light/dark logo lockups
│  └─ screenshots/       Light/dark popover captures, including search state
├─ components/           Nav, Hero, Features, HowItWorks, Privacy, Install, FAQ, Footer,
│                        ButtonLink, Logo, ThemeShot, ThemeToggle
├─ consts.ts             External URLs and nav anchors
├─ layouts/BaseLayout.astro
├─ lib/screenshots.ts    Optimized AVIF/WebP/PNG variants
├─ pages/index.astro
├─ scripts/theme.ts      Theme toggle and persistence
├─ scripts/menu.ts       Mobile menu close behavior
└─ styles/global.css     Light/dark design tokens and base styles
public/                  Favicons, Apple touch icon, Open Graph image
```

Screenshots were rendered from the app's real SwiftUI `ContentView` with neutral sample history, including popover focus, selection, overflow, and scrollbar states. They are not mocked in HTML.
