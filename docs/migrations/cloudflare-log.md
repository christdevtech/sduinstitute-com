# SDU Institute Cloudflare migration log

- Cloudflare worktree branch: `codex/cloudflare-d1`, in the separate orphan worktree `sduinstitute-cloudflare-d1`.
- Production hostnames: `sduinstitute.com` and `www.sduinstitute.com`.
- VPS: `178.105.158.232` and `2a01:4f8:c015:9558::1`. The running image is `sduinstitute-com:20260909-security`.
- Cloudflare: Free DNS zone in the account that owns the `payload-cms` R2 bucket. The project R2 endpoint matches that account, and its bucket contains objects under `payload-cms/sdu-media/`. [Zone overview](https://dash.cloudflare.com/da1236b83cfcd90ab58933829ab4def5/sduinstitute.com)
- Production data sources: MongoDB Atlas database `sdu`, Cloudflare R2 bucket `payload-cms` with SDU objects under `payload-cms/sdu-media/`, and Spacemail SMTP at `mail.spacemail.com:587` using STARTTLS. See [VPS deployment notes](../VPS_DEPLOYMENT.md).

| Phase | Status | Evidence or remaining work |
| --- | --- | --- |
| Authoritative DNS delegation | verified | Namecheap saved the assigned nameservers. The .com registry and public resolvers returned the new delegation. |
| Cloudflare zone activation | verified | The Cloudflare API reported `active` with activation at 12:16:02 UTC+01:00. |
| Running VPS release and source baseline | verified | Verified the running image and captured its release source at `c8205ff97c91e4afdfb721943e0c1722aa4364b9`. The original image build commit is unverified. |
| Live dependency and content inventory | in progress | Confirmed the production database, media, and SMTP settings. Inventory live collections and workflows before the port. |
| Quickstart scaffold and smoke test | verified | The root commit of `codex/cloudflare-d1` contains the template checkpoint verified under local workerd with D1 and R2. |
| Application port and D1 schema | verified | The port builds and passes the local workerd smoke test with D1, R2, and Images. |
| Data and media import rehearsal | pending | |
| Pre-cutover parity and integrations | pending | Preserve program and department relationships, calendars, and legacy media prefixes. Rehearse form mail with a mail sink or sandbox. |
| Worker cutover, rollback rehearsal, and monitoring | pending | Production traffic and writes still go to the VPS. |

## DNS change on 2026-12-25

| Time (UTC+01:00) | Change | Verification |
| --- | --- | --- |
| 12:10–12:13 | Created the zone and staged 10 records. Compared the Spaceship DNS dashboard, live records, and Cloudflare scan. Added the Spacemail DKIM record that the scan missed and preserved the provider TXT token visible on both Spaceship servers. | Direct queries to `lee.ns.cloudflare.com` and `sofia.ns.cloudflare.com` matched all 10 source records, including TTLs and normalized DNS values. Namecheap showed DNSSEC off, and there was no DS record at the .com parent. |
| 12:13–12:14 | Saved the Cloudflare nameservers in Namecheap under Custom DNS. | Namecheap displayed the new pair after saving. The .com registry and both `1.1.1.1` and `8.8.8.8` returned the new pair. The apex returned HTTP 200 over IPv4 and IPv6, `/admin` returned HTTP 200, and `www` returned a 301 preserving the path and query. Both public resolvers returned Spacemail MX, DKIM, and autodiscover records. Live mail delivery remains untested. |
| 12:16 | Confirmed zone activation after requesting a recheck. | The Cloudflare API reported `active` at 12:16:02 UTC+01:00. |

- Previous delegation: `launch1.spaceship.net` and `launch2.spaceship.net`.
- Current delegation: `lee.ns.cloudflare.com` and `sofia.ns.cloudflare.com`.
- DNS rollback: If rollback is needed, confirm the two former nameservers still serve the recorded values before restoring the original pair in Namecheap. Recheck the .com delegation, HTTPS, and mail DNS.
- DNS verification: On Windows, use `Resolve-DnsName -Name <host> -Type <type> -Server <nameserver> -DnsOnly -NoRecursion` for direct comparisons. Use the [Verisign .com registry record](https://rdap.verisign.com/com/v1/domain/sduinstitute.com) to check delegation.

| Owner | Type | Value | TTL |
| --- | --- | --- | --- |
| `@` | A | `178.105.158.232` | 300 |
| `@` | AAAA | `2a01:4f8:c015:9558::1` | 300 |
| `www` | CNAME | `sduinstitute.com` | 300 |
| `@` | MX | `0 mx1.spacemail.com` | 300 |
| `@` | MX | `0 mx2.spacemail.com` | 300 |
| `@` | TXT | `v=spf1 include:spf.spacemail.com ~all` | 300 |
| `@` | TXT | `5564c004-4cf6-415a-bd45-d1dd0e5374a5` | 300 |
| `@` | TXT | `google-site-verification=1FRhsuCI_7sPXQ92Er2GqF6R3hPEQOxnOKYzK7f5lYY` | 1800 |
| `_autodiscover._tcp` | SRV | `0 0 443 autoconfig.spacemail.com` | 300 |
| `spacemail._domainkey` | TXT | `v=DKIM1;k=rsa;p=MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA52WSir5C8Kx9lXqjoji7c2ELpqx7d+sOlDBe8++ACNw9RcN4fJ4FFTMz/U/AUNRc+HIvuLEZYNGEIcf82ALkkxQhFVU0816fZ+GM4uCH+b2xMZl+D1G9z9WqfqEsThzCcU3Gk0/T/TjdTcvR77dca00oVoTy3io0AXjokPts+Q1bZ1xs7iGLjz3qr0OlzHfibTyTRtGrP/wGE9Za+WR76DTZp8rkErzZsPI9m8yvAdeXbQBI8seco5rzjlB3mYpQP+5jrME1gu8SDfP4DGtrzzVLoBvzJdAnT6wZmAVRKJRvLv3zLNdxOAv2CuG0Vfewgi4CGqmtultY9i1S9+9SGwIDAQAB` | 300 |

The A, AAAA, and CNAME records are DNS-only so both hostnames continue to reach the VPS directly. Cloudflare DNSSEC is disabled, matching the parent delegation during the change.

## VPS production baseline on 2026-12-25

- The healthy `sduinstitute-com-app-1` container uses image `sduinstitute-com:20260909-security`, image ID `sha256:829866d5fa799ef6b0a6eba964c6293164c3a3722688a85a96b88d7130a96666`, and Next.js build ID `qNS-rH3pHLLS5Dv9datqT`. The image was created at 13:34:59 UTC on 2026-09-09. Both the running Compose labels and `/opt/sduinstitute-com/current` point to `/opt/sduinstitute-com/releases/20260909-security`.
- The image reports Node.js 22.23.2, and its application manifest declares Next.js 16.3.4 and Payload 3.88.0. The manifest inside the container is byte-identical to the release directory manifest, with SHA-256 `a54c72a5bb23b0194a313861d171bc0217f3f570055086402936189114e62f72`.
- The image has no Git revision label, the release directory has no Git metadata, and the repository's GitHub Actions history exposed no runs. None of the 49 available Git commits matched the deployed source. The original build SHA remains unverified. The checked-out files matched 293 of the 294 captured files after line-ending normalization. The Dockerfile was the only remaining content difference.
- The local branch `codex/vps-20260909-security` records the captured source at commit `c8205ff97c91e4afdfb721943e0c1722aa4364b9`. All 294 Git blobs match the archive byte for byte. The commit uses the last published application commit `a97dcd1b1f9c334752940c39c27d7122ad2cfbdc` as its history parent. Use the captured snapshot as the source reference for the Cloudflare port.
- Restricted evidence is in the operator profile at `%LOCALAPPDATA%/SDU-Institute-Migration/20260909-security/`. The source archive SHA-256 is `a6e26f23168d62029f00690803f6c0e7297e16c85eb0a8ca761cbdda7ec31795`. A separate SHA-256 manifest identifies every captured file. The capture excluded environment files, cookies, caches, build artifacts, the generated sitemap, and local editor metadata.
- The live Caddy configuration redirects `www` to the apex with the original path and query and proxies the apex to `sduinstitute-app:3000`. The homepage, admin, academic programs, departments, events, robots.txt, and sitemap returned 200. Anonymous requests to `/api/users` and `/api/form-submissions` returned 403. A representative image under the shared R2 prefix returned 200 with `image/jpeg`.

| Time (UTC+01:00) | Change or decision | Verification | Next action |
| --- | --- | --- | --- |
| 12:17–12:21 | Identified the live VPS release and created a local source snapshot branch. Recorded the running image, source archive, and production dependencies. | Checked Docker and Caddy over read-only SSH, compared the image and release manifests, checked Git and CI provenance, compared archived files with the snapshot tree, and ran live HTTP checks. | Use the snapshot for the Cloudflare port. Inventory the deployed content and workflows and scaffold in a separate worktree. |

## Media cleanup after a dedicated-bucket move

If SDU media moves to a dedicated R2 bucket, remove the former SDU objects from the shared `payload-cms` bucket after the move has been verified. Use the verified SDU key inventory as the deletion list. Compare object counts, byte totals, and checksums, then verify live CMS references, public and legacy media URLs, and a recovery copy. Complete the rollback window or verify that the VPS rollback can serve the dedicated bucket before deleting the old copies. Record the deleted key count and bytes, and verify the new URLs and other sites' media after cleanup.

## Local Cloudflare Quickstart on 2026-12-25, 12:33–12:39 UTC+01:00

- Generated the official starter in a clean directory using `npx --yes create-payload-app@3.97.0 -n sduinstitute-cloudflare -t with-cloudflare-d1 --use-pnpm --no-deps --no-agent`. The template supplied Payload 3.97.0, Next.js 16.4.6, OpenNext 1.20.1, and Wrangler ~4.116.0.
- Kept Payload and its D1 and R2 adapters at 3.97.0. Adopted the versions verified in the WIT pilots for Windows packaging and preview manifest handling. The lockfile pins Next.js 16.5.3, OpenNext 1.21.2, Wrangler 4.177.0, and workerd 1.20261217.1. The checks use Node 26.13.1 and pnpm 11.8.0 with a hoisted install.
- TypeScript reported `TS2307` for the generated unused import `./db/migrations`, which does not exist in the starter. Removed it and kept the included `src/migrations` directory. Regenerated Wrangler and Payload types and the admin import map. The frozen install and TypeScript check passed.
- The scaffold uses the placeholder local D1 database and local R2 bucket `sduinstitute-local`. Wrangler has public Worker URLs disabled. Local D1 migration `20260918_151419_initial` applied as batch 1.
- OpenNext built the application and wrote `.open-next/worker.js`. Wrangler showed D1 and R2 in local mode. The scaffold test at `a040c4d:tests/smoke/cloudflare.ts` passed the starter homepage, first-user registration, password login, session and admin dashboard, media record, upload, and byte-for-byte public download. A direct local D1 query confirmed one disposable user and one media row. A direct R2 read matched the uploaded bytes.
- Wrangler dry run packaged 109 static assets and reported 3,667.10 KiB compressed. The tools emitted a Windows support notice and dependency bundling warnings. The packaged Worker passed local checks. Hosted start-up, limits, and authentication remain part of the future protected deployment verification.
- Stopped the local Worker and moved the disposable D1 and R2 state to the ignored `.wrangler/verified-starter-state` directory so the next local run starts with a fresh state directory.
- The scaffold's README at `a040c4d` records how to reproduce the starter checks.

## SDU application port on 2026-12-25, 12:50–13:04 UTC+01:00

- Ported the frontend, assets, CMS collections and globals, plugins, and application workflows from `c8205ff97c91e4afdfb721943e0c1722aa4364b9` onto the verified `a040c4d` scaffold. The port retains Next.js 16.5.3, Payload 3.97.0, OpenNext 1.21.2 and Wrangler 4.177.0.
- Replaced the disposable starter schema with the generated SDU initial migration `20261225_115214_sdu_initial`. D1 uses text IDs with explicit IDs allowed during creation, JSON layout blocks, and migration-managed schema changes. The migration applied as batch 1 on empty local D1. It created 68 tables and passed `PRAGMA foreign_key_check`. The widest table is `media` at 58 columns.
- R2 uses a binding with the collection prefix `payload-cms` and the document prefix `sdu-media`. This preserves the live key path for records with that document prefix. The Cloudflare Images binding supplies the resize pipeline for Payload. The future media rehearsal must resolve any absent or different legacy prefixes and content with embedded absolute URLs before shared-bucket cleanup.
- Database-backed pages render at request time so the build can use ephemeral bindings without live content. The VPS content repair hook is retained behind `SDU_RUN_CONTENT_REPAIRS=true` so startup leaves imported records available for comparison. SMTP settings remain available with TLS required. Local verification leaves SMTP unset, and sender identity and delivery remain pre-cutover checks.
- Fixed two Worker runtime differences found in the first pass. The sitemap index now lists the page and post sitemaps directly. CMS pictures render responsive R2 variants directly, and their cache tag preserves the existing media prefix query. A published page's actual image URL returned an image response from R2.
- A frozen install, generated binding and Payload types, regenerated admin import map, TypeScript checks, and OpenNext build passed. The [site smoke test](../../tests/smoke/site.ts) passed on a fresh local D1 database. It covered first-user registration and password login, published and private access, a preserved ObjectID-shaped ID, program and department relations, events and calendar assignments, page drafts and publishing, populated media blocks, R2 text and image uploads, image variants, sitemaps, and form submission storage. The separate route sweep also confirmed search found the synthetic program.
- The populated D1 check reported one user, one published page with two versions, two media rows, one form submission, and zero foreign-key violations. A direct R2 read verified the original upload bytes at the full `payload-cms/sdu-media/` key. The local Worker's disposable state is archived under `.wrangler/verified-sdu-port-state`.
- Wrangler dry run packaged 188 assets and reported 4,571.99 KiB compressed. OpenNext and Wrangler reported Windows support and dependency bundling warnings. Review the bundle against the hosting account's plan during protected deployment verification. The port uses 100,000 password hash iterations for new credentials. Existing-account sign-in, SMTP delivery, and live content and media parity remain future verification steps.
