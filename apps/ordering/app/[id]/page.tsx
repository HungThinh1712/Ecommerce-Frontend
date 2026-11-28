"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { api, Button, money, PageHeader, PageShell, Panel, Problem, readSession, TextField, type Order } from "@atelier/ui";

export default function OrderPage() {
  const params = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [reason, setReason] = useState("");
  const roles = readSession()?.roles ?? [];
  const canConfirm = roles.includes("Admin") || roles.includes("InventoryManager");

  async function load() {
    const next = await api<Order>(`/api/v1/orders/${params.id}`);
    setOrder(next);
  }

  useEffect(() => {
    load().catch((problem) => setError(problem));
  }, [params.id]);

  if (!order && error) return <PageShell><Problem error={error} /></PageShell>;
  if (!order) return <PageShell><p className="text-sm text-neutral-500">Finding the order…</p></PageShell>;

  return (
    <PageShell>
      <PageHeader eyebrow="Order" title={order.status} description={`${money(order.total, order.currency)} · ${new Date(order.createdAt).toLocaleString()}`} />
      <div className="mt-8">
      <Panel>
      <table className="w-full text-left text-sm">
        <tbody>
          {order.lines.map((line) => (
            <tr key={line.variantId} className="border-b border-neutral-100">
              <td className="py-3">{line.productName}<div className="text-xs text-neutral-500">{line.sku}</div></td>
              <td className="py-3">{line.quantity}</td>
              <td className="py-3">{money(line.lineTotal, line.currency)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {error ? <div className="mt-4"><Problem error={error} /></div> : null}
      {order.status === "Placed" ? (
        <form
          className="mt-6 grid max-w-md gap-4"
          onSubmit={async (event) => {
            event.preventDefault();
            setError(null);
            try {
              setOrder(await api<Order>(`/api/v1/orders/${order.id}/cancel`, {
                method: "POST",
                body: JSON.stringify({ reason }),
              }));
            } catch (problem) {
              setError(problem);
            }
          }}
        >
          <TextField label="Reason" value={reason} onChange={setReason} placeholder="Changed my mind" />
          <Button tone="quiet" type="submit">Cancel order</Button>
        </form>
      ) : null}
      {order.status === "Placed" && canConfirm ? (
        <div className="mt-4">
          <Button
            onClick={async () => {
              setError(null);
              try {
                setOrder(await api<Order>(`/api/v1/orders/${order.id}/confirm`, { method: "POST" }));
              } catch (problem) {
                setError(problem);
              }
            }}
          >
            Confirm and take payment
          </Button>
        </div>
      ) : null}
      </Panel>
      </div>
    </PageShell>
  );
}
