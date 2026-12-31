"use client";

import { useState } from "react";
import Icon from "../Icon";
import { FLEET_COUNTS, FLEET_TOTAL, VEHICLES, fa } from "./data";
import { downloadCSV } from "./csv";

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
      <div className="pn-head">
        <div>
          <span className="pn-kicker"><i aria-hidden="true" /> ناوگان</span>
          <h1>خودروها</h1>
          <p>پرونده‌ی {fa(FLEET_TOTAL)} خودرو؛ وضعیت، راننده، کیلومتر و سوخت هر خودرو را یک‌جا ببینید.</p>
        </div>
        <div className="pn-actions">
          <button type="button" className="btn small line" onClick={exportCSV} disabled={filtered.length === 0}>
            <Icon name="download" size={16} /> خروجی CSV
          </button>
        </div>
      </div>

      <div className="pn-toolbar">
        <div className="pn-chips" role="group" aria-label="فیلتر وضعیت خودروها">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              className={`pn-chip${tone === f.id ? " on" : ""}${f.id !== "all" ? ` tone-${f.id}` : ""}`}
              aria-pressed={tone === f.id}
              onClick={() => pickTone(f.id)}
            >
              {f.id !== "all" && <i aria-hidden="true" />}
              {f.label}
              <b>{fa(f.id === "all" ? FLEET_TOTAL : FLEET_COUNTS[f.id])}</b>
            </button>
          ))}
        </div>
        <div className="pn-search">
          <Icon name="search" size={16} />
          <input
            type="search"
            value={query}
            onChange={onSearch}
            placeholder="جست‌وجوی خودرو، راننده یا پلاک"
            aria-label="جست‌وجوی خودرو"
          />
        </div>
      </div>

      <div className="pn-table-wrap">
        {filtered.length === 0 ? (
          <div className="pn-empty">
            <span className="pn-empty-ic" aria-hidden="true"><Icon name="search" size={24} /></span>
            <b>خودرویی با این مشخصات پیدا نشد</b>
            <p>فیلتر وضعیت یا عبارت جست‌وجو را تغییر دهید.</p>
            <button type="button" className="btn small line" onClick={reset}>پاک کردن فیلترها</button>
          </div>
        ) : (
          <>
            <div className="pn-table-scroll">
              <table className="pn-table">
                <thead>
                  <tr>
                    <th>خودرو</th>
                    <th>راننده</th>
                    <th>وضعیت</th>
                    <th>کیلومتر</th>
                    <th>سوخت</th>
                    <th>سررسید سرویس</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((v) => {
                    const fuelTone = v.fuel >= 50 ? "green" : v.fuel >= 25 ? "yellow" : "red";
                    return (
                      <tr key={v.id}>
                        <td data-label="خودرو" data-primary>
                          <div className={`pn-car tone-${v.tone}`}>
                            <span className="pn-car-ic" aria-hidden="true"><Icon name="car" size={17} /></span>
                            <div>
                              <b>{v.name}</b>
                              <small>{v.type} · {v.plate}</small>
                            </div>
                          </div>
                        </td>
                        <td data-label="راننده">{v.driver}</td>
                        <td data-label="وضعیت"><span className={`pn-pill tone-${v.tone}`}><i aria-hidden="true" />{v.status}</span></td>
                        <td data-label="کیلومتر">{fa(v.km)} <small className="pn-unit">کیلومتر</small></td>
                        <td data-label="سوخت">
                          <span className={`pn-fuel tone-${fuelTone}`}>
                            <span className="pn-fuel-bar" aria-hidden="true"><i style={{ "--w": `${v.fuel}%` }} /></span>
                            <b>{fa(v.fuel)}٪</b>
                          </span>
                        </td>
                        <td data-label="سررسید سرویس">
                          <span className={v.serviceLeft <= 600 ? "pn-soon" : ""}>
                            {fa(v.serviceLeft)} <small className="pn-unit">کیلومتر</small>
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="pn-pager">
              <span>نمایش {fa(start + 1)} تا {fa(Math.min(start + PAGE_SIZE, filtered.length))} از {fa(filtered.length)} خودرو</span>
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
