"use client";

import { useState } from "react";
import MIcon from "../MIcon";
import { FLEET_COUNTS, FLEET_TOTAL, VEHICLES, fa } from "./data";
import { downloadCSV } from "./csv";
import { BTN_SECONDARY_SM, Card, EmptyState, FilterChip, PageHeader, Pager, Pill, SearchInput, TD, TH, toneOf } from "./ui";

const FILTERS = [
  { id: "all", label: "همه" },
  { id: "green", label: "آماده" },
  { id: "yellow", label: "در مأموریت" },
  { id: "orange", label: "نیاز به سرویس" },
  { id: "red", label: "هشدار" },
];
const PAGE_SIZE = 8;

export default function Vehicles() {
  const [tone, setTone] = useState("all");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const q = query.trim().toLowerCase();
  const filtered = VEHICLES.filter((v) => {
    if (tone !== "all" && v.tone !== tone) return false;
    if (!q) return true;
    return v.name.toLowerCase().includes(q) || v.driver.toLowerCase().includes(q) || v.plate.toLowerCase().includes(q);
  });
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const start = (currentPage - 1) * PAGE_SIZE;
  const rows = filtered.slice(start, start + PAGE_SIZE);

  const pickTone = (id) => { setTone(id); setPage(1); };
  const onSearch = (e) => { setQuery(e.target.value); setPage(1); };
  const reset = () => { setTone("all"); setQuery(""); setPage(1); };

  const exportCSV = () => {
    downloadCSV(
      "roban-vehicles.csv",
      ["نام خودرو", "نوع", "پلاک", "راننده", "وضعیت", "کیلومتر", "سوخت (درصد)", "سررسید سرویس (کیلومتر)"],
      filtered.map((v) => [v.name, v.type, v.plate, v.driver, v.status, v.km, v.fuel, v.serviceLeft])
    );
  };

  return (
    <>
      <PageHeader
        kicker="ناوگان"
        title="خودروها"
        desc={`پرونده‌ی ${fa(FLEET_TOTAL)} خودرو؛ وضعیت، راننده، کیلومتر و سوخت هر خودرو را یک‌جا ببینید.`}
        actions={
          <button type="button" className={BTN_SECONDARY_SM} onClick={exportCSV} disabled={filtered.length === 0}>
            <MIcon name="download" size={16} /> خروجی CSV
          </button>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="فیلتر وضعیت خودروها">
          {FILTERS.map((f) => (
            <FilterChip
              key={f.id}
              active={tone === f.id}
              tone={f.id === "all" ? undefined : f.id}
              count={fa(f.id === "all" ? FLEET_TOTAL : FLEET_COUNTS[f.id])}
              onClick={() => pickTone(f.id)}
            >
              {f.label}
            </FilterChip>
          ))}
        </div>
        <SearchInput
          value={query}
          onChange={onSearch}
          placeholder="جست‌وجوی خودرو، راننده یا پلاک"
          ariaLabel="جست‌وجوی خودرو"
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon="search"
          title="خودرویی با این مشخصات پیدا نشد"
          desc="فیلتر وضعیت یا عبارت جست‌وجو را تغییر دهید."
          action={<button type="button" className={BTN_SECONDARY_SM} onClick={reset}>پاک کردن فیلترها</button>}
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-right">
              <thead className="border-b border-outline-variant bg-surface-container-low">
                <tr>
                  <th className={TH}>خودرو</th>
                  <th className={TH}>راننده</th>
                  <th className={TH}>وضعیت</th>
                  <th className={TH}>کیلومتر</th>
                  <th className={TH}>سوخت</th>
                  <th className={TH}>سررسید سرویس</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/70">
                {rows.map((v) => {
                  const vt = toneOf(v.tone);
                  const fuelTone = v.fuel >= 50 ? "green" : v.fuel >= 25 ? "yellow" : "red";
                  const ft = toneOf(fuelTone);
                  return (
                    <tr key={v.id} className="transition-colors duration-state-change hover:bg-surface-container-high/40">
                      <td className={TD}>
                        <div className="flex items-center gap-3">
                          <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-md border ${vt.border} ${vt.bg} ${vt.text}`} aria-hidden="true">
                            <MIcon name="directions_car" size={18} />
                          </span>
                          <div className="min-w-0">
                            <b className="block whitespace-nowrap font-label text-label-lg text-on-surface">{v.name}</b>
                            <small className="block whitespace-nowrap font-body text-body-sm text-on-surface-variant tabular-nums">{v.type} · {v.plate}</small>
                          </div>
                        </div>
                      </td>
                      <td className={`${TD} whitespace-nowrap`}>{v.driver}</td>
                      <td className={TD}><Pill tone={v.tone} dot>{v.status}</Pill></td>
                      <td className={`${TD} whitespace-nowrap tabular-nums`}>
                        {fa(v.km)} <small className="font-body text-body-sm text-on-surface-variant">کیلومتر</small>
                      </td>
                      <td className={TD}>
                        <span className="flex min-w-[110px] items-center gap-2">
                          <span className="block h-1.5 flex-1 overflow-hidden rounded-full bg-surface-container-high" aria-hidden="true">
                            <i className={`block h-full rounded-full ${ft.bar}`} style={{ width: `${v.fuel}%` }} />
                          </span>
                          <b className={`shrink-0 font-mono text-mono-sm tabular-nums ${ft.text}`}>{fa(v.fuel)}٪</b>
                        </span>
                      </td>
                      <td className={`${TD} whitespace-nowrap tabular-nums`}>
                        <span className={v.serviceLeft <= 600 ? "font-label text-label-md text-warning" : ""}>
                          {fa(v.serviceLeft)} <small className="font-body text-body-sm text-on-surface-variant">کیلومتر</small>
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Pager
            page={currentPage}
            pageCount={pageCount}
            onPage={setPage}
            summary={`نمایش ${fa(start + 1)} تا ${fa(Math.min(start + PAGE_SIZE, filtered.length))} از ${fa(filtered.length)} خودرو`}
          />
        </Card>
      )}
    </>
  );
}
