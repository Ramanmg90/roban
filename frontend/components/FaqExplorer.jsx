"use client";
import { useMemo, useState } from "react";
import Icon from "./Icon";
import { FAQ_CATEGORIES, FAQ_ITEMS, fmtNum, pad2 } from "./site";

const normalize = (value) => value
  .replace(/[يى]/g, "ی")
  .replace(/ك/g, "ک")
  .replace(/[\u064B-\u065F\u0670]/g, "")
  .toLowerCase()
  .trim();

export default function FaqExplorer() {
  const [cat, setCat] = useState("همه");
  const [query, setQuery] = useState("");

  const counts = useMemo(() => {
    const map = { "همه": FAQ_ITEMS.length };
    FAQ_CATEGORIES.slice(1).forEach((category) => {
      map[category] = FAQ_ITEMS.filter((item) => item.cat === category).length;
    });
    return map;
  }, []);

  const filtered = useMemo(() => {
    const q = normalize(query);
    return FAQ_ITEMS.filter((item) => {
      if (cat !== "همه" && item.cat !== cat) return false;
      if (!q) return true;
      return normalize(`${item.q} ${item.a} ${item.cat}`).includes(q);
    });
  }, [cat, query]);

  const reset = () => {
    setQuery("");
    setCat("همه");
  };

  return (
    <div className="faq-explorer">
      <div className="faq-tools">
        <div className="faq-search">
          <Icon name="search" size={19} />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="جستجو در پرسش‌ها؛ مثلاً لایسنس، نصب، موبایل…"
            aria-label="جستجو در پرسش‌های پرتکرار"
          />
          {query && (
            <button type="button" className="faq-search-clear" onClick={() => setQuery("")} aria-label="پاک کردن جستجو">
              <Icon name="close" size={16} />
            </button>
          )}
        </div>
        <div className="faq-chips" role="group" aria-label="دسته‌بندی پرسش‌ها">
          {FAQ_CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              className="faq-chip"
              aria-pressed={cat === category}
              onClick={() => setCat(category)}
            >
              {category}
              <span>{fmtNum(counts[category])}</span>
            </button>
          ))}
        </div>
        <p className="faq-result-count" role="status" aria-live="polite">
          {filtered.length > 0
            ? `${fmtNum(filtered.length)} پرسش نمایش داده می‌شود`
            : "پرسشی با این عبارت پیدا نشد"}
        </p>
      </div>

      {filtered.length > 0 ? (
        <div className="faq faq-list">
          {filtered.map((item, index) => (
            <details key={`${item.cat}-${item.q}`}>
              <summary>
                <span className="faq-no">{pad2(index + 1)}</span>
                <span className="faq-q">
                  {item.q}
                  <small className="faq-cat">{item.cat}</small>
                </span>
              </summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      ) : (
        <div className="faq-empty">
          <span><Icon name="search" size={24} /></span>
          <h3>پرسشی با این عبارت پیدا نشد</h3>
          <p>عبارت دیگری را امتحان کنید یا از طریق کارت تماس، مستقیم از تیم روبان بپرسید.</p>
          <button type="button" className="btn line small" onClick={reset}>
            پاک کردن فیلترها
          </button>
        </div>
      )}
    </div>
  );
}
