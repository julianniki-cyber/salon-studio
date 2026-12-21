# Salon Studio

A salon management app that runs entirely in the browser: clients, visits and bills, memberships, loyalty points, appointments, sales reports, WhatsApp messages and social media ideas. It has a welcome page, trial links and a PIN login for each salon.

## 1. Edit the settings

Open `index.html` and find the block that starts with `SETTINGS: edit these before publishing` near the top of the `<script>` section:

| Setting | What it does |
| --- | --- |
| `BRAND.name` | Product name shown on the welcome page, login and app |
| `BRAND.tagline` | One line under the headline on the welcome page |
| `BRAND.whatsapp` | Your WhatsApp number, e.g. `"9876543210"`. Adds "Ask for a free trial" buttons |
| `BRAND.email` | Shown in the footer (optional) |
| `TRIAL_DAYS` | Length of a trial a salon starts by itself |
| `ALLOW_SELF_TRIAL` | `false` = salons need your trial link. `true` = anyone can start a trial |
| `ADMIN_PIN` | PIN for your team page. **Change it** |
| `CODE_SECRET` | Signs trial links so salons can't make their own. **Change it** to a long random phrase |

To rename the app on phones' home screens, also change `name` and `short_name` in `manifest.json`.

## 2. Publish on GitHub Pages

1. Create a new repository on GitHub (it can be public or private with Pages enabled on your plan).
2. Upload all files from this folder: `index.html`, `manifest.json`, `icon-180.png`, `icon-192.png`, `icon-512.png`, `README.md`.
3. Go to **Settings → Pages**. Under "Build and deployment", choose **Deploy from a branch**, branch `main`, folder `/ (root)`, and save.
4. After a minute your site is live at `https://<your-username>.github.io/<repository-name>/`.

## 3. Give a salon a trial

1. Open `https://<your-site>/?admin` and enter your `ADMIN_PIN`.
2. Fill in **New trial link** (salon name, owner, phone, city, days) and tap **Create link**.
3. Tap **Send on WhatsApp**. The salon opens the link, checks their details and sets their own 4-digit PIN.

The same page makes:
- **Extension codes:** when a trial ends, the salon sees a "trial has ended" screen and pastes the code to unlock until the date you chose.
- **PIN reset codes:** the salon taps **Forgot** on the PIN screen and pastes the code (valid 3 days).

Codes are tied to the salon's phone number, so a code made for one salon doesn't work for another.

## Languages

The app works in English, Tamil (தமிழ்) and Hindi (हिन्दी). The language picker is at the top of the welcome page, the login screens and the app. Each device remembers its choice. Screens, buttons and the WhatsApp message templates switch language. Things you type in (service names, client names, plans) stay as written. All text lives in `i18n.js`, one row per phrase: `[English, Tamil, Hindi]`.

## Trial usage tracking (optional)

See which trial salons are actually using the app on the admin page (`?admin`): last active, days used, clients added, bills, bookings, members and sales. Salons send counts and totals only, never their clients' names or phone numbers, and the trial screen tells them so.

1. Create a new Google Sheet. Open **Extensions → Apps Script**, delete what's there, and paste in all of `usage-sheet.gs`.
2. On the `ADMIN_KEY` line, replace the text with a long private key of your own. Click **Save**.
3. Click **Deploy → New deployment**, choose type **Web app**, set *Execute as* **Me** and *Who has access* **Anyone**, then **Deploy**. Allow the permissions Google asks for, and copy the **Web app URL** (it ends in `/exec`).
4. In `index.html`, paste that URL into `USAGE_URL="..."` and publish.
5. Open `?admin`, enter the team PIN, then the admin key from step 2.

The sheet's **Salons** tab also shows every salon's numbers directly. A salon appears after it opens the app with an internet connection.

## Important limits

- **Data stays on the salon's device.** GitHub Pages has no server or database, so each salon's clients and bills are saved in the browser they use. They won't appear on another phone, and you can't see them. Clearing browser data deletes them. Salons should use **Setup → Copy backup** regularly; **Restore from backup** brings data back on another device.
- **The PIN is a lock, not strong security.** It stops other people using the same phone from opening the salon. Anyone who reads the page's code can see `ADMIN_PIN` and `CODE_SECRET`, and trial end dates are checked in the browser, so a technical person could get around them. This is fine for trials. For paying customers with shared data across devices, move to a real backend with logins (for example Firebase or Supabase).
- **Bills and messages are sent by hand.** WhatsApp links open a chat with the message typed; the bill image is attached by the user.

## Custom builds for individual salons

A salon can get its own look and extra tabs. They switch on only for that salon's account, which is matched by the owner's phone number (the last 10 digits). Every other salon sees the standard app.

Custom builds are listed in `CUSTOM` near the end of `index.html`. Each salon's logo files go in `clients/<key>/` (`logo.jpg`, `mark-96.png`, `mark-180.png`, `mark-192.png`).

| Salon | Phone | Look | Extra tabs | Preview |
|---|---|---|---|---|
| IniGlow Unisex Salon | 8072067837 | Black and gold, IniGlow logo | Inventory, Staff | `?demo=iniglow` |

- **Inventory:** products, stock in/out, and supplier details. A product linked to a service goes down by itself when that service is billed, and goes back up if the visit is deleted. When anything is low or out of stock, a large alert shows on every page, a pop-up appears once a day, and the alert has buttons to order from the supplier or tell the owner on WhatsApp.
- **Staff per service:** when billing, each service gets a primary staff member (did the service) and a secondary (converted the client), plus an optional other contributor with their own %. The Staff button on the Visits page changes it later. Sales reports and the bill credit the primary with their services' share of what the client paid.
- **Staff:** daily attendance (present, half day, absent, leave, week off), monthly salary with leave cuts for unpaid leave, advances and payments, salary slips on WhatsApp, and incentives: primary % (default 3%) on services the person did, secondary % (default 2%) on services for clients they converted, plus any other-contributor %, paid once the services they did in the month reach their target, and a calculator. Sales are counted from bills where the staff member is picked as the stylist.
- **Staff portal:** the manager taps **Login** next to a staff member on the Staff page and sets a 4-digit PIN. Staff open `?staff` (or tap **Staff login** on the PIN screen), tap their name and enter the PIN. It works like an app with five icons at the bottom: **Home** (dashboard of target % complete, appointments today and their sales today, a daily motivational quote, target ring, their upcoming appointments, then incentive), **Entries** (every bill they are on, with a button to flag a mistake or report a missing entry), **Leave** (balance, apply, request status, and their attendance calendar), **Bookings** (their appointments for the next 30 days) and **Profile** (details, change PIN, log out, and their flags with the manager's replies). Staff see only their own data; the manager approves, rejects or fixes these under **Staff requests**. Approved leave is marked in attendance. Logins work on the salon's own device, because data is stored in that browser. Preview: `?demo=iniglow&staff` (Priya 1111, Anjali 2222).
- **IniGlow loyalty and incentive rules:** membership is free for every client, with no paid plans and no discounts. Clients earn points on every bill and redeem them for rewards. The Memberships tab, Sell membership buttons, membership messages and the dashboard's + New client button are hidden (new clients are added from the phone search in Log visit or Book, or on the Clients page). Every staff member has the same ₹1,00,000 monthly target, with a fixed 3% primary + 2% secondary incentive.
