"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Icon from "../Icon";
import { FLEET_COUNTS, FLEET_TOTAL, VEHICLES, fa } from "./data";
import { downloadCSV } from "./csv";
import { usePwa } from "../PwaProvider";
import PwaInstallButton from "./PwaInstallButton";
import PwaSheet from "./PwaSheet";
import PwaTabBar from "./PwaTabBar";

const FILTERS = [
  { id: "all", label: "همه" },
  { id: "green", label: "آماده" },
  { id: "yellow", label: "در مأموریت" },
  { id: "orange", label: "نیاز به سرویس" },
  { id: "red", label: "هشدار" },
];
const WIDGETS = [
  { id: "green", label: "آماده", icon: "check" },
  { id: "yellow", label: "در مأموریت", icon: "route" },
  { id: "orange", label: "نیاز به سرویس", icon: "wrench" },
  { id: "red", label: "هشدار", icon: "alert" },
];
const HINTS = {
  green: "این خودرو آماده‌ی تخصیص به مأموریت بعدی است.",
  yellow: "این خودرو هم‌اکنون در حال انجام مأموریت است.",
  orange: "سرویس دوره‌ای این خودرو نزدیک است؛ برای هماهنگی به بخش نگهداری سر بزنید.",
  red: "این خودرو هشدار فعال دارد و به بررسی فوری نیاز دارد.",
};
const PAGE_SIZE = 8;
const CSV_HEADERS = ["نام خودرو", "نوع", "پلاک", "راننده", "وضعیت", "کیلومتر", "سوخت (درصد)", "سررسید سرویس (کیلومتر)"];

function exportVehicles(vehicles) {
  downloadCSV(
    "roban-vehicles.csv",
    CSV_HEADERS,
    vehicles.map((v) => [v.name, v.type, v.plate, v.driver, v.status, v.km, v.fuel, v.serviceLeft])
  );
}

export default function Vehicles() {
  const { online } = usePwa();
  const [tone, setTone] = useState("all");
  const [query, setQuery] = useState("");
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [selectedId, setSelectedId] = useState(null);

  const q = query.trim().toLowerCase();
  const filtered = useMemo(() => {
    return VEHICLES.filter((v) => {
      if (tone !== "all" && v.tone !== tone) return false;
      if (!q) return true;
      return [v.name, v.driver, v.plate, v.type, v.status].join(" ").toLowerCase().includes(q);
    });
  }, [tone, q]);

  const rows = filtered.slice(0, visible);
  const hasMore = visible < filtered.length;
  const selected = selectedId ? VEHICLES.find((v) => v.id === selectedId) : null;
  const fuelTone = selected ? (selected.fuel >= 50 ? "green" : selected.fuel >= 25 ? "yellow" : "red") : "green";

  const pickTone = (id) => {
    setTone(id);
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
    setQuery("");
    setVisible(PAGE_SIZE);
  };

  return (
    <>
      <div className="pwa-app">
        <section className="pwa-hero" aria-labelledby="pwa-vehicles-title">
          <div className="pwa-hero-top">
            <span className="pwa-kicker"><i aria-hidden="true" /> ناوگان · اپلیکیشن روبان</span>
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
              <h1 id="pwa-vehicles-title">خودروها</h1>
              <p>پرونده‌ی {fa(FLEET_TOTAL)} خودرو؛ وضعیت، راننده، کیلومتر و سوخت هر خودرو را در یک نگاه ببینید.</p>
            </div>
            <div className="pwa-hero-total" aria-label={`کل خودروها ${fa(FLEET_TOTAL)} دستگاه`}>
              <span className="pwa-hero-total-ic" aria-hidden="true"><Icon name="car" size={24} /></span>
              <span>
                <small>کل ناوگان</small>
                <b>{fa(FLEET_TOTAL)}</b>
                <em>دستگاه فعال</em>
              </span>
            </div>
          </div>

          <div className="pwa-hero-foot">
            <span className="pwa-hero-note">
              <Icon name="spark" size={15} />
              حالت نمایشی؛ آماده‌ی نصب روی دستگاه شما
            </span>
            <div className="pwa-hero-actions">
              <button type="button" className="pwa-btn ghost" onClick={() => exportVehicles(filtered)} disabled={filtered.length === 0}>
                <Icon name="download" size={15} /> خروجی CSV
              </button>
            </div>
          </div>
        </section>

        <section className="pwa-widgets" aria-label="خلاصه‌ی وضعیت ناوگان">
          {WIDGETS.map((widget) => {
            const count = FLEET_COUNTS[widget.id] || 0;
            const ratio = FLEET_TOTAL ? Math.max(3, Math.round((count / FLEET_TOTAL) * 100)) : 0;
            return (
              <button
                key={widget.id}
                type="button"
                className={`pwa-widget tone-${widget.id}${tone === widget.id ? " on" : ""}`}
                aria-pressed={tone === widget.id}
                title={`فیلتر خودروهای ${widget.label}`}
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
          <div className="pwa-chips" role="group" aria-label="فیلتر وضعیت خودروها">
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
                <b>{fa(filter.id === "all" ? FLEET_TOTAL : FLEET_COUNTS[filter.id])}</b>
              </button>
            ))}
          </div>
          <div className="pwa-search">
            <Icon name="search" size={17} />
            <input
              type="search"
              value={query}
              onChange={onSearch}
              placeholder="جست‌وجوی خودرو، راننده یا پلاک"
              aria-label="جست‌وجوی خودرو"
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
            <b>{fa(filtered.length)}</b> خودرو
            {tone !== "all" || query ? " با این فیلتر" : " در ناوگان"}
          </span>
          {tone !== "all" || query ? (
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
            <b>خودرویی با این مشخصات پیدا نشد</b>
            <p>فیلتر وضعیت یا عبارت جست‌وجو را تغییر دهید.</p>
            <button type="button" className="pwa-btn ghost" onClick={reset}>پاک کردن فیلترها</button>
          </div>
        ) : (
          <>
            <div className="pwa-grid">
              {rows.map((v) => {
                const vFuelTone = v.fuel >= 50 ? "green" : v.fuel >= 25 ? "yellow" : "red";
                return (
                  <button
                    key={v.id}
                    type="button"
                    className={`pwa-card tone-${v.tone}`}
                    onClick={() => setSelectedId(v.id)}
                    aria-label={`مشاهده‌ی جزئیات ${v.name}`}
                  >
                    <span className="pwa-card-top">
                      <span className="pwa-ic" aria-hidden="true"><Icon name="car" size={20} /></span>
                      <span className="pwa-card-title">
                        <b>{v.name}</b>
                        <small>{v.type} · <span dir="ltr">{v.plate}</span></small>
                      </span>
                      <span className="pwa-pill"><i aria-hidden="true" />{v.status}</span>
                    </span>

                    <span className="pwa-driver-line">
                      <span className="pwa-avatar-sm" aria-hidden="true"><Icon name="user" size={14} /></span>
                      <span>{v.driver}</span>
                      <span className="pwa-card-more">جزئیات <Icon name="arrow" size={13} /></span>
                    </span>

                    <span className="pwa-metrics">
                      <span className="pwa-metric">
                        <small>کیلومتر</small>
                        <b>{fa(v.km)}</b>
                        <em>کیلومتر</em>
                      </span>
                      <span className="pwa-metric">
                        <small>سوخت</small>
                        <span className={`pwa-fuel tone-${vFuelTone}`}>
                          <b>{fa(v.fuel)}٪</b>
                          <span className="pwa-fuel-bar" aria-hidden="true"><i style={{ "--w": `${v.fuel}%` }} /></span>
                        </span>
                      </span>
                      <span className={`pwa-metric${v.serviceLeft <= 600 ? " warn" : ""}`}>
                        <small>سررسید سرویس</small>
                        <b>{fa(v.serviceLeft)}</b>
                        <em>کیلومتر</em>
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="pwa-list-foot">
              <span>نمایش {fa(rows.length)} از {fa(filtered.length)} خودرو</span>
              {hasMore ? (
                <button
                  type="button"
                  className="pwa-more"
                  onClick={() => setVisible((value) => Math.min(value + PAGE_SIZE, filtered.length))}
                >
                  نمایش {fa(Math.min(PAGE_SIZE, filtered.length - rows.length))} خودروی بیشتر
                  <Icon name="chevron" size={16} />
                </button>
              ) : (
                <span className="pwa-end"><Icon name="check" size={14} /> همه‌ی خودروها نمایش داده شد</span>
              )}
            </div>
          </>
        )}
      </div>

      <PwaSheet
        open={Boolean(selected)}
        onClose={() => setSelectedId(null)}
        title={selected ? selected.name : "جزئیات خودرو"}
        subtitle={selected ? `${selected.type} · ${selected.status}` : ""}
        labelledBy="pwa-vehicle-title"
      >
        {selected && (
          <>
            <div className={`pwa-sheet-hero tone-${selected.tone}`}>
              <span className="pwa-ic big" aria-hidden="true"><Icon name="car" size={26} /></span>
              <div>
                <span className="pwa-pill"><i aria-hidden="true" />{selected.status}</span>
                <b className="pwa-plate" dir="ltr">{selected.plate}</b>
              </div>
            </div>

            <div className="pwa-sheet-stats">
              <div>
                <small>کیلومتر</small>
                <b>{fa(selected.km)}</b>
                <em>کیلومتر طی‌شده</em>
              </div>
              <div>
                <small>سوخت</small>
                <b>{fa(selected.fuel)}٪</b>
                <span className={`pwa-fuel-bar tone-${fuelTone}`} aria-hidden="true">
                  <i style={{ "--w": `${selected.fuel}%` }} />
                </span>
              </div>
              <div className={selected.serviceLeft <= 600 ? "warn" : ""}>
                <small>سررسید سرویس</small>
                <b>{fa(selected.serviceLeft)}</b>
                <em>کیلومتر مانده</em>
              </div>
              <div className={selected.insuranceDays <= 30 ? "warn" : ""}>
                <small>بیمه</small>
                <b>{fa(selected.insuranceDays)}</b>
                <em>روز تا انقضا</em>
              </div>
            </div>

            <div className="pwa-sheet-driver">
              <span className="pwa-avatar-sm" aria-hidden="true"><Icon name="user" size={15} /></span>
              <div>
                <small>راننده‌ی خودرو</small>
                <b>{selected.driver}</b>
              </div>
              <Link href="/manager/drivers" className="pwa-linkbtn" onClick={() => setSelectedId(null)}>
                رانندگان <Icon name="arrow" size={13} />
              </Link>
            </div>

            <p className="pwa-sheet-hint">
              <Icon name="info" size={15} />
              {HINTS[selected.tone]}
            </p>

            <div className="pwa-sheet-foot">
              <button type="button" className="pwa-btn ghost" onClick={() => exportVehicles([selected])}>
                <Icon name="download" size={15} /> خروجی این خودرو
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
