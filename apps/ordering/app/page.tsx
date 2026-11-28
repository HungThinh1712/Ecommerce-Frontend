"use client";

import { useSyncExternalStore, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api, Button, clearCart, money, PageHeader, PageShell, Panel, Problem, readCart, readSession, setCartQuantity, subscribeCart, type Order } from "@atelier/ui";

export default function BagPage() {
  const router = useRouter();
  const lines = useSyncExternalStore(subscribeCart, readCart, () => []);
  const [error, setError] = useState<unknown>(null);
  const [pending, setPending] = useState(false);
  const currency = lines[0]?.currency ?? "USD";
  const total = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);

  return (
    <PageShell>
      <PageHeader eyebrow="Bag" title="Your bag" />
      {lines.length === 0 ? (
        <p className="mt-8 text-sm text-neutral-500">
          The bag is empty. <Link className="underline" href="/shop">Return to the collection</Link>
        </p>
      ) : null}
      {lines.length > 0 ? (
        <div className="mt-8 max-w-3xl">
          <Panel>
            <ul className="divide-y divide-neutral-100">
              {lines.map((line) => (
                <li key={line.variantId} className="flex flex-col gap-4 py-5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="font-medium text-neutral-950">{line.productName}</p>
                    <p className="mt-1 text-sm text-neutral-500">{line.variantName} · {line.sku}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                    <p className="min-w-20 text-sm tabular-nums">{money(line.price, line.currency)}</p>
                    <label className="flex items-center gap-2 text-sm text-neutral-600">
                      <span className="sr-only">Quantity for {line.productName}</span>
                      <input
                        type="number"
                        min={1}
                        value={line.quantity}
                        aria-label={`Quantity for ${line.productName}`}
                        onChange={(event) => setCartQuantity(line.variantId, Number(event.target.value))}
                        className="h-10 w-16 rounded border border-neutral-300 px-2 text-center outline-none focus:border-neutral-950"
                      />
                    </label>
                    <button
                      className="h-10 rounded-full border border-neutral-300 px-4 text-sm text-neutral-800 hover:border-neutral-950"
                      type="button"
                      onClick={() => setCartQuantity(line.variantId, 0)}
                    >
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-col gap-4 border-t border-neutral-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-neutral-700">
                Estimated total <span className="ml-1 font-medium text-neutral-950">{money(total, currency)}</span>
              </p>
              <div className="flex flex-col gap-3 sm:items-end">
                {error ? <Problem error={error} /> : null}
                <Button
                  disabled={pending}
                  onClick={async () => {
                    if (!readSession()) {
                      window.location.href = "/account";
                      return;
                    }
                    setPending(true);
                    setError(null);
                    try {
                      const order = await api<Order>("/api/v1/orders", {
                        method: "POST",
                        body: JSON.stringify({
                          lines: lines.map((line) => ({ variantId: line.variantId, quantity: line.quantity })),
                        }),
                      });
                      clearCart();
                      router.push(`/orders/${order.id}`);
                    } catch (reason) {
                      setError(reason);
                    } finally {
                      setPending(false);
                    }
                  }}
                >
                  Place order
                </Button>
              </div>
            </div>
          </Panel>
        </div>
      ) : null}
    </PageShell>
  );
}
