"use client";

import { useMemo, useState } from "react";
import Icon from "../Icon";
import { usePanel } from "./PanelStore";
import { AUDIT_KINDS, fa } from "./data";
import { downloadCSV } from "./csv";

const KIND_IDS = ["org", "account", "session"];

// گزارش فعالیت مدیر کل: فقط اقدام‌های سطح پلتفرم روی سازمان‌ها، حساب‌های مدیران و ورودها.
export default function Audit() {
  const { audit } = usePanel();
  const [kindFilter, setKindFilter] = useState("all");
  const [query, setQuery] = useState("");

  const events = useMemo(() => audit.filter((a) => AUDIT_KINDS[a.kind]), [audit]);

  const counts = useMemo(() => {
    const base = { all: events.length };
    for (const k of KIND_IDS) base[k] = events.filter((a) => a.kind === k).length;
    return base;
  }, [events]);

  const q = query.trim().toLowerCase();
  const visible = useMemo(() => events.filter((a) => {
    if (kindFilter !== "all" && a.kind !== kindFilter) return false;
    if (!q) return true;
    return [a.action, a.target, AUDIT_KINDS[a.kind]?.label || "", a.time].join(" ").toLowerCase().includes(q);
  }), [events, kindFilter, q]);

  const resetFilters = () => {
    setKindFilter("all");
    setQuery("");
  };

  const exportCSV = () => {
    downloadCSV(
      "roban-platform-audit.csv",
      ["زمان", "دسته", "اقدام", "مورد"],
      visible.map((a) => [a.time, AUDIT_KINDS[a.kind]?.label || a.kind, a.action, a.target])
    );
  };

  return (
    <>
      <div className="pn-head">
        <div>
          <span className="pn-kicker"><i aria-hidden="true" /> مدیریت سامانه</span>
          <h1>گزارش فعالیت</h1>
          <p>همه‌ی اقدام‌های مدیر کل روی سازمان‌ها، حساب‌های مدیرانشان و ورودها این‌جا ثبت می‌شود؛ برای پیگیری و حسابرسی از فیلترها استفاده کنید.</p>
        </div>
        <div className="pn-actions">
          <button type="button" className="btn small line" onClick={exportCSV} disabled={visible.length === 0}>
            <Icon name="download" size={16} /> خروجی CSV
          </button>
        </div>
      </div>

      <div className="pn-toolbar">
        <div className="pn-chips" role="group" aria-label="فیلتر دسته‌بندی رویداد">
          {["all", ...KIND_IDS].map((id) => (
            <button
              key={id}
              type="button"
              className={`pn-chip${kindFilter === id ? " on" : ""}${id !== "all" ? ` tone-${AUDIT_KINDS[id].tone}` : ""}`}
              aria-pressed={kindFilter === id}
              onClick={() => setKindFilter(id)}
            >
              {id !== "all" && <i aria-hidden="true" />}
              {id === "all" ? "همه" : AUDIT_KINDS[id].label}
              <b>{fa(counts[id])}</b>
            </button>
          ))}
        </div>
        <div className="pn-tools">
          <span className="pn-toolbar-note">
            <Icon name="info" size={15} /> {fa(visible.length)} رویداد نمایش داده می‌شود
          </span>
          <div className="pn-search">
            <Icon name="search" size={16} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جست‌وجوی اقدام، مورد یا دسته"
              aria-label="جست‌وجوی گزارش فعالیت"
            />
          </div>
        </div>
      </div>

      <div className="pn-table-wrap">
        {visible.length === 0 ? (
          <div className="pn-empty">
            <span className="pn-empty-ic" aria-hidden="true"><Icon name="search" size={24} /></span>
            <b>رویدادی با این مشخصات پیدا نشد</b>
            <p>فیلتر دسته یا عبارت جست‌وجو را تغییر دهید.</p>
            <button type="button" className="btn small line" onClick={resetFilters}>پاک کردن فیلترها</button>
          </div>
        ) : (
          <div className="pn-table-scroll">
            <table className="pn-table pn-table-audit">
              <thead>
                <tr>
                  <th>زمان</th>
                  <th>دسته</th>
                  <th>اقدام</th>
                  <th>مورد</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((a) => {
                  const kind = AUDIT_KINDS[a.kind] || { label: "—", tone: "muted" };
                  return (
                    <tr key={a.id}>
                      <td data-label="زمان" data-nowrap>
                        <b className="pn-time">{a.time}</b>
                      </td>
                      <td data-label="دسته">
                        <span className={`pn-pill tone-${kind.tone}`}>
                          <i aria-hidden="true" />{kind.label}
                        </span>
                      </td>
                      <td data-label="اقدام">
                        <span className={`pn-pill tone-${a.tone || "muted"}`}>
                          <i aria-hidden="true" />{a.action}
                        </span>
                      </td>
                      <td data-label="مورد" data-primary>
                        <span className="pn-audit-target">{a.target}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
