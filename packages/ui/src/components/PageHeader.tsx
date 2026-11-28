export function PageHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <header className="max-w-2xl">
      <p className="text-xs uppercase tracking-[0.18em] text-neutral-500">{eyebrow}</p>
      <h1 className="mt-2 font-serif text-3xl tracking-tight text-neutral-950">{title}</h1>
      {description ? <p className="mt-3 text-sm leading-6 text-neutral-600">{description}</p> : null}
    </header>
  );
}
