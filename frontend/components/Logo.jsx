const BASE = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/+$/, "");

export default function Logo({ href = "#top" }) {
  const home = href === "#top";
  const target = href.startsWith("/") ? `${BASE}${href}` : href;
  return (
    <a className="logo" href={target} aria-label={home ? "روبان، بازگشت به بالای صفحه" : "روبان، صفحه‌ی اصلی"}>
      <svg viewBox="0 0 40 40" width="38" height="38" aria-hidden="true">
        <defs>
          <linearGradient id="logo-ribbon" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#e8873a" />
            <stop offset=".55" stopColor="#e6b84c" />
            <stop offset="1" stopColor="#57b27f" />
          </linearGradient>
        </defs>
        <rect x="1" y="1" width="38" height="38" rx="12" fill="#15151a" stroke="rgba(244,239,230,.18)" />
        <path d="M7.500 21.500h6l3.300-8.500 4.800 15 3.100-8.200h7.300" fill="none" stroke="url(#logo-ribbon)" strokeWidth="2.500" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="32" cy="19.800" r="2.200" fill="#e45a50" />
      </svg>
      <span className="logo-word">روبان</span>
    </a>
  );
}
