// کلاس‌ها و کمک‌کننده‌های مشترک رابط کاربری پنل‌ها (طراحی Executive Obsidian Dark)
import MIcon from "../MIcon";

export const CARD = "rounded-lg border border-outline-variant bg-surface-container";
export const CARD_LOW = "rounded-lg border border-outline-variant bg-surface-container-low";

export const BTN_PRIMARY =
  "inline-flex items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 font-label text-label-lg text-on-primary transition-colors duration-state-change hover:bg-on-primary-container disabled:cursor-not-allowed disabled:opacity-60";
export const BTN_PRIMARY_SM =
  "inline-flex items-center justify-center gap-1.5 rounded-md bg-primary px-3.5 py-2 font-label text-label-md text-on-primary transition-colors duration-state-change hover:bg-on-primary-container disabled:cursor-not-allowed disabled:opacity-60";
export const BTN_SECONDARY =
  "inline-flex items-center justify-center gap-2 rounded-md border border-outline-variant bg-surface-container px-4 py-2.5 font-label text-label-lg text-on-surface transition-colors duration-state-change hover:bg-surface-container-high disabled:cursor-not-allowed disabled:opacity-60";
export const BTN_SECONDARY_SM =
  "inline-flex items-center justify-center gap-1.5 rounded-md border border-outline-variant bg-surface-container px-3.5 py-2 font-label text-label-md text-on-surface transition-colors duration-state-change hover:bg-surface-container-high disabled:cursor-not-allowed disabled:opacity-60";
export const BTN_GHOST =
  "inline-flex items-center justify-center gap-1.5 rounded-md px-2 py-1 font-label text-label-md text-primary transition-colors duration-state-change hover:text-on-primary-container";
export const BTN_DANGER =
  "inline-flex items-center justify-center gap-1.5 rounded-md border border-error/30 bg-error-container px-3 py-1.5 font-label text-label-md text-on-error-container transition-colors duration-state-change hover:border-error/60";
export const BTN_GO =
  "inline-flex items-center justify-center gap-1.5 rounded-md border border-success/30 bg-success-container px-3 py-1.5 font-label text-label-md text-on-success-container transition-colors duration-state-change hover:border-success/60";

export const INPUT =
  "w-full rounded-md border border-outline-variant bg-surface-container-low px-3.5 py-2.5 font-body text-body-md text-on-surface transition-colors duration-state-change placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary";
export const INPUT_ERR =
  "w-full rounded-md border border-error/60 bg-surface-container-low px-3.5 py-2.5 font-body text-body-md text-on-surface transition-colors duration-state-change placeholder:text-on-surface-variant focus:border-error focus:ring-1 focus:ring-error";

export const CHIP =
  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-label text-label-md transition-colors duration-state-change";

export const TONE = {
  green: {
    text: "text-success",
    bg: "bg-success-container",
    border: "border-success/30",
    pill: "border-success/30 bg-success-container text-on-success-container",
    soft: "border-success/25 bg-success-container/60",
    dot: "bg-success",
    bar: "bg-success",
  },
  yellow: {
    text: "text-primary",
    bg: "bg-primary-container",
    border: "border-primary/30",
    pill: "border-primary/30 bg-primary-container text-on-primary-container",
    soft: "border-primary/25 bg-primary-container/60",
    dot: "bg-primary",
    bar: "bg-primary",
  },
  orange: {
    text: "text-warning",
    bg: "bg-warning-container",
    border: "border-warning/30",
    pill: "border-warning/30 bg-warning-container text-on-warning-container",
    soft: "border-warning/25 bg-warning-container/60",
    dot: "bg-warning",
    bar: "bg-warning",
  },
  red: {
    text: "text-error",
    bg: "bg-error-container",
    border: "border-error/30",
    pill: "border-error/30 bg-error-container text-on-error-container",
    soft: "border-error/25 bg-error-container/60",
    dot: "bg-error",
    bar: "bg-error",
  },
  muted: {
    text: "text-on-surface-variant",
    bg: "bg-surface-container-high",
    border: "border-outline-variant",
    pill: "border-outline-variant bg-surface-container-high text-on-surface-variant",
    soft: "border-outline-variant bg-surface-container-low",
    dot: "bg-on-surface-variant",
    bar: "bg-on-surface-variant",
  },
};

export const toneOf = (key) => TONE[key] || TONE.muted;

export function Pill({ tone = "muted", children, dot = false, className = "" }) {
  const t = toneOf(tone);
  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 font-label text-label-sm ${t.pill} ${className}`}>
      {dot && <i className={`h-1.5 w-1.5 rounded-full ${t.dot}`} aria-hidden="true" />}
      {children}
    </span>
  );
}

export function PageHeader({ kicker, title, desc, actions, accent = "green" }) {
  const a = toneOf(accent);
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex min-w-0 flex-col gap-1.5">
        <span className="inline-flex items-center gap-1.5 self-start rounded-full border border-outline-variant bg-surface-container px-3 py-1 font-label text-label-sm text-on-surface-variant">
          <span className={`h-1.5 w-1.5 rounded-full ${a.dot}`} aria-hidden="true" />
          {kicker}
        </span>
        <h1 className="text-balance font-headline text-headline-lg text-on-surface">{title}</h1>
        {desc && <p className="max-w-3xl font-body text-body-md text-on-surface-variant tabular-nums">{desc}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ as: Tag = "section", className = "", children, ...rest }) {
  return (
    <Tag className={`${CARD} ${className}`} {...rest}>
      {children}
    </Tag>
  );
}

export function CardHead({ title, desc, id, aside, icon }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-outline-variant px-5 py-4">
      <div className="flex min-w-0 items-start gap-3">
        {icon && (
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md border border-outline-variant bg-surface-container-low text-primary" aria-hidden="true">
            <MIcon name={icon} size={18} />
          </span>
        )}
        <div className="min-w-0">
          <h2 id={id} className="font-headline text-headline-sm text-on-surface">{title}</h2>
          {desc && <p className="mt-1 font-body text-body-sm text-on-surface-variant tabular-nums">{desc}</p>}
        </div>
      </div>
      {aside && <div className="flex shrink-0 items-center gap-2">{aside}</div>}
    </div>
  );
}

export function FilterChip({ active, onClick, children, tone, count }) {
  const t = tone && tone !== "all" ? toneOf(tone) : null;
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-label text-label-md transition-colors duration-state-change ${
        active
          ? "border-primary/50 bg-primary-container text-on-primary-container"
          : "border-outline-variant bg-surface-container text-on-surface-variant hover:border-outline hover:text-on-surface"
      }`}
    >
      {t && <i className={`h-1.5 w-1.5 rounded-full ${t.dot}`} aria-hidden="true" />}
      {children}
      {count !== undefined && (
        <b className={`rounded-full px-1.5 font-label text-label-sm tabular-nums ${active ? "bg-primary/20 text-primary" : "bg-surface-container-high text-on-surface-variant"}`}>
          {count}
        </b>
      )}
    </button>
  );
}

export function SearchInput({ value, onChange, placeholder, ariaLabel, className = "" }) {
  return (
    <div className={`relative flex min-w-0 items-center ${className}`}>
      <MIcon name="search" size={16} className="pointer-events-none absolute right-3.5 text-on-surface-variant" />
      <input
        type="search"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className="w-full rounded-md border border-outline-variant bg-surface-container-low py-2 pl-3.5 pr-10 font-body text-body-sm text-on-surface transition-colors duration-state-change placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary md:w-72"
      />
    </div>
  );
}

export function SelectBox({ value, onChange, ariaLabel, children, className = "" }) {
  return (
    <select
      value={value}
      onChange={onChange}
      aria-label={ariaLabel}
      className={`rounded-md border border-outline-variant bg-surface-container-low px-3.5 py-2 font-body text-body-sm text-on-surface transition-colors duration-state-change focus:border-primary focus:ring-1 focus:ring-primary ${className}`}
    >
      {children}
    </select>
  );
}

export function Pager({ page, pageCount, onPage, summary }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-outline-variant px-5 py-3">
      <span className="font-body text-body-sm text-on-surface-variant tabular-nums">{summary}</span>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={page === 1}
          onClick={() => onPage(page - 1)}
          className="rounded-md border border-outline-variant bg-surface-container-low px-3 py-1.5 font-label text-label-md text-on-surface-variant transition-colors duration-state-change hover:text-on-surface disabled:cursor-not-allowed disabled:opacity-40"
        >
          قبلی
        </button>
        {Array.from({ length: pageCount }, (_, i) => i + 1).map((p) => (
          <button
            key={p}
            type="button"
            aria-label={`صفحه‌ی ${p}`}
            aria-current={p === page ? "page" : undefined}
            onClick={() => onPage(p)}
            className={`min-w-8 rounded-md border px-2.5 py-1.5 font-label text-label-md tabular-nums transition-colors duration-state-change ${
              p === page
                ? "border-primary/50 bg-primary-container text-on-primary-container"
                : "border-outline-variant bg-surface-container-low text-on-surface-variant hover:text-on-surface"
            }`}
          >
            {p.toLocaleString("fa-IR")}
          </button>
        ))}
        <button
          type="button"
          disabled={page === pageCount}
          onClick={() => onPage(page + 1)}
          className="rounded-md border border-outline-variant bg-surface-container-low px-3 py-1.5 font-label text-label-md text-on-surface-variant transition-colors duration-state-change hover:text-on-surface disabled:cursor-not-allowed disabled:opacity-40"
        >
          بعدی
        </button>
      </div>
    </div>
  );
}

export function Notice({ text, onClose, tone = "green" }) {
  if (!text) return null;
  const t = toneOf(tone);
  return (
    <div role="status" className={`flex items-center gap-2 rounded-md border px-4 py-2.5 font-body text-body-sm ${t.pill}`}>
      <MIcon name="check_circle" size={16} />
      <span className="flex-1">{text}</span>
      {onClose && (
        <button type="button" onClick={onClose} aria-label="بستن پیام" className="opacity-70 transition-opacity duration-state-change hover:opacity-100">
          <MIcon name="close" size={15} />
        </button>
      )}
    </div>
  );
}

export function EmptyState({ icon = "inbox", title, desc, action }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-outline-variant bg-surface-container-low/50 px-6 py-10 text-center">
      <MIcon name={icon} size={28} className="text-on-surface-variant" />
      <b className="font-headline text-headline-sm text-on-surface">{title}</b>
      {desc && <p className="max-w-md font-body text-body-sm text-on-surface-variant">{desc}</p>}
      {action}
    </div>
  );
}

export function MiniStat({ tone = "muted", icon, label, value }) {
  const t = toneOf(tone);
  return (
    <div className="flex items-center gap-3 rounded-lg border border-outline-variant bg-surface-container px-4 py-3">
      <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-md border ${t.border} ${t.bg} ${t.text}`} aria-hidden="true">
        <MIcon name={icon} size={19} />
      </span>
      <span className="min-w-0">
        <small className="block truncate font-body text-body-sm text-on-surface-variant">{label}</small>
        <b className="block font-headline text-headline-md text-on-surface tabular-nums">{value}</b>
      </span>
    </div>
  );
}

export function Field({ label, htmlFor, error, errorId, hint, full = false, children }) {
  return (
    <div className={`flex flex-col gap-1.5 ${full ? "sm:col-span-2" : ""}`}>
      <label htmlFor={htmlFor} className="font-label text-label-md text-on-surface">{label}</label>
      {children}
      {hint && <small className="font-body text-body-sm text-on-surface-variant">{hint}</small>}
      {error && (
        <span id={errorId} className="inline-flex items-center gap-1 font-body text-body-sm text-error">
          <MIcon name="error" size={14} /> {error}
        </span>
      )}
    </div>
  );
}

export const MODAL_FOOT = "mt-2 flex flex-wrap items-center justify-end gap-2 border-t border-outline-variant pt-4";
export const FORM_GRID = "grid grid-cols-1 gap-4 sm:grid-cols-2";

export const catIcon = (icon) =>
  ({ wrench: "build", sliders: "tune", fuel: "local_gas_station", shield: "shield", info: "info", car: "directions_car", log: "inbox" }[icon] || icon || "info");

// بازه‌ی تاریخ‌ها/اعداد فارسی در جدول‌ها
export const TH = "whitespace-nowrap px-4 py-3 text-right font-label text-label-md font-medium text-on-surface-variant";
export const TD = "px-4 py-3 align-middle font-body text-body-md text-on-surface";
