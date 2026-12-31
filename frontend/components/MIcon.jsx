// آیکون Material Symbols (فونت محلی)؛ اندازه با استایل درون‌خطی تنظیم می‌شود تا مستقل از وزن CSS باشد.
export default function MIcon({ name, size = 18, className = "", style }) {
  return (
    <span
      className={`material-symbols-outlined shrink-0 ${className}`}
      style={{ fontSize: `${size}px`, width: `${size}px`, height: `${size}px`, ...style }}
      aria-hidden="true"
    >
      {name}
    </span>
  );
}
