# SDU Institute VPS deployment

The production application runs as a Docker Compose project on the same Hetzner
VPS as WIT Electrical at `178.105.158.232`. MongoDB remains external and media
remains on Cloudflare R2; neither service is bundled into the application
Compose project.

The shared Caddy container owns ports 80 and 443. The SDU application joins the
existing external Docker network named `web` with the unique alias
`sduinstitute-app`. The application does not publish port 3000 to the host.

## DNS records

Use these web records:

| Type | Host | Value |
| --- | --- | --- |
| A | `@` | `178.105.158.232` |
| AAAA | `@` | `2a01:4f8:c015:9558::1` |
| CNAME | `www` | `sduinstitute.com` |

Confirm the IPv6 address with `ip -6 addr show` on the VPS. Remove or replace
only conflicting web A, AAAA, or `www` records. Preserve MX, TXT, SPF, DKIM,
DMARC, verification, and SRV records so email continues working.

## Production environment

Copy `.env.example` to the local `.env`, which is ignored by Git. Supply the
production values for all of these keys:

- `DATABASE_URI`
- `PAYLOAD_SECRET`
- `NEXT_PUBLIC_SERVER_URL=https://sduinstitute.com`
- `CRON_SECRET`
- `PREVIEW_SECRET`
- `R2_ENDPOINT`
- `R2_BUCKET`
- `R2_SUBDOMAIN`
- `R2_PUBLIC_PATH_PREFIX=payload-cms`
- `R2_ACCESS_KEY_ID`
- `R2_SECRET_ACCESS_KEY`
- `R2_REGION=auto`
- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_SECURE`
- `SMTP_USER`
- `SMTP_PASS`
- `SMTP_FROM_ADDRESS`
- `SMTP_FROM_NAME`

Use `SMTP_PORT=587` and `SMTP_SECURE=false` for STARTTLS. Hetzner blocks
outbound port 465 by default on Cloud servers, while 587 is available for
authenticated mail submission. The From address must be permitted by the SMTP
account.

For SpaceMail, authenticate with the primary mailbox
`contact@sduinstitute.com` at `mail.spacemail.com:587` using STARTTLS. The
configured `noreply@sduinstitute.com` alias is used as the From address; aliases
cannot be used as SMTP login usernames.

`R2_PUBLIC_PATH_PREFIX` must match any namespace embedded in the existing R2
object keys. This installation uses `payload-cms`, so public media URLs resolve
to `.../payload-cms/sdu-media/<filename>`.

The deployment script uploads the environment file to
`/etc/sduinstitute/website.env` with mode `0600`. The database URI and Payload
secret reach the build through BuildKit secrets, not image build arguments.

## First deployment

Run these commands from PowerShell in the project root:

```powershell
.\scripts\deploy-vps.ps1
.\scripts\configure-vps-proxy.ps1
```

The first script creates a dated release below
`/opt/sduinstitute-com/releases`, builds it on the VPS, waits for a healthy
application, and updates `/opt/sduinstitute-com/current`. If a later release
fails its health check, the script restores the preceding release.

The second script adds only this site's Caddy fragment at
`/opt/reverse-proxy/sites/sduinstitute.com.caddy`. It validates the entire
shared configuration before reloading Caddy and restores the prior fragment if
validation fails.

## Verification

After deployment and DNS propagation, verify:

```bash
curl -I https://sduinstitute.com
curl -I https://www.sduinstitute.com
curl -I https://sduinstitute.com/admin
curl -I https://sduinstitute.com/api/pages
curl -I https://sduinstitute.com/robots.txt
curl -I https://sduinstitute.com/pages-sitemap.xml
curl -I https://sduinstitute.com/posts-sitemap.xml
```

The `www` request should permanently redirect to the apex domain. Also verify
admin login, a representative R2-hosted image, a form submission and email
delivery, preview mode, and both IPv4 and IPv6 access.

## Operations

```bash
cd /opt/sduinstitute-com/current
docker compose --env-file /etc/sduinstitute/website.env -f compose.production.yml ps
docker compose --env-file /etc/sduinstitute/website.env -f compose.production.yml logs -f app

cd /opt/reverse-proxy
docker compose exec -T caddy caddy validate --config /etc/caddy/Caddyfile
docker compose logs --tail=100 caddy
```
