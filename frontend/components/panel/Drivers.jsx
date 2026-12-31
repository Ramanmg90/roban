"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Icon from "../Icon";
import { DRIVERS, DRIVER_COUNTS, fa } from "./data";
import { downloadCSV } from "./csv";
import { usePwa } from "../PwaProvider";
import PwaInstallButton from "./PwaInstallButton";
import PwaSheet from "./PwaSheet";
import PwaTabBar from "./PwaTabBar";

const FILTERS = [
  { id: "all", label: "همه" },
  { id: "green", label: "معتبر" },
  { id: "yellow", label: "نزدیک به تمدید" },
  { id: "red", label: "نیازمند بررسی" },
];
const WIDGETS = [
  { id: "green", label: "معتبر", icon: "check" },
  { id: "yellow", label: "نزدیک به تمدید", icon: "clock" },
  { id: "red", label: "نیازمند بررسی", icon: "alert" },
  { id: "all", label: "کل رانندگان", icon: "layers", total: true },
];
const SHIFTS = [
  { id: "all", label: "همه‌ی شیفت‌ها" },
  { id: "صبح", label: "صبح" },
  { id: "عصر", label: "عصر" },
  { id: "شب", label: "شب" },
];
const HINTS = {
  green: "گواهینامه‌ی این راننده معتبر است و می‌تواند در مأموریت‌های ناوگان فعال باشد.",
  yellow: "گواهینامه‌ی این راننده نزدیک به انقضاست؛ برای تمدید به او یادآوری کنید.",
  red: "وضعیت گواهینامه‌ی این راننده نیازمند بررسی است؛ تا مشخص‌شدن وضعیت، مأموریت جدید واگذار نشود.",
};
const PAGE_SIZE = 8;
const CSV_HEADERS = ["راننده", "خودرو", "اعتبار گواهینامه", "شیفت", "امتیاز", "وضعیت"];

function exportDrivers(drivers) {
  downloadCSV(
    "roban-drivers.csv",
    CSV_HEADERS,
    drivers.map((d) => [d.name, d.vehicle, d.license, d.shift, d.score, d.status])
  );
}

export default function Drivers() {
  const { online } = usePwa();
  const [tone, setTone] = useState("all");
  const [shift, setShift] = useState("all");
  const [query, setQuery] = useState("");
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [selectedId, setSelectedId] = useState(null);

  const q = query.trim().toLowerCase();
  const filtered = useMemo(() => {
    return DRIVERS.filter((d) => {
      if (tone !== "all" && d.tone !== tone) return false;
      if (shift !== "all" && d.shift !== shift) return false;
      if (!q) return true;
      return [d.name, d.vehicle, d.license, d.shift, d.status].join(" ").toLowerCase().includes(q);
    });
  }, [tone, shift, q]);

  const rows = filtered.slice(0, visible);
  const hasMore = visible < filtered.length;
  const selected = selectedId ? DRIVERS.find((d) => d.id === selectedId) : null;

  const pickTone = (id) => {
    setTone(id);
    setVisible(PAGE_SIZE);
  };
  const pickShift = (id) => {
    setShift(id);
    setVisible(PAGE_SIZE);
  };
  const onSearch = (event) => {
    setQuery(event.target.value);
    setVisible(PAGE_SIZE);
  };
  const clearSearch = () => {
    setQuery("");
    setVisible(PAGE_SIZE);
  };
  const reset = () => {
    setTone("all");
    setShift("all");
    setQuery("");
    setVisible(PAGE_SIZE);
  };

  return (
    <>
      <div className="pwa-app">
        <section className="pwa-hero" aria-labelledby="pwa-drivers-title">
          <div className="pwa-hero-top">
            <span className="pwa-kicker"><i aria-hidden="true" /> تیم رانندگان · اپلیکیشن روبان</span>
            <div className="pwa-hero-tools">
              <span className={`pwa-net${online ? "" : " off"}`} aria-live="polite">
                <i aria-hidden="true" />
                {online ? "آنلاین" : "آفلاین"}
              </span>
              <PwaInstallButton />
            </div>
          </div>

          <div className="pwa-hero-main">
            <div className="pwa-hero-copy">
              <h1 id="pwa-drivers-title">رانندگان</h1>
              <p>گواهینامه، شیفت و عملکرد رانندگان را پیگیری کنید تا هیچ مأموریتی بدون راننده‌ی مجاز نماند.</p>
            </div>
            <div className="pwa-hero-total" aria-label={`کل رانندگان ${fa(DRIVERS.length)} نفر`}>
              <span className="pwa-hero-total-ic" aria-hidden="true"><Icon name="user" size={24} /></span>
              <span>
                <small>کل رانندگان</small>
                <b>{fa(DRIVERS.length)}</b>
                <em>راننده‌ی فعال</em>
              </span>
            </div>
          </div>

          <div className="pwa-hero-foot">
            <span className="pwa-hero-note">
              <Icon name="spark" size={15} />
              حالت نمایشی؛ آماده‌ی نصب روی دستگاه شما
            </span>
            <div className="pwa-hero-actions">
              <button type="button" className="pwa-btn ghost" onClick={() => exportDrivers(filtered)} disabled={filtered.length === 0}>
                <Icon name="download" size={15} /> خروجی CSV
              </button>
            </div>
          </div>
        </section>

        <section className="pwa-widgets" aria-label="خلاصه‌ی وضعیت رانندگان">
          {WIDGETS.map((widget) => {
            const count = widget.total ? DRIVERS.length : DRIVER_COUNTS[widget.id] || 0;
            const ratio = DRIVERS.length ? Math.max(3, Math.round((count / DRIVERS.length) * 100)) : 0;
            return (
              <button
                key={widget.id}
                type="button"
                className={`pwa-widget${widget.total ? " pwa-widget-total" : ` tone-${widget.id}`}${tone === widget.id ? " on" : ""}`}
                aria-pressed={tone === widget.id}
                title={`فیلتر رانندگان ${widget.label}`}
                onClick={() => pickTone(widget.id)}
              >
                <span className="pwa-widget-ic" aria-hidden="true"><Icon name={widget.icon} size={18} /></span>
                <span className="pwa-widget-txt">
                  <small>{widget.label}</small>
                  <b>{fa(count)}</b>
                </span>
                <span className="pwa-widget-bar" aria-hidden="true"><i style={{ "--w": `${ratio}%` }} /></span>
              </button>
            );
          })}
        </section>

        <div className="pwa-toolbar">
          <div className="pwa-toolbar-row">
            <div className="pwa-chips" role="group" aria-label="فیلتر وضعیت گواهینامه">
              {FILTERS.map((filter) => (
                <button
                  key={filter.id}
                  type="button"
                  className={`pwa-chip${tone === filter.id ? " on" : ""}${filter.id !== "all" ? ` tone-${filter.id}` : ""}`}
                  aria-pressed={tone === filter.id}
                  onClick={() => pickTone(filter.id)}
                >
                  {filter.id !== "all" && <i aria-hidden="true" />}
                  {filter.label}
                  <b>{fa(filter.id === "all" ? DRIVERS.length : DRIVER_COUNTS[filter.id])}</b>
                </button>
              ))}
            </div>
            <div className="pwa-segments" role="group" aria-label="فیلتر شیفت">
              {SHIFTS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`pwa-segment${shift === item.id ? " on" : ""}`}
                  aria-pressed={shift === item.id}
                  onClick={() => pickShift(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
          <div className="pwa-search">
            <Icon name="search" size={17} />
            <input
              type="search"
              value={query}
              onChange={onSearch}
              placeholder="جست‌وجوی راننده، خودرو یا گواهینامه"
              aria-label="جست‌وجوی راننده"
            />
            {query && (
              <button type="button" className="pwa-search-clear" onClick={clearSearch} aria-label="پاک کردن جست‌وجو">
                <Icon name="close" size={14} />
              </button>
            )}
          </div>
        </div>

        <div className="pwa-result-head">
          <span>
            <b>{fa(filtered.length)}</b> راننده
            {tone !== "all" || shift !== "all" || query ? " با این فیلتر" : " در تیم"}
          </span>
          {tone !== "all" || shift !== "all" || query ? (
            <button type="button" className="pwa-linkbtn" onClick={reset}>
              <Icon name="refresh" size={14} /> پاک کردن فیلترها
            </button>
          ) : (
            <span>به‌روزرسانی: همین حالا</span>
          )}
        </div>

        {filtered.length === 0 ? (
          <div className="pwa-empty">
            <span className="pwa-empty-ic" aria-hidden="true"><Icon name="search" size={24} /></span>
            <b>راننده‌ای با این مشخصات پیدا نشد</b>
            <p>فیلتر وضعیت، شیفت یا عبارت جست‌وجو را تغییر دهید.</p>
            <button type="button" className="pwa-btn ghost" onClick={reset}>پاک کردن فیلترها</button>
          </div>
        ) : (
          <>
            <div className="pwa-grid">
              {rows.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  className={`pwa-card tone-${d.tone}`}
                  onClick={() => setSelectedId(d.id)}
                  aria-label={`مشاهده‌ی جزئیات ${d.name}`}
                >
                  <span className="pwa-card-top">
                    <span className="pwa-driver-av" aria-hidden="true">{d.name.slice(0, 1)}</span>
                    <span className="pwa-card-title">
                      <b>{d.name}</b>
                      <small>راننده · {d.id.replace("d", "#")}</small>
                    </span>
                    <span className="pwa-pill"><i aria-hidden="true" />{d.status}</span>
                  </span>

                  <span className="pwa-driver-vehicle">
                    <Icon name="car" size={15} />
                    <span>{d.vehicle}</span>
                    <span className="pwa-card-more">جزئیات <Icon name="arrow" size={13} /></span>
                  </span>

                  <span className="pwa-metrics">
                    <span className="pwa-metric">
                      <small>گواهینامه تا</small>
                      <b>{d.license}</b>
                      <em>سررسید</em>
                    </span>
                    <span className="pwa-metric">
                      <small>شیفت</small>
                      <b>{d.shift}</b>
                      <em>نوبت کاری</em>
                    </span>
                    <span className="pwa-metric">
                      <small>امتیاز</small>
                      <span className="pwa-score-row">
                        <span className="pwa-score" style={{ "--pct": `${d.score}%` }}>
                          <b>{fa(d.score)}</b>
                        </span>
                      </span>
                    </span>
                  </span>
                </button>
              ))}
            </div>

            <div className="pwa-list-foot">
              <span>نمایش {fa(rows.length)} از {fa(filtered.length)} راننده</span>
              {hasMore ? (
                <button
                  type="button"
                  className="pwa-more"
                  onClick={() => setVisible((value) => Math.min(value + PAGE_SIZE, filtered.length))}
                >
                  نمایش {fa(Math.min(PAGE_SIZE, filtered.length - rows.length))} راننده‌ی بیشتر
                  <Icon name="chevron" size={16} />
                </button>
              ) : (
                <span className="pwa-end"><Icon name="check" size={14} /> همه‌ی رانندگان نمایش داده شد</span>
              )}
            </div>
          </>
        )}
      </div>

      <PwaSheet
        open={Boolean(selected)}
        onClose={() => setSelectedId(null)}
        title={selected ? selected.name : "جزئیات راننده"}
        subtitle={selected ? `راننده · شیفت ${selected.shift}` : ""}
        labelledBy="pwa-driver-title"
      >
        {selected && (
          <>
            <div className={`pwa-sheet-hero tone-${selected.tone}`}>
              <span className="pwa-driver-av big" aria-hidden="true">{selected.name.slice(0, 1)}</span>
              <div>
                <span className="pwa-pill"><i aria-hidden="true" />{selected.status}</span>
                <b className="pwa-plate">کد راننده {selected.id.replace("d", "#")}</b>
              </div>
            </div>

            <div className="pwa-sheet-stats">
              <div className={selected.tone !== "green" ? "warn" : ""}>
                <small>گواهینامه تا</small>
                <b>{selected.license}</b>
                <em>تاریخ سررسید</em>
              </div>
              <div>
                <small>شیفت</small>
                <b>{selected.shift}</b>
                <em>نوبت کاری</em>
              </div>
              <div>
                <small>امتیاز عملکرد</small>
                <b>{fa(selected.score)}</b>
                <em>از ۱۰۰</em>
              </div>
              <div>
                <small>خودروی در اختیار</small>
                <b>{selected.vehicle}</b>
                <em>تخصیص فعلی</em>
              </div>
            </div>

            <div className="pwa-sheet-driver">
              <span className="pwa-avatar-sm" aria-hidden="true"><Icon name="car" size={15} /></span>
              <div>
                <small>خودروی این راننده</small>
                <b>{selected.vehicle}</b>
              </div>
              <Link href="/manager/vehicles" className="pwa-linkbtn" onClick={() => setSelectedId(null)}>
                خودروها <Icon name="arrow" size={13} />
              </Link>
            </div>

            <p className="pwa-sheet-hint">
              <Icon name="info" size={15} />
              {HINTS[selected.tone]}
            </p>

            <div className="pwa-sheet-foot">
              <button type="button" className="pwa-btn ghost" onClick={() => exportDrivers([selected])}>
                <Icon name="download" size={15} /> خروجی این راننده
              </button>
              <button type="button" className="pwa-btn primary" onClick={() => setSelectedId(null)}>بستن</button>
            </div>
          </>
        )}
      </PwaSheet>

      <PwaTabBar />
    </>
  );
}
