# NOIR — Mobile Accessories Store (with Admin + WhatsApp ordering)

## What's new
- **Admin panel** at `yoursite.com/#admin` — add / edit / hide / delete products (with image upload), and edit WhatsApp number, contact email, announcement bar and homepage intro text.
- **Buy on WhatsApp** — the Buy button (product card, product page, and bag) opens WhatsApp to **0344 6020130** with the product name, category, quantity, price and total already written.
- Demo-checkout screens/notes removed. No watermark or popup code is in this source.

## Run it (real, shared admin changes)
1. Install Node.js 18+.
2. `npm install`
3. `npm run build`
4. `ADMIN_PASSWORD="your-strong-password" npm start`  (Windows PowerShell: `$env:ADMIN_PASSWORD="your-strong-password"; npm start`)
5. Open http://localhost:3000 — admin is at http://localhost:3000/#admin

Admin login: **zulfiqardte@gmail.com** + the password you set in `ADMIN_PASSWORD`
(default if you forget to set it: `noir@2026` — change it before going live).
Optional: `ADMIN_EMAIL` changes the login email.

Products/settings are saved on the server in `data/store.json` — back this file up.
Deploy `server.js` on any Node host (Render, Railway, a VPS…) with build command `npm install && npm run build` and start command `npm start`.

## Static hosting (Netlify/Vercel/etc.)
Without `server.js` the site still works, but admin runs in *local mode*: changes are saved only in the browser that made them, and the local password is in `src/store.ts` (`LOCAL_PASS`). Use the Node server for a real store.

## Dev
`npm run dev` runs the storefront in local mode (no server).
