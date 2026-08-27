# Booking system

Guests pick nights, agree to the terms, and get a booking reference. They pay by
bank transfer and upload the slip. Staff check the slip by hand and confirm —
nothing is automatic, and no booking is ever firm until an admin says so.

## The calendar

| Colour | Meaning | Firestore |
| --- | --- | --- |
| 🟢 Green | Available | no `availability/{date}` doc |
| 🟡 Yellow | Someone is mid-booking — held, unpaid or awaiting review | `status: "pending"` with a live `holdExpiresAt` |
| 🔴 Red | Booked and confirmed | `status: "booked"` |
| ⬜️ Grey | Closed by the estate | `status: "closed"` |

A hold lasts `HOLD_HOURS` (72h, in `lib/booking-config.ts`). Once it lapses the
night goes back to green on its own — no cleanup job needed, because
`dayStatus()` treats an expired hold as free and the next booking transaction
takes it over.

Check-out day is never occupied, so back-to-back stays work.

## Booking lifecycle

```
guest submits          admin confirms
      │                      │
      ▼                      ▼
pending_payment ──▶ under_review ──▶ confirmed   🔴 nights locked
      │  guest uploads slip   │
      └──────────┬────────────┘
                 ▼  admin rejects / cancels
          rejected · cancelled                    🟢 nights released
```

## Data model

```
admins/{uid}          empty doc — its existence is what makes someone staff
settings/booking      rate card + bank details, edited from /admin
availability/{date}   one doc per blocked night, id is YYYY-MM-DD
bookings/{id}         the booking; the random id is the guest's private key
```

Receipts live in Cloud Storage at `receipts/{bookingId}/{timestamp}-{name}`.
Anyone may write one, only staff may read one back — a receipt has bank details
on it and must never be publicly fetchable.

## Pages

| Route | Who | What |
| --- | --- | --- |
| `/reserve` | Guest | Calendar, details, terms, review, submit |
| `/booking?id={id}` | Guest | Live status, itemised bill, bank details, receipt upload |
| `/booking` | Guest | Bookings made from this device |
| `/terms` | Everyone | Full terms |
| `/admin` | Staff | Review queue, confirm/reject, edit bookings, rates, bank details, block out dates |

## Admin access

There is no default password and nothing in the code sets one — accounts are
created in the Firebase console, and you choose the password there.

To add a staff member:

1. **Authentication → Users → Add user.** Enter their email and a password.
   That is the password they will use at `/admin`; there is no other one.
2. Copy the **User UID** from the row that appears.
3. **Firestore → Data →** collection `admins` → **Add document**, with the
   **Document ID set to that UID**. Leave the fields empty and save.

Both steps are needed. Signing in without an `admins/<uid>` document gets you a
"not an estate account" screen — that is the check working, in the rules as
well as the UI.

To remove someone, delete their `admins/<uid>` document (instant), and disable
their account under Authentication → Users.

Forgotten password: Authentication → Users → the row's ⋮ menu → **Reset
password**, or set a new one directly.

## Hosting

The site is a static export (`output: 'export'` in `next.config.mjs`) published
to GitHub Pages on murkestate.com. See [DEPLOY.md](DEPLOY.md).

That is why a guest's booking lives at `/booking?id=<id>` rather than
`/booking/<id>`: a static export needs every URL at build time, and booking ids
are created by guests afterwards. It also means there is no server-side code
anywhere — every Firestore and Storage call happens in the visitor's browser,
which is exactly why the rules matter as much as they do.

## Firebase setup

One-time, in the [console](https://console.firebase.google.com/project/murkestate):

1. **Firestore** → create database (production mode), region `asia-south1`.
2. **Storage** → get started, same region.
3. **Authentication** → enable **Email/Password**, then add a user for each
   staff member.
4. **Firestore → Data** → create collection `admins`, and for each staff user
   add a document whose **ID is that user's UID** (copy it from the
   Authentication tab). The document can be empty.
5. Deploy the rules:

   ```bash
   npm i -g firebase-tools
   firebase login
   firebase deploy --only firestore:rules,storage:rules
   ```

   Do this before going live. Firestore's default rules either lock everyone
   out or let everyone in — neither works here.

6. **Authentication → Settings → Authorized domains** → add your production
   domain so admin sign-in works there.
7. Sign in at `/admin` and press **Save settings** once, to write the rate card
   and bank details into `settings/booking`.

If a write is refused with "Missing or insufficient permissions", step 5 has
not taken effect — that message is the rules talking, not a broken database.

## Tests

```bash
npm test                      # both suites
npm run test:logic            # dates, pricing, calendar colouring
TZ=America/New_York npm run test:logic   # same, under a DST timezone
npm run test:rules            # firestore.rules + storage.rules, in the emulator
```

`test:rules` boots the Firestore and Storage emulators (needs Java, already on
this machine) and drives the rules as a guest, a signed-in non-admin and an
admin. Run it after any edit to either rules file — it is the only way to know
a change did not quietly open something up.

## What to edit

**From `/admin`, no redeploy** — the rate card and the bank account. They live
in `settings/booking` and every open page picks up a change immediately.
Current rates: **LKR 25,000/night** for up to 2 guests, LKR 5,000 per extra
guest per night, LKR 7,500 per 4x4 transfer vehicle. The last two are guesses —
set them to your real numbers.

**In code, needs a redeploy:**

- `lib/booking-config.ts` — currency, min/max nights, capacity, hold length,
  lead time, booking window, contact details, receipt limits. The `RATES` and
  `BANK_DETAILS` here are only the seed values used before `settings/booking`
  exists; once you have saved from `/admin`, editing them changes nothing.
- `lib/terms.ts` — the three booking acknowledgements and the full terms. Money
  in the terms text comes from the live rate card automatically.

The numeric limits in `firestore.rules` (`guests <= 6`, `nights.size() <= 14`,
hold `< 14d`) mirror the config. If you raise them in one place, raise them in
the other or writes start getting rejected.

**Before launch, set the real bank account** in `/admin` → Rates & bank
details. It currently reads `0000 0000 0000`, and it is shown to every guest
directly under their itemised bill.

## Media

Web copies live beside the originals; the app only ever references the web copy.

| Used by the site | From | Size |
| --- | --- | --- |
| `public/photos/mountain-view-dawn.jpg` | `IMG_1262.jpg` | 1.1M → 84K |
| `public/photos/bonfire.jpg` | `IMG_9026.HEIC` | 2.1M → 124K |
| `public/videos/mountain-road.mp4` (+ poster) | `IMG_9857.MOV` | 9.1M → 1.6M |

HEIC does not render in any browser, so it has to be converted, not just resized.

To add more, from the project root:

```bash
# photo: long edge 1800, EXIF/GPS stripped
sips -Z 1800 SOURCE.jpg --out /tmp/big.jpg
ffmpeg -y -i /tmp/big.jpg -map_metadata -1 -q:v 4 public/photos/NAME.jpg

# HEIC first needs converting
sips -s format jpeg SOURCE.HEIC --out /tmp/big.jpg

# video: 540px wide, denoised (helps hugely on rain/spray footage), 25fps
ffmpeg -y -i SOURCE.MOV -vf "scale=540:-2,hqdn3d=4:4:8:8,fps=25" \
  -c:v libx264 -crf 32 -preset veryslow -profile:v main -pix_fmt yuv420p \
  -c:a aac -b:a 72k -ac 1 -movflags +faststart -map_metadata -1 \
  public/videos/NAME.mp4
ffmpeg -y -ss 0.5 -i public/videos/NAME.mp4 -vframes 1 -vf scale=540:-2 -q:v 6 \
  public/videos/NAME-poster.jpg
```

Always give a `<video>` a `poster` and `preload="none"`, so it costs a visitor
nothing until they press play.

**`public/` is 125 MB, and about 108 MB of that is unused originals** — the
`.MOV` files that already have a smaller `.mp4` beside them, plus the three
sources above. They are served publicly and shipped on every deploy. I have not
touched them in case `public/videos/` is your only copy; move them somewhere
safe and delete them from `public/` and the folder drops to roughly 17 MB.

## Rooms and capacity

Three rooms, sleeping 8–10 in total:

| Room | Bed | Bathroom | Sleeps |
| --- | --- | --- | --- |
| Mountain View | King | Attached | 2 |
| Garden | Queen | Attached | 2 |
| Dormitory | — | Shared | up to 6 |

`STAY.maxGuests` is 10 in `lib/booking-config.ts`, and `firestore.rules` caps
`d.guests` at 10 to match. Change one and you must change the other.

## Notes on the design

- **Double bookings** are prevented by a Firestore transaction: creating a
  booking reads every night it wants and claims them in the same commit, so the
  second of two racing guests gets a `BookingConflictError` and is sent back to
  the calendar.
- **Guests are never signed in.** The booking id is a 20-character random
  string and acts as the guest's key: `get` on a single booking is open, `list`
  is admin-only, so ids cannot be discovered by enumeration. If you would
  rather not have booking details reachable by id at all, the change is to move
  reads behind a Next.js route handler using the Firebase Admin SDK.
- **A guest can only ever push a booking to `under_review`.** `confirmed` is
  writable by admins alone, enforced in the rules, not just the UI.
- **Editing a booking** moves its nights in one transaction: claim the new
  ones, verify nobody else holds them, release the old ones. A confirmed
  booking keeps its nights locked red; anything else re-holds them.

## Security

Reviewed against the emulator; `npm run test:rules` is the executable version
of everything below.

What the rules enforce:

| Risk | Control |
| --- | --- |
| Guest under-pays by editing the quote in devtools | `firestore.rules` recomputes the total from `settings/booking` and rejects a mismatch |
| Guest books 10 nights but only holds 1 | The rules derive the night count from the dates themselves (`timestamp.date` arithmetic) and require `nights` to match |
| Guest confirms their own booking | Only `under_review` is reachable by a guest; `confirmed` needs an admin |
| Guest reads someone else's receipt | Storage reads are admin-only; a filed slip also cannot be overwritten |
| Guest edits their booking after the fact | Only the receipt fields are writable, and only while unpaid |
| Someone enumerates all bookings | `list` is admin-only; `get` needs the 20-character random id |
| Someone makes themselves an admin | `admins/*` is unwritable from the app entirely |
| Bucket used as free file hosting | Uploads must sit under an id that is a real booking, ≤10 MB, image or PDF |

Defence in depth in the app itself, for the cases rules cannot catch alone:

- `confirmBooking` recomputes the nights from the dates rather than trusting
  the stored array, so a short `nights` list cannot leave part of a confirmed
  stay bookable.
- The admin card recomputes the expected total from the live rate card and
  shows an amber warning when the stored figure disagrees — so a bad price is
  visible before anyone approves a payment, not after.

Two things left open, deliberately:

- **A booking is readable by its id.** The id is 20 random characters and is
  the guest's own key to their page. If you would rather it were not reachable
  at all, move reads behind a Next.js route handler using the Admin SDK.
- **Anyone can create bookings, so anyone can spam holds.** Rules cannot rate
  limit. The fix is **Firebase App Check** with reCAPTCHA Enterprise — turn it
  on in the console, enforce it for Firestore and Storage, and add
  `initializeAppCheck` in `lib/firebase.ts`. Worth doing before you advertise
  the site. Until then, the 72-hour hold expiry limits the damage.
