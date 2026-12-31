"use client";

import { useMemo, useState } from "react";
import MIcon from "../MIcon";
import { DRIVERS, DRIVER_COUNTS, fa } from "./data";
import { downloadCSV } from "./csv";
import {
  BTN_SECONDARY_SM, Card, EmptyState, FilterChip, MiniStat, PageHeader, Pager, Pill, SearchInput,
  SelectBox, TD, TH, toneOf,
} from "./ui";

const FILTERS = [
  { id: "all", label: "همه" },
  { id: "green", label: "معتبر" },
  { id: "yellow", label: "نزدیک به تمدید" },
  { id: "red", label: "نیازمند بررسی" },
];
const SHIFTS = ["all", "صبح", "عصر", "شب"];
const PAGE_SIZE = 8;

export default function Drivers() {
  const [tone, setTone] = useState("all");
  const [shift, setShift] = useState("all");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const q = query.trim().toLowerCase();
  const filtered = useMemo(() => {
    return DRIVERS.filter((d) => {
      if (tone !== "all" && d.tone !== tone) return false;
      if (shift !== "all" && d.shift !== shift) return false;
      if (!q) return true;
      return [d.name, d.vehicle, d.license, d.shift, d.status].join(" ").toLowerCase().includes(q);
    });
  }, [tone, shift, q]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const start = (currentPage - 1) * PAGE_SIZE;
  const rows = filtered.slice(start, start + PAGE_SIZE);

  const pickTone = (id) => {
    setTone(id);
    setPage(1);
  };
  const onSearch = (e) => {
    setQuery(e.target.value);
    setPage(1);
  };
  const reset = () => {
    setTone("all");
    setShift("all");
    setQuery("");
    setPage(1);
  };

  const exportCSV = () => {
    downloadCSV(
      "roban-drivers.csv",
      ["راننده", "خودرو", "اعتبار گواهینامه", "شیفت", "امتیاز", "وضعیت"],
      filtered.map((d) => [d.name, d.vehicle, d.license, d.shift, d.score, d.status])
    );
  };

  return (
    <>
      <PageHeader
        kicker="تیم"
        accent="yellow"
        title="رانندگان"
        desc="گواهینامه، شیفت و عملکرد رانندگان را پیگیری کنید تا هیچ مأموریتی بدون راننده‌ی مجاز نماند."
        actions={
          <button type="button" className={BTN_SECONDARY_SM} onClick={exportCSV} disabled={filtered.length === 0}>
            <MIcon name="download" size={16} /> خروجی CSV
          </button>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="خلاصه‌ی وضعیت رانندگان">
        <MiniStat tone="green" icon="person" label="راننده‌ی معتبر" value={fa(DRIVER_COUNTS.green)} />
        <MiniStat tone="yellow" icon="schedule" label="نزدیک به تمدید" value={fa(DRIVER_COUNTS.yellow)} />
        <MiniStat tone="red" icon="warning" label="نیازمند بررسی" value={fa(DRIVER_COUNTS.red)} />
        <MiniStat tone="muted" icon="group" label="کل رانندگان" value={fa(DRIVERS.length)} />
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="فیلتر وضعیت گواهینامه">
          {FILTERS.map((f) => (
            <FilterChip
              key={f.id}
              active={tone === f.id}
              tone={f.id === "all" ? undefined : f.id}
              count={fa(f.id === "all" ? DRIVERS.length : DRIVER_COUNTS[f.id])}
              onClick={() => pickTone(f.id)}
            >
              {f.label}
            </FilterChip>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative inline-flex items-center">
            <MIcon name="schedule" size={15} className="pointer-events-none absolute right-3 text-on-surface-variant" />
            <SelectBox
              value={shift}
              onChange={(e) => { setShift(e.target.value); setPage(1); }}
              ariaLabel="فیلتر شیفت"
              className="appearance-none pr-9"
            >
              {SHIFTS.map((s) => (
                <option key={s} value={s}>{s === "all" ? "همه‌ی شیفت‌ها" : `شیفت ${s}`}</option>
              ))}
            </SelectBox>
          </div>
          <SearchInput
            value={query}
            onChange={onSearch}
            placeholder="جست‌وجوی راننده، خودرو یا گواهینامه"
            ariaLabel="جست‌وجوی راننده"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon="search"
          title="راننده‌ای با این مشخصات پیدا نشد"
          desc="فیلتر وضعیت، شیفت یا عبارت جست‌وجو را تغییر دهید."
          action={<button type="button" className={BTN_SECONDARY_SM} onClick={reset}>پاک کردن فیلترها</button>}
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-right">
              <thead className="border-b border-outline-variant bg-surface-container-low">
                <tr>
                  <th className={TH}>راننده</th>
                  <th className={TH}>خودرو</th>
                  <th className={TH}>گواهینامه تا</th>
                  <th className={TH}>شیفت</th>
                  <th className={TH}>امتیاز</th>
                  <th className={TH}>وضعیت</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/70">
                {rows.map((d) => {
                  const t = toneOf(d.tone);
                  return (
                    <tr key={d.id} className="transition-colors duration-state-change hover:bg-surface-container-high/40">
                      <td className={TD}>
                        <div className="flex items-center gap-3">
                          <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border font-label text-label-md ${t.border} ${t.bg} ${t.text}`} aria-hidden="true">
                            {d.name.slice(0, 1)}
                          </span>
                          <div className="min-w-0">
                            <b className="block whitespace-nowrap font-label text-label-lg text-on-surface">{d.name}</b>
                            <small className="block font-mono text-mono-sm text-on-surface-variant tabular-nums">{d.id.replace("d", "#")}</small>
                          </div>
                        </div>
                      </td>
                      <td className={`${TD} whitespace-nowrap`}>{d.vehicle}</td>
                      <td className={`${TD} whitespace-nowrap font-mono text-mono-sm tabular-nums`}>{d.license}</td>
                      <td className={TD}>
                        <span className="inline-flex items-center gap-1.5 rounded-md border border-outline-variant bg-surface-container-low px-2.5 py-1 font-label text-label-md text-on-surface">
                          <MIcon name="schedule" size={14} className="text-on-surface-variant" />
                          {d.shift}
                        </span>
                      </td>
                      <td className={TD}>
                        <span className="flex min-w-[120px] items-center gap-2">
                          <span className="block h-1.5 flex-1 overflow-hidden rounded-full bg-surface-container-high" aria-hidden="true">
                            <i className={`block h-full rounded-full ${t.bar}`} style={{ width: `${d.score}%` }} />
                          </span>
                          <b className="shrink-0 font-mono text-mono-sm text-on-surface tabular-nums">{fa(d.score)}</b>
                        </span>
                      </td>
                      <td className={TD}><Pill tone={d.tone} dot>{d.status}</Pill></td>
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
            summary={`نمایش ${fa(start + 1)} تا ${fa(Math.min(start + PAGE_SIZE, filtered.length))} از ${fa(filtered.length)} راننده`}
          />
        </Card>
      )}
    </>
  );
}
