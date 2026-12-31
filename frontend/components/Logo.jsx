import MIcon from "./MIcon";

const BASE = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/+$/, "");

export default function Logo({ href = "#top", word = true, className = "" }) {
  const home = href === "#top";
  const target = href.startsWith("/") ? `${BASE}${href}` : href;
  return (
    <a
      className={`inline-flex items-center gap-2.5 ${className}`}
      href={target}
      aria-label={home ? "روبان، بازگشت به بالای صفحه" : "روبان، صفحه‌ی اصلی"}
    >
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md border border-outline-variant bg-primary-container text-primary">
        <MIcon name="monitoring" size={22} />
      </span>
      {word && <span className="font-headline text-headline-md text-on-surface">روبان</span>}
    </a>
  );
}
