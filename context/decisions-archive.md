# Pluthos Core — Decisions Archive

Superseded decision entries moved out of `context/decisions-log.md` to keep the log readable. Kept for the record; the log's newer entries win.

---

## 2026-11-22 · N10 (part 2) — Hosting

**Status:** **Superseded** 2026-11-22 by "N10 revision — Managed hosting". Kept for the record. Originally decided: option **A** with Coolify, and the owner's Synology DS224+ for staging and backups.

| Environment | Where | What runs there |
|---|---|---|
| **Production** | A Hetzner Cloud VPS in the EU (Germany or Finland), managed with **Coolify** | One Docker Compose stack: `caddy` (TLS, reverse proxy), `api` (Hono), `worker` (pg-boss), `postgres`, and the web app as static files |
| **Staging and personal instance** | Synology **DS224+** at home, through Container Manager | The same `compose.yml`, reached through Cloudflare Tunnel, so no router ports are opened |
| **Backups** | Off-site on the DS224+ | A nightly encrypted `pg_dump` sent from the VPS to the NAS |
| **Development and previews** *(proposed)* | Neon free plan | A database branch per pull request; dev databases sleep, so it stays free |
| **Landing page** *(proposed)* | Cloudflare Pages, or the same VPS | Holds no user data |

**Why**

- **Long-running processes.** pg-boss workers and scheduled syncs need an always-on server, so serverless hosts like Vercel or Netlify can't run the API.
- **Cost.** A flat monthly price. Neon in production would cost about $22–41 a month (Neon pricing checked 2026-11-22), because pg-boss keeps the database awake around the clock.
- **EU data.** Production data stays in an EU datacenter (GDPR).
- **Self-hosting is the same setup.** The production `compose.yml` is the self-hosting guide: copy `.env.example`, then `docker compose up`. The DS224+ staging instance proves it runs on a home NAS too.
- **Not production on the NAS.** Home power, ISP and reboots would take the app offline; a public finance API shouldn't sit on the home network; the DS224+ needs a RAM upgrade for this load.

**Open details** *(for the DevOps document)*

- **Cloudflare mode for the API.** Proxy mode decrypts traffic at Cloudflare's edge. Proposed: DNS-only for `api.`, proxy for the web app and landing page.
- **VPS size and price.** Check current Hetzner plans before ordering.
- **DS224+ RAM.** Upgrade it if staging runs the full stack.
- **Monitoring and alerts.** Uptime check, disk space, and backup success.

---

