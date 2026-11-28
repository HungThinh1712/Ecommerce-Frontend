export function Button({
  children,
  type = "button",
  disabled = false,
  tone = "primary",
  onClick,
}: {
  children: React.ReactNode;
  type?: "button" | "submit";
  disabled?: boolean;
  tone?: "primary" | "quiet";
  onClick?: () => void;
}) {
  const styles = tone === "primary"
    ? "bg-neutral-950 text-white disabled:bg-neutral-300"
    : "border border-neutral-300 bg-white text-neutral-950";
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex h-11 items-center justify-center rounded px-5 text-sm disabled:cursor-not-allowed ${styles}`}
    >
      {children}
    </button>
  );
}
