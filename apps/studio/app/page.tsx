"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import {
  api,
  Button,
  isAdmin,
  money,
  PageHeader,
  PageShell,
  Panel,
  Problem,
  readSession,
  subscribeSession,
  TextField,
  type InventoryRow,
  type SalesTotal,
  type WriteResult,
} from "@atelier/ui";

export default function StudioPage() {
  const session = useSyncExternalStore(subscribeSession, readSession, () => null);
  const admin = isAdmin(session);
  const [ready, setReady] = useState(false);
  const [name, setName] = useState("Signet ring");
  const [price, setPrice] = useState("240");
  const [quantity, setQuantity] = useState("4");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<unknown>(null);
  const [pending, setPending] = useState(false);
  const [sales, setSales] = useState<SalesTotal[]>([]);
  const [inventory, setInventory] = useState<InventoryRow[]>([]);

  useEffect(() => {
    setReady(true);
  }, []);

  useEffect(() => {
    if (!admin) return;
    const from = new Date();
    from.setDate(from.getDate() - 30);
    const to = new Date();
    to.setDate(to.getDate() + 1);
    const salesPath = `/api/v1/reports/sales?from=${from.toISOString()}&to=${to.toISOString()}`;
    api<SalesTotal[]>(salesPath).then(setSales).catch(() => setSales([]));
    api<InventoryRow[]>("/api/v1/reports/inventory").then(setInventory).catch(() => setInventory([]));
  }, [admin, message]);

  if (!ready) {
    return (
      <PageShell>
        <p className="text-sm text-neutral-500">Opening studio…</p>
      </PageShell>
    );
  }

  if (!admin) {
    return (
      <PageShell>
        <PageHeader
          eyebrow="Studio"
          title="Admin only"
          description="Studio is available to Admin accounts."
        />
        <p className="mt-8 text-sm text-neutral-600">
          {session ? (
            <>Signed in as {session.displayName}. <Link className="underline" href="/account">Switch account</Link> or <Link className="underline" href="/shop">return to the sale</Link>.</>
          ) : (
            <><Link className="underline" href="/account">Sign in</Link> with an Admin account to open Studio.</>
          )}
        </p>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <PageHeader
        eyebrow="Studio"
        title="Publish a piece"
        description="Creates a category, a draft product, and then publishes it. Staff credentials are required."
      />
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,24rem)_1fr]">
        <Panel title="New piece">
          <form
            className="grid gap-4"
            onSubmit={async (event) => {
              event.preventDefault();
              setPending(true);
              setError(null);
              setMessage("");
              const stamp = Date.now().toString(36);
              const slug = `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}-${stamp}`;
              try {
                const category = await api<WriteResult>("/api/v1/categories", {
                  method: "POST",
                  body: JSON.stringify({
                    name: `${name} room`,
                    slug: `room-${stamp}`,
                    description: "Created from the studio.",
                    parentCategoryId: null,
                  }),
                });
                const product = await api<WriteResult>("/api/v1/products", {
                  method: "POST",
                  body: JSON.stringify({
                    name,
                    slug,
                    description: "A published piece from the studio.",
                    metadataJson: null,
                    categoryId: category.id,
                    variants: [{
                      sku: `LM${stamp}`.slice(0, 12).toUpperCase(),
                      name: "Standard",
                      price: Number(price),
                      currency: "USD",
                      quantity: Number(quantity),
                    }],
                    images: [],
                    attributes: [],
                  }),
                });
                await api(`/api/v1/products/${product.id}/status`, {
                  method: "PATCH",
                  headers: { "If-Match": `"${product.version}"` },
                  body: JSON.stringify({ status: "Active" }),
                });
                setMessage(product.id);
              } catch (problem) {
                setError(problem);
              } finally {
                setPending(false);
              }
            }}
          >
            <TextField label="Piece name" value={name} onChange={setName} required />
            <TextField label="Price (USD)" value={price} onChange={setPrice} required />
            <TextField label="Quantity" value={quantity} onChange={setQuantity} required />
            {error ? <Problem error={error} /> : null}
            {message ? <p className="text-sm">Published. <Link className="underline" href={`/shop/products/${message}`}>View the piece</Link></p> : null}
            <Button type="submit" disabled={pending}>Publish</Button>
          </form>
        </Panel>
        <div className="grid gap-6">
          <Panel title="Sales, last 30 days">
            {sales.length === 0 ? <p className="text-sm text-neutral-500">No sales in this window.</p> : (
              <table className="w-full text-left text-sm">
                <tbody>
                  {sales.map((row) => (
                    <tr key={row.currency} className="border-b border-neutral-100">
                      <td className="py-2">{row.currency}</td>
                      <td className="py-2">{row.orderCount} orders</td>
                      <td className="py-2">{money(row.revenue, row.currency)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Panel>
          <Panel title="Inventory">
            {inventory.length === 0 ? <p className="text-sm text-neutral-500">No stock rows yet.</p> : (
              <table className="w-full text-left text-sm">
                <tbody>
                  {inventory.map((row) => (
                    <tr key={`${row.productId}-${row.sku}`} className="border-b border-neutral-100">
                      <td className="py-2">{row.productName}<div className="text-xs text-neutral-500">{row.sku}</div></td>
                      <td className="py-2">{row.quantity} on hand</td>
                      <td className="py-2">{row.reservedQuantity} reserved</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Panel>
        </div>
      </div>
    </PageShell>
  );
}
