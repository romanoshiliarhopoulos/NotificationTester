# Screen Time — Push Notification Research Tool

A lightweight PWA for studying how doomscrollers respond to push notifications. Send any message to a subject's phone in real time, no App Store required.

---

## Goal

Deliver custom push notifications to a test subject while they are actively using their phone, and observe how they react. Designed for 2-person use: one researcher (sender) and one subject (receiver).

---

## Setup

### 1. Install & configure

```bash
make setup
```

Edit `.env.local` with the generated VAPID keys and set your own `ADMIN_PASSWORD`.

### 2. Deploy

```bash
make deploy
```

---

## Subject enrollment (one-time)

The subject does this once on their iPhone:

1. Open the app URL in **Safari**
2. Tap **Share → Add to Home Screen**
3. Open the app from the home screen
4. Tap **Enable Notifications** and allow
5. Tap **Copy Link** and send that link to you (the researcher)

You open their link once — it registers their device in your admin panel.

---

## Sending notifications

1. Go to `/admin` in your browser
2. Enter the admin password
3. Type any message and hit **Send**

The subject receives it instantly as a push notification, even with their screen off.

---

## Local development

```bash
make dev       # runs at localhost:3000
make build     # production build check
make preview   # staging deploy (doesn't affect production)
```

---

## All commands

```
make setup      First-time setup (install deps + generate VAPID keys)
make dev        Local dev server
make build      Production build
make deploy     Deploy to Vercel production
make preview    Staging deploy
make logs       Tail live production logs
make env        List Vercel environment variables
make env-pull   Sync Vercel env vars to .env.local
make vapid      Generate new VAPID keys
make open       Open live app
make admin      Open admin panel
```

---

## Stack

- Next.js 15 (App Router)
- Web Push API + VAPID
- Tailwind CSS
- Vercel (free tier)
