# Deploying to GitHub Pages on murkestate.com

The site builds to plain HTML in `out/`, GitHub Actions publishes it, and
GitHub Pages serves it. Everything dynamic — the calendar, bookings, receipts,
the admin screens — runs in the browser against Firebase, so no server is
needed.

## What changed to make this possible

GitHub Pages serves files, not a Node server, so `next.config.mjs` now sets
`output: 'export'`. One route had to move for that:

**`/booking/<id>` is now `/booking?id=<id>`.** A static export needs every URL
known at build time, and booking ids are created by guests long afterwards.
The id rides in the query string instead, which a static host passes through
untouched. Guests are sent there automatically after booking, and old links are
the only thing affected — there shouldn't be any yet.

## Before your first commit

`public/` is 47 MB, and about 34 MB of it is unused — originals that already
have a smaller web copy beside them. Once committed, they are in the git
history permanently and every clone pays for them. Delete them first:

```bash
cd /Users/shakir/Desktop/murk
# keep copies somewhere outside the repo first if these are your only originals
rm public/videos/IMG_0087.mov public/videos/IMG_0698.mov \
   public/videos/IMG_9857.MOV public/videos/IMG_9026.HEIC \
   public/videos/IMG_1262.jpg \
   public/videos/IMG_0050.mp4 public/videos/IMG_0085.mp4
```

Nothing in the site references any of them — the first five are the sources I
converted, the last two are mp4s the carousel no longer uses. That takes the
deploy from 54 MB to about 20 MB.

## 1. Push to GitHub

```bash
cd /Users/shakir/Desktop/murk
git init -b main
git add .
git commit -m "Murk Estate site with Firebase booking engine"
git remote add origin https://github.com/<YOUR-USERNAME>/murk-estate.git
git push -u origin main
```

Create the empty repo on github.com first, without a README.

> **Free accounts:** GitHub Pages only works from a **public** repo. Publishing
> from a private repo needs GitHub Pro. The code being public is fine — the
> Firebase web config in it is a set of identifiers, not secrets, and access is
> controlled by `firestore.rules` and `storage.rules`.

## 2. Turn Pages on

**Repo → Settings → Pages → Build and deployment → Source: GitHub Actions.**

That is all — do not pick "Deploy from a branch". The workflow at
`.github/workflows/deploy.yml` takes it from there and runs on every push to
`main`. Watch the first run under the **Actions** tab; it takes 2–3 minutes.

When it finishes the site is live at `https://<YOUR-USERNAME>.github.io/murk-estate/`.
Check it works there before touching DNS.

## 3. Point murkestate.com at it

### Namecheap

**Domain List → Manage (murkestate.com) → Advanced DNS.**

First check **Nameservers** on the Domain tab reads **Namecheap BasicDNS**. If
it says Web Hosting DNS or Custom DNS, the records below are ignored.

Then **delete the two records Namecheap adds by default** — a `CNAME` for
`www` pointing at `parkingpage.namecheap.com`, and a `URL Redirect` on `@`.
Leaving them there is the usual reason this doesn't work.

Add these:

| Type | Host | Value | TTL |
| --- | --- | --- | --- |
| A Record | `@` | `185.199.108.153` | Automatic |
| A Record | `@` | `185.199.109.153` | Automatic |
| A Record | `@` | `185.199.110.153` | Automatic |
| A Record | `@` | `185.199.111.153` | Automatic |
| CNAME Record | `www` | `<YOUR-USERNAME>.github.io.` | Automatic |

All four A records are needed — they are GitHub's four Pages servers. The
trailing dot on the CNAME value matters.

Optionally add IPv6, as four AAAA records on `@`:
`2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`,
`2606:50c0:8003::153`.

### GitHub

**Repo → Settings → Pages → Custom domain →** enter `murkestate.com` → **Save**.

GitHub runs a DNS check. Namecheap usually propagates in 30 minutes, but give
it up to a few hours before worrying. Once the check passes, tick **Enforce
HTTPS** — the certificate is issued automatically and free.

`public/CNAME` already contains `murkestate.com`, so the setting survives every
redeploy. Without that file each deploy would wipe the custom domain.

Check propagation from your terminal:

```bash
dig +short murkestate.com          # expect the four 185.199.x.153 addresses
dig +short www.murkestate.com      # expect <YOUR-USERNAME>.github.io
```

## 4. Two things that will break if you skip them

**Deploy the Firestore rules.** This is still outstanding — the database is
currently on the default production rules, which deny everything, so bookings
fail with "Missing or insufficient permissions":

```bash
npm i -g firebase-tools
firebase login
firebase deploy --only firestore:rules,storage:rules
```

**Authorize the domain in Firebase.** Firebase Console → **Authentication →
Settings → Authorized domains → Add domain**, and add both `murkestate.com` and
`www.murkestate.com`. Without this, admin sign-in fails on the live site while
working perfectly on localhost.

## Afterwards

Every `git push` to `main` redeploys. The workflow runs the logic tests first,
so a broken booking engine fails the build rather than reaching guests.

To redeploy without a commit: **Actions → Deploy to GitHub Pages → Run
workflow**.

To check a production build locally before pushing:

```bash
npm run build
cd out && python3 -m http.server 8099   # then open http://localhost:8099
```

## If something goes wrong

| Symptom | Cause |
| --- | --- |
| Site loads but unstyled, console 404s on `/_next/...` | `.nojekyll` missing from `out/` — the workflow creates it |
| Custom domain keeps unsetting itself | `public/CNAME` deleted |
| "Missing or insufficient permissions" | Rules not deployed — step 4 |
| Admin login works locally, fails live | Domain not in Firebase authorized domains — step 4 |
| DNS check won't pass | Namecheap parking records still present, or not on BasicDNS |
| Booking link 404s | An old `/booking/<id>` link; the format is now `/booking?id=<id>` |
