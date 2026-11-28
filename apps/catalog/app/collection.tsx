"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { addToCart, api, money, type Category, type ProductDetails, type ProductListItem, type ProductPage } from "@atelier/ui";

type SortKey = "recommended" | "price-asc" | "price-desc" | "name";

const offers: Record<string, { compareAt: number; finalSale?: boolean }> = {
  "10000000-0000-4000-8000-000000000003": { compareAt: 600 },
  "10000000-0000-4000-8000-000000000008": { compareAt: 2207, finalSale: true },
};

export function Collection() {
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [query, setQuery] = useState(searchParams.get("search") ?? "");
  const [categoryId, setCategoryId] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [pageNumber, setPageNumber] = useState(1);
  const [page, setPage] = useState<ProductPage | null>(null);
  const [sort, setSort] = useState<SortKey>("recommended");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const next = searchParams.get("search") ?? "";
    setSearch(next);
    setQuery(next);
    setPageNumber(1);
  }, [searchParams]);

  useEffect(() => {
    api<Category[]>("/api/v1/categories").then(setCategories).catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 400);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams({ page: String(pageNumber), pageSize: "12" });
    if (query) params.set("search", query);
    if (categoryId) params.set("categoryId", categoryId);
    setLoading(true);
    api<ProductPage>(`/api/v1/products?${params}`)
      .then((result) => {
        setPage(result);
        setError("");
      })
      .catch((reason: Error) => setError(reason.message))
      .finally(() => setLoading(false));
  }, [query, categoryId, pageNumber]);

  const items = useMemo(() => {
    const source = (page?.items ?? []).filter((item) => !inStockOnly || item.inStock);
    const ranked = [...source];
    if (sort === "price-asc") ranked.sort((a, b) => (a.fromPrice ?? 0) - (b.fromPrice ?? 0));
    if (sort === "price-desc") ranked.sort((a, b) => (b.fromPrice ?? 0) - (a.fromPrice ?? 0));
    if (sort === "name") ranked.sort((a, b) => a.name.localeCompare(b.name));
    return ranked;
  }, [page, sort, inStockOnly]);

  const pageCount = Math.max(1, Math.ceil((page?.totalCount ?? 0) / 12));

  return (
    <div className="bg-white">
      <section className="mx-auto max-w-7xl px-6 py-8">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <button
            type="button"
            role="switch"
            aria-checked={inStockOnly}
            onClick={() => setInStockOnly((value) => !value)}
            className="inline-flex items-center gap-2 text-sm text-neutral-800"
          >
            <TruckIcon />
            <span>Quick ship</span>
            <span className={`relative h-[18px] w-8 rounded-full ${inStockOnly ? "bg-neutral-700" : "bg-neutral-200"}`}>
              <span className={`absolute top-[2px] h-[14px] w-[14px] rounded-full bg-white shadow ${inStockOnly ? "right-[2px]" : "left-[2px]"}`} />
            </span>
          </button>
          <div className="ml-auto flex items-center gap-3 text-sm text-neutral-800">
            <button type="button" onClick={() => setFiltersOpen((open) => !open)}>
              Filters {filtersOpen ? "−" : "+"}
            </button>
            <span className="text-neutral-300" aria-hidden="true">|</span>
            <label className="relative inline-flex cursor-pointer items-center gap-1">
              Sort By
              <Chevron />
              <select
                aria-label="Sort by"
                className="absolute inset-0 cursor-pointer opacity-0"
                value={sort}
                onChange={(event) => setSort(event.target.value as SortKey)}
              >
                <option value="recommended">Recommend</option>
                <option value="price-asc">Price, low to high</option>
                <option value="price-desc">Price, high to low</option>
                <option value="name">Name</option>
              </select>
            </label>
            <span className="text-neutral-300" aria-hidden="true">|</span>
            <span>{page ? `${page.totalCount} Items` : ""}</span>
          </div>
        </div>
        {filtersOpen ? (
          <form
            className="mt-4 flex flex-wrap gap-3 border-t border-neutral-100 pt-4"
            onSubmit={(event) => {
              event.preventDefault();
              setPageNumber(1);
              setQuery(search.trim());
            }}
          >
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search" aria-label="Search" className="h-10 border border-neutral-200 px-3 text-sm" />
            <select
              aria-label="Category"
              value={categoryId}
              onChange={(event) => {
                setCategoryId(event.target.value);
                setPageNumber(1);
              }}
              className="h-10 border border-neutral-200 px-3 text-sm"
            >
              <option value="">All categories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
            </select>
            <button className="h-10 bg-neutral-950 px-4 text-sm text-white" type="submit">Apply</button>
          </form>
        ) : null}
        {error ? <p className="a-problem mt-4">{error}</p> : null}
        {loading ? (
          <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }, (_, index) => (
              <div key={index} className="animate-pulse">
                <div className="aspect-[4/3] bg-neutral-50" />
                <div className="mt-4 h-4 w-24 bg-neutral-100" />
              </div>
            ))}
          </div>
        ) : null}
        {!loading && items.length === 0 ? (
          <p className="a-empty mt-8">No pieces match this view. Publish one from Studio, or clear the filters.</p>
        ) : null}
        {!loading ? (
          <div className="mt-8 grid grid-cols-2 items-start gap-x-6 gap-y-12 md:grid-cols-3 lg:grid-cols-4">
            {items.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : null}
        {pageCount > 1 ? (
          <nav className="mt-10 flex items-center justify-center gap-2 text-sm" aria-label="Pages">
            {Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => (
              <button
                key={number}
                type="button"
                onClick={() => setPageNumber(number)}
                className={number === pageNumber ? "h-9 min-w-9 border border-neutral-950" : "h-9 min-w-9 border border-transparent text-neutral-500"}
              >
                {number}
              </button>
            ))}
          </nav>
        ) : null}
      </section>
      {showTop ? (
        <button
          type="button"
          aria-label="Back to top"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="fixed bottom-8 right-8 z-30 grid h-11 w-11 place-items-center rounded-full bg-neutral-950 text-white shadow-lg"
        >
          <Chevron className="rotate-180" />
        </button>
      ) : null}
    </div>
  );
}

function ProductCard({ product }: { product: ProductListItem }) {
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
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 grid place-items-center text-neutral-300">
            <RingMark />
          </div>
        )}
        {percent > 0 ? (
          <span className="absolute right-2 top-2 bg-[#e10600] px-1.5 py-[3px] text-[11px] font-semibold leading-none text-white">
            {percent}% OFF
          </span>
        ) : null}
      </Link>
      <div className="mt-4">
        <div className="flex h-5 items-center justify-between gap-3">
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
        {!product.inStock ? <p className="mt-2 text-xs text-neutral-500">Out of stock</p> : null}
      </div>
    </article>
  );
}

function TruckIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M3 7h11v8H3zM14 10h4l3 3v2h-7z" />
      <circle cx="7" cy="17.5" r="1.5" />
      <circle cx="17" cy="17.5" r="1.5" />
    </svg>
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

function Chevron({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={`h-3.5 w-3.5 ${className}`} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M5 8l5 5 5-5" />
    </svg>
  );
}

function RingMark() {
  return (
    <svg viewBox="0 0 120 120" className="h-24 w-24" aria-hidden="true">
      <circle cx="60" cy="72" r="26" fill="none" stroke="currentColor" strokeWidth="5" />
      <circle cx="60" cy="40" r="9" fill="none" stroke="currentColor" strokeWidth="4" />
    </svg>
  );
}
