"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { addToCart, api, isAdmin, money, readSession, subscribeSession, type Category, type ProductDetails, type ProductListItem, type ProductPage } from "@atelier/ui";

const offers: Record<string, { compareAt: number; finalSale?: boolean }> = {
  "10000000-0000-4000-8000-000000000003": { compareAt: 600 },
  "10000000-0000-4000-8000-000000000008": { compareAt: 2207, finalSale: true },
};

export function HomePage() {
  const session = useSyncExternalStore(subscribeSession, readSession, () => null);
  const admin = isAdmin(session);
  const [products, setProducts] = useState<ProductListItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    api<ProductPage>("/api/v1/products?page=1&pageSize=8")
      .then((page) => setProducts(page.items))
      .catch(() => setProducts([]));
    api<Category[]>("/api/v1/categories")
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  const featured = products.slice(0, 4);
  const more = products.slice(4, 8);

  return (
    <div className="bg-white">
      <section className="relative min-h-[72vh] overflow-hidden bg-gradient-to-r from-amber-950 via-amber-700 to-amber-200">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_30%,rgba(255,255,255,0.12),transparent_45%)]" />
        <div className="relative mx-auto flex min-h-[72vh] max-w-7xl flex-col justify-end px-6 pb-16 pt-24 text-white">
          <p className="text-sm font-semibold tracking-[0.28em]">LUMEN</p>
          <h1 className="mt-4 max-w-xl font-serif text-5xl leading-tight sm:text-6xl">Fine jewelry, clearly priced</h1>
          <p className="mt-4 max-w-md text-sm text-amber-50">Pieces from the house collection, shown with the price the catalog returns.</p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link href="/shop" className="inline-flex h-12 items-center bg-white px-6 text-sm uppercase tracking-[0.14em] text-neutral-950 transition hover:bg-amber-50">
              Shop the sale
            </Link>
            {admin ? (
              <Link href="/studio" className="inline-flex h-12 items-center border border-white/70 px-6 text-sm uppercase tracking-[0.14em] text-white transition hover:bg-white/10">
                Open studio
              </Link>
            ) : null}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-neutral-500">From the house</p>
            <h2 className="mt-2 font-serif text-3xl text-neutral-950">Featured pieces</h2>
          </div>
          <Link href="/shop" className="text-sm underline underline-offset-4">View all</Link>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4">
          {featured.length === 0
            ? Array.from({ length: 4 }, (_, index) => (
              <div key={index} className="animate-pulse">
                <div className="aspect-[4/3] bg-neutral-100" />
                <div className="mt-4 h-4 w-24 bg-neutral-100" />
              </div>
            ))
            : featured.map((product) => <ProductTile key={product.id} product={product} />)}
        </div>
      </section>

      <section className="border-y border-neutral-200 bg-neutral-50">
        <div className="mx-auto max-w-7xl px-6 py-16">
          <p className="text-xs uppercase tracking-[0.18em] text-neutral-500">Shop by category</p>
          <h2 className="mt-2 font-serif text-3xl text-neutral-950">Find a piece by type</h2>
          <div className="mt-10 grid gap-px bg-neutral-200 sm:grid-cols-2 lg:grid-cols-4">
            {(categories.length > 0 ? categories : ([
              { id: "rings", name: "Rings", slug: "rings", description: null, parentCategoryId: null, version: 1 },
              { id: "necklaces", name: "Necklaces", slug: "necklaces", description: null, parentCategoryId: null, version: 1 },
              { id: "earrings", name: "Earrings", slug: "earrings", description: null, parentCategoryId: null, version: 1 },
              { id: "bracelets", name: "Bracelets", slug: "bracelets", description: null, parentCategoryId: null, version: 1 },
            ] satisfies Category[])).slice(0, 4).map((category) => (
              <Link
                key={category.id}
                href={`/shop?search=${encodeURIComponent(category.name)}`}
                className="group bg-neutral-50 px-6 py-10 transition hover:bg-white"
              >
                <p className="font-serif text-2xl text-neutral-950 transition group-hover:translate-x-1">{category.name}</p>
                <p className="mt-3 text-sm text-neutral-500">Browse the collection</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {more.length > 0 ? (
        <section className="mx-auto max-w-7xl px-6 py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-neutral-500">Also in stock</p>
              <h2 className="mt-2 font-serif text-3xl text-neutral-950">More from the sale</h2>
            </div>
            <Link href="/shop" className="text-sm underline underline-offset-4">Shop the sale</Link>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4">
            {more.map((product) => <ProductTile key={product.id} product={product} />)}
          </div>
        </section>
      ) : null}

      {admin ? (
        <section className="mx-auto max-w-7xl px-6 pb-20">
          <div className="grid gap-10 border-t border-neutral-200 pt-16 lg:grid-cols-[1.2fr_1fr] lg:items-end">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-neutral-500">The atelier</p>
              <h2 className="mt-2 max-w-lg font-serif text-3xl text-neutral-950">Publish a new piece from Studio when you are ready.</h2>
              <p className="mt-4 max-w-md text-sm leading-6 text-neutral-600">Admin accounts can create a category, draft a product, and set it Active for the sale page.</p>
            </div>
            <div className="flex flex-wrap gap-4 lg:justify-end">
              <Link href="/studio" className="inline-flex h-12 items-center bg-neutral-950 px-6 text-sm uppercase tracking-[0.14em] text-white">
                Go to Studio
              </Link>
            </div>
          </div>
        </section>
      ) : (
        <section className="mx-auto max-w-7xl px-6 pb-20">
          <div className="border-t border-neutral-200 pt-16">
            <p className="text-xs uppercase tracking-[0.18em] text-neutral-500">Visit</p>
            <h2 className="mt-2 max-w-lg font-serif text-3xl text-neutral-950">Browse the house sale.</h2>
            <p className="mt-4 max-w-md text-sm leading-6 text-neutral-600">Complimentary shipping on orders over $119, with returns within 30 days.</p>
            <Link href="/shop" className="mt-8 inline-flex h-12 items-center bg-neutral-950 px-6 text-sm uppercase tracking-[0.14em] text-white">
              Shop the sale
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}

function ProductTile({ product }: { product: ProductListItem }) {
  const offer = offers[product.id];
  const price = product.fromPrice ?? 0;
  const percent = offer && price > 0 && offer.compareAt > price
    ? Math.round((1 - price / offer.compareAt) * 100)
    : 0;
  const [adding, setAdding] = useState(false);

  return (
    <article className="group flex h-full flex-col">
      <Link
        href={`/shop/products/${product.id}`}
        className="relative block w-full overflow-hidden bg-neutral-50"
        style={{ aspectRatio: "4 / 3" }}
      >
        {product.primaryImageUrl ? (
          <img
            src={product.primaryImageUrl}
            alt={product.name}
            className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 grid place-items-center text-neutral-300">
            <span className="text-sm">{product.name}</span>
          </div>
        )}
        {percent > 0 ? (
          <span className="absolute right-2 top-2 bg-[#e10600] px-1.5 py-[3px] text-[11px] font-semibold leading-none text-white">
            {percent}% OFF
          </span>
        ) : null}
      </Link>
      <div className="mt-4">
        <Link href={`/shop/products/${product.id}`} className="block truncate text-sm text-neutral-700 hover:text-neutral-950">
          {product.name}
        </Link>
        <div className="mt-2 flex h-5 items-center justify-between gap-3">
          <p className="flex min-w-0 flex-wrap items-center gap-x-2 text-[15px] leading-none text-neutral-950">
            <span>{money(product.fromPrice, product.currency)}</span>
            {percent > 0 ? (
              <span className="text-[15px] text-neutral-400 line-through">{money(offer.compareAt, product.currency)}</span>
            ) : null}
          </p>
          <button
            type="button"
            aria-label={`Add ${product.name} to bag`}
            disabled={!product.inStock || adding}
            onClick={() => {
              setAdding(true);
              api<ProductDetails>(`/api/v1/products/${product.id}`)
                .then((details) => {
                  const variant = details.variants.find((item) => item.isActive && item.inStock) ?? details.variants.find((item) => item.isActive);
                  if (!variant) return;
                  addToCart({
                    variantId: variant.id,
                    productId: details.id,
                    productName: details.name,
                    variantName: variant.name,
                    sku: variant.sku,
                    price: variant.price,
                    currency: variant.currency,
                    quantity: 1,
                    imageUrl: product.primaryImageUrl,
                  });
                })
                .finally(() => setAdding(false));
            }}
            className="inline-flex h-5 w-5 shrink-0 items-center justify-center text-neutral-800 disabled:text-neutral-300"
          >
            <BagIcon />
          </button>
        </div>
        {offer?.finalSale ? (
          <span className="mt-2.5 inline-block bg-[#e10600] px-1.5 py-[3px] text-[11px] font-semibold leading-none text-white">Final Sale</span>
        ) : null}
      </div>
    </article>
  );
}

function BagIcon() {
  return (
    <svg viewBox="0 0 24 24" className="block h-5 w-5" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M6 8h12l-1 12H7L6 8z" />
      <path d="M9 8V7a3 3 0 0 1 6 0v1" />
    </svg>
  );
}
