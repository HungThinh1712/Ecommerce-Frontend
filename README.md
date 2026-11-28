# Ecommerce Frontend

This is the browser side of the jewelry shop Maison Lumen. It calls the backend gateway at [http://localhost:8000](http://localhost:8000). The APIs live in [Ecommerce](https://github.com/HungThinh1712/Ecommerce).

Day to day, open the **shell** app at [http://localhost:3010](http://localhost:3010). The other apps can also run on their own ports. The shell re-exports their pages, so `/shop`, `/account`, `/orders`, and `/studio` stay inside one site.

## How it is built

The UI is an npm workspace. Five Next.js apps share `@atelier/ui`.

The shell does not copy the page code. Its route files re-export the page from the feature app:

| Shell route | Page file |
| --- | --- |
| `/` | `apps/shell/app/home.tsx` |
| `/shop` | `apps/catalog/app/page.tsx` |
| `/shop/products/[id]` | `apps/catalog/app/products/[id]/page.tsx` |
| `/account` | `apps/account/app/page.tsx` |
| `/account/register` | `apps/account/app/register/page.tsx` |
| `/orders` | `apps/ordering/app/page.tsx` |
| `/orders/[id]` | `apps/ordering/app/[id]/page.tsx` |
| `/studio` | `apps/studio/app/page.tsx` |

Each feature app also has a `basePath`, so it can run alone:

| App | Package | Dev port | `basePath` | Open alone |
| --- | --- | --- | --- | --- |
| shell | `@atelier/shell` | 3010 | none | http://localhost:3010 |
| catalog | `@atelier/catalog` | 3001 | `/shop` | http://localhost:3001/shop |
| account | `@atelier/account` | 3002 | `/account` | http://localhost:3002/account |
| ordering | `@atelier/ordering` | 3003 | `/orders` | http://localhost:3003/orders |
| studio | `@atelier/studio` | 3004 | `/studio` | http://localhost:3004/studio |

`npm run dev` starts all five with `concurrently`.

Pages call `api()` from `@atelier/ui`. That helper sends `fetch` to a path such as `/api/v1/products`. Next.js rewrites `/api/:path*` to the gateway. The browser does not call port 8000 directly.

```mermaid
flowchart LR
  User["Browser"]
  Shell["shell :3010"]
  UI["@atelier/ui"]
  GW["Gateway :8000"]
  User --> Shell
  Shell --> UI
  UI -->|"/api/* rewrite"| GW
```

The bag is not an order yet. `addToCart` writes lines to `localStorage`. **Place order** sends only `variantId` and `quantity`. The backend sets the price.

Studio is the admin screen. It creates a category, creates a draft product with one variant, then sends `PATCH /api/v1/products/{id}/status` with `If-Match` set to the version from the create response and body `{ "status": "Active" }`. It also loads sales and inventory reports.

## Technology stack

| Piece | What the repo uses |
| --- | --- |
| Apps | Next.js `^15.5.6`, React `^19.1.1` |
| Language | TypeScript `^5.9.2` |
| Style | Tailwind CSS `^4.3.5` with `@tailwindcss/postcss` |
| Font | Jost from `next/font/google` |
| Workspaces | npm `apps/*` and `packages/*` |
| Dev runner | `concurrently` `^9.2.1` |
| Shared package | `@atelier/ui` (API helper, session, cart, `SiteFrame`, form pieces) |

There is no Dockerfile in this repo. There is no database. Product, user, order, and report data come from the backend.

## What the browser stores

| Key | Contents |
| --- | --- |
| `maison-lumen-session` | `accessToken`, `refreshToken`, `displayName`, `email`, `roles` |
| `maison-lumen-cart` | Bag lines: variant, product name, sku, price, currency, quantity, image URL |

`api()` reads the session and sets `Authorization: Bearer {accessToken}` when a token is present. Login and register save the token pair, then call `GET /api/v1/auth/me` and save the roles from that response. Sign out calls `POST /api/v1/auth/logout` with `{ refreshToken, allDevices: false }`, then clears the session. A failed logout still clears the local session.

The UI does not call `/api/v1/auth/refresh-token`.

## Screens and API calls

| Screen | Who can use it | Calls |
| --- | --- | --- |
| Home | Anyone | `GET /api/v1/products?page=1&pageSize=8`, `GET /api/v1/categories`, then `GET /api/v1/products/{id}` when adding a piece to the bag |
| Shop | Anyone | `GET /api/v1/categories`, `GET /api/v1/products` with `page`, `pageSize=12`, and optional `search` and `categoryId` |
| Product | Anyone | `GET /api/v1/products/{id}` |
| Bag | Place order needs a session | `POST /api/v1/orders` with `{ lines: [{ variantId, quantity }] }` |
| Order | The signed-in customer, or a staff role the API allows | `GET /api/v1/orders/{id}`. Cancel is shown when status is `Placed`. Confirm is shown for `Placed` when the session role is `Admin` or `InventoryManager` |
| Sign in / register | Anyone | `POST /api/v1/auth/login` or `POST /api/v1/auth/register`, then `GET /api/v1/auth/me` |
| Studio | `isAdmin` checks the role `Admin` | `POST /api/v1/categories`, `POST /api/v1/products`, `PATCH /api/v1/products/{id}/status`, `GET /api/v1/reports/sales`, `GET /api/v1/reports/inventory` |

Shop sort (`recommended`, price, name) and the “Quick ship” in-stock switch run in the browser on the current page of results. They are not query fields on the product API.

The nav link **Studio** is added only when the session includes `Admin`. Other roles do not see it. Opening `/studio` without that role shows “Admin only”.

Register tells the user the password needs 8 or more characters, an uppercase letter, a lowercase letter, and a digit. That matches the Identity register rules.

Sales on Studio use a window from 30 days ago through tomorrow (`to` is today plus one day), passed as `from` and `to` on `/api/v1/reports/sales`.

The header lines about shipping over $119, a 30-day return, and a one-year warranty are fixed text in `SiteFrame`. No API returns those rules.

## Run locally

Start the backend gateway first. Then, from this folder:

```bash
npm install
npm run dev
```

Open [http://localhost:3010](http://localhost:3010).

Seed admin from the backend, when Identity seed is on:

- Email: `admin@jewelry.local`
- Password: `ChangeMe!Admin1`

Use that account for Studio and for **Confirm and take payment** on a placed order. A new register account is a customer. A customer can place and cancel their own placed order. The confirm button stays hidden.

## Environment variables

This repo has no `.env` file. The only variable the Next configs read is `API_URL`.

| Variable | Default | Where |
| --- | --- | --- |
| `API_URL` | `http://localhost:8000` | `next.config.ts` in shell, catalog, account, ordering, and studio |

Each config rewrites `/api/:path*` to `${API_URL}/api/:path*`. Feature apps set `basePath: false` on that rewrite so `/shop` does not get prefixed onto the API path.

Set `API_URL` before `npm run dev` or `npm run build` if the gateway is not on `http://localhost:8000`. There is no other secret in this repo. Tokens stay in the browser after login.

## Postman

This repo does not include a Postman collection. The API collection and environment are in the backend repo:

- `postman/Ecommerce.local.postman_collection.json`
- `postman/Ecommerce.local.postman_environment.json`

`baseUrl` there is `http://localhost:8000`. The UI uses the same gateway through the Next rewrite, with `baseUrl` left off the browser path (`/api/v1/...`).

The UI does not call every route in that collection. It does not call refresh-token, revoke-token, attribute routes, inventory reserve or release, payment, or `GET /api/v1/reports/orders`.

## Limitations

- The access token is kept until sign out. The UI never calls refresh-token, so a token that the API rejects (the backend default life is 15 minutes) makes later calls fail until the user signs in again.
- The bag total is labeled “Estimated total”. It uses the price saved in `localStorage`. The order total comes back from the API after place order.
- Sort and “Quick ship” only change the products already returned for the current page.
- `collection.tsx` has compare-at prices for two fixed product ids from the catalog seed (`...0003` and `...0008`). Other products do not get a compare-at price from the API.
- The product page always shows a “Sale” label. That label is not a field from the API.
- Studio creates a new category on every publish (`{name} room`). It does not pick an existing category, edit a product, or upload an image. The create body sends `images: []` and `attributes: []`.
- Studio is limited to the `Admin` role in the UI. The backend also allows other staff roles on some catalog and report routes. An `InventoryManager` can confirm an order in this UI, and cannot open Studio.
- Shipping, returns, and the warranty line are not enforced by a frontend or backend call.
- Failed report calls in Studio are swallowed and shown as empty lists.
- There is no test project in this repo.
- There is no Docker setup here. The apps expect a gateway that is already running.

## Possible next steps

These are not implemented.

- Call `/api/v1/auth/refresh-token` before the access token expires, using the refresh token already stored in the session.
- Send sort and in-stock to the API, or apply them across all pages, so page 2 is not sorted on its own.
- Drop the fixed compare-at map and the always-on Sale label, or drive both from product data.
- Let Studio choose an existing category and send an image URL.
- Show report errors instead of an empty table when the report call fails.
- Add a short UI test for sign in, add to bag, and place order.

## Repo layout

```text
apps/
  shell/       site on port 3010, re-exports the other pages
  catalog/     shop and product detail
  account/     sign in, register, sign out
  ordering/    bag and order detail
  studio/      publish a piece, sales and inventory
packages/
  ui/          api(), session, cart, SiteFrame, shared types
package.json   npm workspaces, npm run dev
```
