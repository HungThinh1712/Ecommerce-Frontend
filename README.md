# Ecommerce Frontend

This is the browser side of the jewelry shop **Maison Lumen**. It talks to the backend gateway at [http://localhost:8000](http://localhost:8000). The APIs live in [Ecommerce](https://github.com/HungThinh1712/Ecommerce).

The UI is a set of small Next.js apps that share one design package. In day-to-day work you mostly open the **shell** app. That shell shows the home page, sale, bag, account, and studio under one site.

## Apps

| App | Port | What it covers |
| --- | --- | --- |
| **shell** | 3010 | Public site and client-side routes for the whole shop |
| **catalog** | 3001 | Sale list and product detail |
| **account** | 3002 | Login and register |
| **ordering** | 3003 | Bag and order pages |
| **studio** | 3004 | Admin publish screen and light reports |
| **@atelier/ui** | — | Shared API helper, session, cart, and layout pieces |

```mermaid
flowchart TB
  User["Shopper or Admin"]
  Shell["shell :3010"]
  UI["@atelier/ui\nsession, cart, SiteFrame"]
  GW["Backend gateway\n:8000"]

  User --> Shell
  Shell --> UI
  Shell -->|"/api/* rewrite"| GW

  subgraph Zones["Feature apps reused by the shell"]
    Cat["catalog"]
    Acc["account"]
    Ord["ordering"]
    Stu["studio"]
  end

  Shell --> Cat
  Shell --> Acc
  Shell --> Ord
  Shell --> Stu
```

The shell re-exports the other apps’ pages, so links like `/shop` and `/studio` stay inside one Next.js app. That keeps navigation smooth instead of full page reloads between zones.

## How a page talks to the API

```mermaid
sequenceDiagram
  actor Shopper
  participant Shell as Next.js shell
  participant UI as @atelier/ui api()
  participant GW as Gateway :8000
  participant CAT as Catalog / Identity / Ordering

  Shopper->>Shell: open /shop
  Shell->>UI: GET /api/v1/products
  UI->>GW: rewrite to localhost:8000
  GW->>CAT: forward request
  CAT-->>Shopper: product list JSON
```

Tokens and the bag sit in `localStorage` (`maison-lumen-session`, `maison-lumen-cart`). The shared `api()` helper attaches the access token when it finds a session.

## Main screens

- **Home** — sale hero, featured pieces, categories
- **Shop** — filters, sort, landscape product tiles, add to bag
- **Product detail** — variants, quantity, add to bag
- **Bag / orders** — cart lines, place order, confirm or cancel
- **Account** — sign in and register
- **Studio** — Admin only. Create a product and set it Active. Also shows simple sales and inventory reports.

Studio links hide from the nav when the signed-in user is not an Admin. Opening `/studio` without that role shows a short “Admin only” message.

## Run locally

You need Node.js 20+ and a running backend gateway.

```bash
npm install
npm run dev
```

Open [http://localhost:3010](http://localhost:3010).

If port 3000 is already busy on your machine, that is fine. The shell uses **3010** on purpose.

Useful local accounts from the backend seed:

- Admin: `admin@jewelry.local` / `ChangeMe!Admin1`

## Project shape

```text
apps/
  shell/       main site people open in the browser
  catalog/     sale and product pages
  account/     auth pages
  ordering/    bag and order pages
  studio/      admin tools
packages/
  ui/          shared components and API client
```

Stack in short: Next.js 15, React 19, Tailwind CSS v4, npm workspaces.

## Notes for contributors

- Prefer editing pages under `apps/...` and shared pieces under `packages/ui`.
- Keep copy original to Maison Lumen. Do not paste slogans or product names from other brands.
- Product images in the API are normal HTTPS URLs for now.
- After backend seed data changes, refresh the shop. Catalog listing cache in Redis may take a short time to catch up.

If the API is down, the UI still loads, but lists and checkout will fail until the gateway answers again.
