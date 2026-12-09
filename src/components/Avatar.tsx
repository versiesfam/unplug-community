export function Avatar({ name, url, size = 36 }: { name: string; url?: string | null; size?: number }) {
  const initials = (name || "?").split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
  if (url) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={url} alt="" width={size} height={size} className="rounded-full object-cover" />;
  }
  return (
    <span
      className="inline-flex items-center justify-center rounded-full bg-ink text-white font-semibold shrink-0"
      style={{ width: size, height: size, fontSize: size / 2.6 }}
      aria-hidden
    >
      {initials}
    </span>
  );
}
