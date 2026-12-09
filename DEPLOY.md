# Deploying Common Unity Home

## 1. GitHub Container Registry (GHCR)

Pushing to `main` runs `.github/workflows/docker.yml`, publishing `ghcr.io/collin-thaw/common-unity-home:latest` for `linux/amd64`.

After the first workflow run completes:
1. Open your GitHub profile → **Packages** → `common-unity-home`.
2. Open **Package settings** and set package visibility to **Public** so FluxCloud can pull it with **"This image is private"** left OFF.

## 2. FluxCloud (Deploy with Docker)

In FluxCloud's **Deploy with Docker** screen, enter:
- **App Name:** `commonunityhome`
- **Image:** `ghcr.io/collin-thaw/common-unity-home:latest`
- **This image is private:** OFF
- **Port:** `80`
- **Domain:** `wearecommonunity.com`

FluxCloud terminates HTTPS automatically and routes traffic to Caddy on port `80`.

## 3. Domain DNS via deSEC

1. Add `wearecommonunity.com` in **deSEC** (`desec.io`).
2. Add `@` (`ALIAS`) and `www` (`CNAME`) records pointing to `commonunityhome.app.runonflux.io.` (or the target displayed in FluxCloud).
3. In **Porkbun** under **Authoritative Nameservers**, switch from Cloudflare to `ns1.desec.io` and `ns2.desec.org`.

## 4. Pubky PKARR Record

Authorized Steward key: `mxd5aef8nca6917cpdtbtzqmp7xrwswr9meqzshf6pcau6iquzto`

1. Publish a PKARR record for `mxd5aef8nca6917cpdtbtzqmp7xrwswr9meqzshf6pcau6iquzto` linking to `wearecommonunity.com`.
2. Add a `_pubky` `TXT` record in deSEC for `wearecommonunity.com` set to `mxd5aef8nca6917cpdtbtzqmp7xrwswr9meqzshf6pcau6iquzto`.

## 5. Local Docker Test

```bash
docker compose up --build
```
