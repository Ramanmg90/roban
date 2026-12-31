"use client";

import { useEffect, useMemo, useState } from "react";
import Icon from "../Icon";
import Modal from "./Modal";
import { usePanel } from "./PanelStore";
import { MISSION_STATUS, VEHICLES, fa, normalizeTime, toFaTime } from "./data";
import { downloadCSV } from "./csv";

const STATUS_ORDER = ["pending", "approved", "inprogress", "done", "canceled"];
const PAGE_SIZE = 8;

export default function Missions() {
  const { missions, approveMission, cancelMission, startMission, finishMission, addMission } = usePanel();
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const fromHash = () => {
      if (window.location.hash === "#new") setOpen(true);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);

  const closeModal = () => {
    setOpen(false);
    if (typeof window !== "undefined" && window.location.hash === "#new") {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  };

  const counts = useMemo(() => {
    const base = { all: missions.length };
    for (const key of STATUS_ORDER) base[key] = missions.filter((m) => m.status === key).length;
    return base;
  }, [missions]);

  const q = query.trim().toLowerCase();
  const filtered = useMemo(() => {
    return missions.filter((m) => {
      if (filter !== "all" && m.status !== filter) return false;
      if (!q) return true;
      return [m.title, m.dest, m.origin, m.vehicle, m.driver, m.requester, String(m.id), fa(m.id)]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [missions, filter, q]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const start = (currentPage - 1) * PAGE_SIZE;
  const rows = filtered.slice(start, start + PAGE_SIZE);

  const pick = (id) => {
    setFilter(id);
    setPage(1);
  };
  const onSearch = (e) => {
    setQuery(e.target.value);
    setPage(1);
  };
  const resetFilters = () => {
    setFilter("all");
    setQuery("");
    setPage(1);
  };

  const onCreated = (id) => {
    closeModal();
    setFilter("all");
    setQuery("");
    setPage(1);
    setNotice(`مأموریت ${fa(id)} ثبت شد و در انتظار تأیید است.`);
  };

  const act = (m, fn, text) => {
    fn(m.id);
    setNotice(text);
  };

  const exportCSV = () => {
    downloadCSV(
      "roban-missions.csv",
      ["شناسه", "عنوان", "تاریخ", "ساعت", "مبدأ", "مقصد", "خودرو", "راننده", "درخواست‌کننده", "وضعیت"],
      filtered.map((m) => [m.id, m.title, m.date, m.time, m.origin, m.dest, m.vehicle, m.driver, m.requester, MISSION_STATUS[m.status].label])
    );
  };

  return (
    <>
      <div className="pn-head">
        <div>
          <span className="pn-kicker"><i aria-hidden="true" /> عملیات</span>
          <h1>مأموریت‌ها</h1>
          <p>درخواست‌های جابه‌جایی را تأیید کنید، خودرو و راننده را هماهنگ کنید و روند هر مأموریت را دنبال کنید.</p>
        </div>
        <div className="pn-actions">
          <button type="button" className="btn small line" onClick={exportCSV} disabled={filtered.length === 0}>
            <Icon name="download" size={16} /> خروجی CSV
          </button>
          <button type="button" className="btn small primary" onClick={() => setOpen(true)}>
            <Icon name="plus" size={17} /> ثبت مأموریت
          </button>
        </div>
      </div>

      <div className="pn-toolbar">
        <div className="pn-chips" role="group" aria-label="فیلتر وضعیت مأموریت‌ها">
          <button type="button" className={`pn-chip${filter === "all" ? " on" : ""}`} aria-pressed={filter === "all"} onClick={() => pick("all")}>
            همه <b>{fa(counts.all)}</b>
          </button>
          {STATUS_ORDER.map((key) => {
            const meta = MISSION_STATUS[key];
            const tone = meta.tone === "muted" ? "" : ` tone-${meta.tone}`;
            return (
              <button
                key={key}
                type="button"
                className={`pn-chip${tone}${filter === key ? " on" : ""}`}
                aria-pressed={filter === key}
                onClick={() => pick(key)}
              >
                <i aria-hidden="true" />
                {meta.label} <b>{fa(counts[key])}</b>
              </button>
            );
          })}
        </div>
        <div className="pn-search">
          <Icon name="search" size={16} />
          <input
            type="search"
            value={query}
            onChange={onSearch}
            placeholder="جست‌وجوی عنوان، مقصد، خودرو یا راننده"
            aria-label="جست‌وجوی مأموریت"
          />
        </div>
      </div>

      {notice && (
        <div className="pn-notice" role="status">
          <Icon name="check" size={16} />
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice("")} aria-label="بستن پیام">
            <Icon name="close" size={14} />
          </button>
        </div>
      )}

      <div className="pn-table-wrap">
        {filtered.length === 0 ? (
          <div className="pn-empty">
            <span className="pn-empty-ic" aria-hidden="true"><Icon name="route" size={24} /></span>
            <b>مأموریتی با این مشخصات پیدا نشد</b>
            <p>فیلتر وضعیت یا عبارت جست‌وجو را تغییر دهید.</p>
            <button type="button" className="btn small line" onClick={resetFilters}>پاک کردن فیلترها</button>
          </div>
        ) : (
          <>
            <div className="pn-table-scroll">
              <table className="pn-table pn-table-missions">
                <thead>
                  <tr>
                    <th>مأموریت</th>
                    <th>زمان</th>
                    <th>مسیر</th>
                    <th>خودرو و راننده</th>
                    <th>درخواست‌کننده</th>
                    <th>وضعیت</th>
                    <th>اقدام</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((m) => {
                    const st = MISSION_STATUS[m.status];
                    const assigned = m.vehicle && m.vehicle !== "تعیین‌نشده";
                    return (
                      <tr key={m.id}>
                        <td data-label="مأموریت" data-primary>
                          <div className="pn-mcell">
                            <b>{m.title}</b>
                            <small className="pn-id">#{fa(m.id)}</small>
                          </div>
                        </td>
                        <td data-label="زمان" data-nowrap>
                          <b className="pn-time">{m.time}</b>
                          <small className="pn-sub">{m.date}</small>
                        </td>
                        <td data-label="مسیر">
                          <div className="pn-route">
                            <span>{m.origin}</span>
                            <Icon name="arrow" size={13} />
                            <span>{m.dest}</span>
                          </div>
                        </td>
                        <td data-label="خودرو و راننده">
                          {assigned ? (
                            <>
                              <b className="pn-vehicle">{m.vehicle}</b>
                              <small className="pn-sub">{m.driver}</small>
                            </>
                          ) : (
                            <span className="pn-unassigned">در انتظار تخصیص</span>
                          )}
                        </td>
                        <td data-label="درخواست‌کننده">{m.requester}</td>
                        <td data-label="وضعیت">
                          <span className={`pn-pill tone-${st.tone}`}><i aria-hidden="true" />{st.label}</span>
                        </td>
                        <td data-label="اقدام" data-primary>
                          <div className="pn-rowacts">
                            {m.status === "pending" && (
                              <>
                                <button type="button" className="pn-act go" onClick={() => act(m, approveMission, `مأموریت ${fa(m.id)} تأیید شد.`)}>
                                  <Icon name="check" size={14} /> تأیید
                                </button>
                                <button type="button" className="pn-act danger" onClick={() => act(m, cancelMission, `مأموریت ${fa(m.id)} لغو شد.`)}>
                                  لغو
                                </button>
                              </>
                            )}
                            {m.status === "approved" && (
                              <>
                                <button type="button" className="pn-act go" onClick={() => act(m, startMission, `مأموریت ${fa(m.id)} آغاز شد.`)}>
                                  شروع
                                </button>
                                <button type="button" className="pn-act danger" onClick={() => act(m, cancelMission, `مأموریت ${fa(m.id)} لغو شد.`)}>
                                  لغو
                                </button>
                              </>
                            )}
                            {m.status === "inprogress" && (
                              <button type="button" className="pn-act go" onClick={() => act(m, finishMission, `مأموریت ${fa(m.id)} پایان یافت.`)}>
                                <Icon name="check" size={14} /> پایان
                              </button>
                            )}
                            {(m.status === "done" || m.status === "canceled") && <span className="pn-nodash">—</span>}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="pn-pager">
              <span>نمایش {fa(start + 1)} تا {fa(Math.min(start + PAGE_SIZE, filtered.length))} از {fa(filtered.length)} مأموریت</span>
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

      <Modal
        open={open}
        onClose={closeModal}
        title="ثبت مأموریت جدید"
        subtitle="مأموریت پس از ثبت، در وضعیت «منتظر تأیید» قرار می‌گیرد."
        labelledBy="pn-new-mission-title"
      >
        <NewMissionForm onDone={onCreated} onCancel={closeModal} />
      </Modal>
    </>
  );
}

function NewMissionForm({ onDone, onCancel }) {
  const { addMission } = usePanel();
  const [title, setTitle] = useState("");
  const [time, setTime] = useState("");
  const [origin, setOrigin] = useState("ساختمان مرکزی");
  const [dest, setDest] = useState("");
  const [vehicle, setVehicle] = useState("");
  const [driver, setDriver] = useState("");
  const [errors, setErrors] = useState({});

  const pickVehicle = (name) => {
    setVehicle(name);
    const found = VEHICLES.find((v) => v.name === name);
    setDriver(found ? found.driver : "");
  };

  const submit = (e) => {
    e.preventDefault();
    const next = {};
    if (title.trim().length < 3) next.title = "عنوان مأموریت را کامل‌تر بنویسید (حداقل ۳ نویسه).";
    const normalized = normalizeTime(time);
    if (!normalized) next.time = "ساعت را به شکل ۱۰:۳۰ وارد کنید.";
    if (origin.trim().length < 2) next.origin = "مبدأ را وارد کنید.";
    if (dest.trim().length < 2) next.dest = "مقصد مأموریت را وارد کنید.";
    setErrors(next);
    if (Object.keys(next).length) return;
    const id = addMission({
      title: title.trim(),
      time: toFaTime(normalized),
      origin: origin.trim(),
      dest: dest.trim(),
      vehicle: vehicle || "تعیین‌نشده",
      driver: vehicle ? driver || "—" : "—",
    });
    onDone(id);
  };

  return (
    <form className="pn-form" onSubmit={submit} noValidate>
      <div className="pn-form-grid">
        <div className={`pn-field full${errors.title ? " err" : ""}`}>
          <label htmlFor="nm-title">عنوان مأموریت</label>
          <input
            id="nm-title"
            className="pn-input"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="مثلاً جلسه در استانداری"
            data-autofocus
            aria-invalid={errors.title ? "true" : undefined}
            aria-describedby={errors.title ? "nm-title-err" : undefined}
          />
          {errors.title && <span className="pn-err" id="nm-title-err">{errors.title}</span>}
        </div>

        <div className={`pn-field${errors.time ? " err" : ""}`}>
          <label htmlFor="nm-time">ساعت حرکت</label>
          <input
            id="nm-time"
            className="pn-input"
            type="text"
            inputMode="numeric"
            dir="ltr"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            placeholder="۱۰:۳۰"
            aria-invalid={errors.time ? "true" : undefined}
            aria-describedby={errors.time ? "nm-time-err" : undefined}
          />
          {errors.time && <span className="pn-err" id="nm-time-err">{errors.time}</span>}
        </div>

        <div className={`pn-field${errors.origin ? " err" : ""}`}>
          <label htmlFor="nm-origin">مبدأ</label>
          <input
            id="nm-origin"
            className="pn-input"
            type="text"
            value={origin}
            onChange={(e) => setOrigin(e.target.value)}
            aria-invalid={errors.origin ? "true" : undefined}
            aria-describedby={errors.origin ? "nm-origin-err" : undefined}
          />
          {errors.origin && <span className="pn-err" id="nm-origin-err">{errors.origin}</span>}
        </div>

        <div className={`pn-field full${errors.dest ? " err" : ""}`}>
          <label htmlFor="nm-dest">مقصد</label>
          <input
            id="nm-dest"
            className="pn-input"
            type="text"
            value={dest}
            onChange={(e) => setDest(e.target.value)}
            placeholder="مثلاً اداره‌ی پست"
            aria-invalid={errors.dest ? "true" : undefined}
            aria-describedby={errors.dest ? "nm-dest-err" : undefined}
          />
          {errors.dest && <span className="pn-err" id="nm-dest-err">{errors.dest}</span>}
        </div>

        <div className="pn-field full">
          <label htmlFor="nm-vehicle">خودرو (اختیاری)</label>
          <select id="nm-vehicle" className="pn-input" value={vehicle} onChange={(e) => pickVehicle(e.target.value)}>
            <option value="">تعیین خودرو در زمان تأیید</option>
            {VEHICLES.map((v) => (
              <option key={v.id} value={v.name}>
                {v.name} — {v.driver} ({v.status})
              </option>
            ))}
          </select>
          <small className="pn-hint">
            {vehicle ? `راننده‌ی پیشنهادی: ${driver || "—"}` : "اگر خودرو را خالی بگذارید، پس از تأیید تخصیص داده می‌شود."}
          </small>
        </div>
      </div>

      <div className="pn-modal-foot">
        <button type="button" className="btn small line" onClick={onCancel}>انصراف</button>
        <button type="submit" className="btn small primary"><Icon name="plus" size={16} /> ثبت مأموریت</button>
      </div>
    </form>
  );
}
