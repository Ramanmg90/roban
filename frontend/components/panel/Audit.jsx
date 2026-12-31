"use client";

import { useMemo, useState } from "react";
import MIcon from "../MIcon";
import { usePanel } from "./PanelStore";
import { AUDIT_KINDS, fa } from "./data";
import { downloadCSV } from "./csv";
import { BTN_SECONDARY_SM, Card, EmptyState, FilterChip, PageHeader, Pill, SearchInput, TD, TH } from "./ui";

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
      <PageHeader
        kicker="مدیریت سامانه"
        accent="yellow"
        title="گزارش فعالیت"
        desc="همه‌ی اقدام‌های مدیر کل روی سازمان‌ها، حساب‌های مدیرانشان و ورودها این‌جا ثبت می‌شود؛ برای پیگیری و حسابرسی از فیلترها استفاده کنید."
        actions={
          <button type="button" className={BTN_SECONDARY_SM} onClick={exportCSV} disabled={visible.length === 0}>
            <MIcon name="download" size={16} /> خروجی CSV
          </button>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="فیلتر دسته‌بندی رویداد">
          {["all", ...KIND_IDS].map((id) => (
            <FilterChip
              key={id}
              active={kindFilter === id}
              tone={id === "all" ? undefined : AUDIT_KINDS[id].tone}
              count={fa(counts[id])}
              onClick={() => setKindFilter(id)}
            >
              {id === "all" ? "همه" : AUDIT_KINDS[id].label}
            </FilterChip>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="hidden items-center gap-1.5 font-body text-body-sm text-on-surface-variant tabular-nums lg:inline-flex">
            <MIcon name="info" size={15} /> {fa(visible.length)} رویداد نمایش داده می‌شود
          </span>
          <SearchInput
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جست‌وجوی اقدام، مورد یا دسته"
            ariaLabel="جست‌وجوی گزارش فعالیت"
          />
        </div>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon="search"
          title="رویدادی با این مشخصات پیدا نشد"
          desc="فیلتر دسته یا عبارت جست‌وجو را تغییر دهید."
          action={<button type="button" className={BTN_SECONDARY_SM} onClick={resetFilters}>پاک کردن فیلترها</button>}
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-right">
              <thead className="border-b border-outline-variant bg-surface-container-low">
                <tr>
                  <th className={TH}>زمان</th>
                  <th className={TH}>دسته</th>
                  <th className={TH}>اقدام</th>
                  <th className={TH}>مورد</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/70">
                {visible.map((a) => {
                  const kind = AUDIT_KINDS[a.kind] || { label: "—", tone: "muted" };
                  return (
                    <tr key={a.id} className="transition-colors duration-state-change hover:bg-surface-container-high/40">
                      <td className={`${TD} whitespace-nowrap`}>
                        <span className="inline-flex items-center gap-1.5 font-mono text-mono-sm text-on-surface tabular-nums">
                          <MIcon name="schedule" size={14} className="text-on-surface-variant" />
                          {a.time}
                        </span>
                      </td>
                      <td className={TD}>
                        <Pill tone={kind.tone} dot>{kind.label}</Pill>
                      </td>
                      <td className={TD}>
                        <Pill tone={a.tone || "muted"}>{a.action}</Pill>
                      </td>
                      <td className={`${TD} text-on-surface-variant`}>{a.target}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </>
  );
}
