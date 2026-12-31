"use client";

import { useMemo, useState } from "react";
import Icon from "../Icon";
import { DRIVERS, DRIVER_COUNTS, fa } from "./data";
import { downloadCSV } from "./csv";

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
      <div className="pn-head">
        <div>
          <span className="pn-kicker"><i aria-hidden="true" /> تیم</span>
          <h1>رانندگان</h1>
          <p>گواهینامه، شیفت و عملکرد رانندگان را پیگیری کنید تا هیچ مأموریتی بدون راننده‌ی مجاز نماند.</p>
        </div>
        <div className="pn-actions">
          <button type="button" className="btn small line" onClick={exportCSV} disabled={filtered.length === 0}>
            <Icon name="download" size={16} /> خروجی CSV
          </button>
        </div>
      </div>

      <section className="pn-mini-stats" aria-label="خلاصه‌ی وضعیت رانندگان">
        <div className="pn-mini">
          <span className="pn-mini-ic tone-green" aria-hidden="true"><Icon name="user" size={18} /></span>
          <span><small>راننده‌ی معتبر</small><b>{fa(DRIVER_COUNTS.green)}</b></span>
        </div>
        <div className="pn-mini">
          <span className="pn-mini-ic tone-yellow" aria-hidden="true"><Icon name="clock" size={18} /></span>
          <span><small>نزدیک به تمدید</small><b>{fa(DRIVER_COUNTS.yellow)}</b></span>
        </div>
        <div className="pn-mini">
          <span className="pn-mini-ic tone-red" aria-hidden="true"><Icon name="alert" size={18} /></span>
          <span><small>نیازمند بررسی</small><b>{fa(DRIVER_COUNTS.red)}</b></span>
        </div>
        <div className="pn-mini">
          <span className="pn-mini-ic" aria-hidden="true"><Icon name="layers" size={18} /></span>
          <span><small>کل رانندگان</small><b>{fa(DRIVERS.length)}</b></span>
        </div>
      </section>

      <div className="pn-toolbar">
        <div className="pn-chips" role="group" aria-label="فیلتر وضعیت گواهینامه">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              className={`pn-chip${f.id !== "all" ? ` tone-${f.id}` : ""}${tone === f.id ? " on" : ""}`}
              aria-pressed={tone === f.id}
              onClick={() => pickTone(f.id)}
            >
              {f.id !== "all" && <i aria-hidden="true" />}
              {f.label}
              <b>{fa(f.id === "all" ? DRIVERS.length : DRIVER_COUNTS[f.id])}</b>
            </button>
          ))}
        </div>
        <div className="pn-tools">
          <div className="pn-select-wrap">
            <Icon name="clock" size={15} />
            <select className="pn-select" value={shift} onChange={(e) => { setShift(e.target.value); setPage(1); }} aria-label="فیلتر شیفت">
              {SHIFTS.map((s) => (
                <option key={s} value={s}>{s === "all" ? "همه‌ی شیفت‌ها" : `شیفت ${s}`}</option>
              ))}
            </select>
          </div>
          <div className="pn-search">
            <Icon name="search" size={16} />
            <input
              type="search"
              value={query}
              onChange={onSearch}
              placeholder="جست‌وجوی راننده، خودرو یا گواهینامه"
              aria-label="جست‌وجوی راننده"
            />
          </div>
        </div>
      </div>

      <div className="pn-table-wrap">
        {filtered.length === 0 ? (
          <div className="pn-empty">
            <span className="pn-empty-ic" aria-hidden="true"><Icon name="search" size={24} /></span>
            <b>راننده‌ای با این مشخصات پیدا نشد</b>
            <p>فیلتر وضعیت، شیفت یا عبارت جست‌وجو را تغییر دهید.</p>
            <button type="button" className="btn small line" onClick={reset}>پاک کردن فیلترها</button>
          </div>
        ) : (
          <>
            <div className="pn-table-scroll">
              <table className="pn-table">
                <thead>
                  <tr>
                    <th>راننده</th>
                    <th>خودرو</th>
                    <th>گواهینامه تا</th>
                    <th>شیفت</th>
                    <th>امتیاز</th>
                    <th>وضعیت</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((d) => (
                    <tr key={d.id}>
                      <td data-label="راننده" data-primary>
                        <div className={`pn-driver tone-${d.tone}`}>
                          <span className="pn-dr-av" aria-hidden="true">{d.name.slice(0, 1)}</span>
                          <div>
                            <b>{d.name}</b>
                            <small>{d.id.replace("d", "#")}</small>
                          </div>
                        </div>
                      </td>
                      <td data-label="خودرو">{d.vehicle}</td>
                      <td data-label="گواهینامه تا">
                        <b className="pn-time">{d.license}</b>
                      </td>
                      <td data-label="شیفت">
                        <span className="pn-shift">{d.shift}</span>
                      </td>
                      <td data-label="امتیاز">
                        <span className={`pn-fuel tone-${d.tone}`}>
                          <span className="pn-fuel-bar" aria-hidden="true"><i style={{ "--w": `${d.score}%` }} /></span>
                          <b>{fa(d.score)}</b>
                        </span>
                      </td>
                      <td data-label="وضعیت">
                        <span className={`pn-pill tone-${d.tone}`}><i aria-hidden="true" />{d.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="pn-pager">
              <span>نمایش {fa(start + 1)} تا {fa(Math.min(start + PAGE_SIZE, filtered.length))} از {fa(filtered.length)} راننده</span>
              <div className="pn-pager-btns">
                <button type="button" className="pn-pg pn-pg-txt" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>قبلی</button>
                {Array.from({ length: pageCount }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    type="button"
                    className={`pn-pg${p === currentPage ? " on" : ""}`}
                    aria-label={`صفحه‌ی ${fa(p)}`}
                    aria-current={p === currentPage ? "page" : undefined}
                    onClick={() => setPage(p)}
                  >
                    {fa(p)}
                  </button>
                ))}
                <button type="button" className="pn-pg pn-pg-txt" disabled={currentPage === pageCount} onClick={() => setPage(currentPage + 1)}>بعدی</button>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}
