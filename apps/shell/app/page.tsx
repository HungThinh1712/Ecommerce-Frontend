import Link from "next/link";

export default function HomePage() {
  return (
    <section className="mx-auto max-w-7xl px-6 py-12">
      <Link href="/shop" className="flex min-h-80 items-end bg-gradient-to-r from-amber-950 via-amber-700 to-amber-200 px-8 py-12 text-white">
        <div>
          <p className="text-xs uppercase tracking-[0.22em]">House sale</p>
          <h1 className="mt-2 font-serif text-5xl">Fine jewelry, clearly priced</h1>
          <p className="mt-3">Shop the sale</p>
        </div>
      </Link>
    </section>
  );
}
