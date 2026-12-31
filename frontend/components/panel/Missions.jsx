"use client";

import { useEffect, useMemo, useState } from "react";
import MIcon from "../MIcon";
import Modal from "./Modal";
import { usePanel } from "./PanelStore";
import { MISSION_STATUS, VEHICLES, fa, normalizeTime, toFaTime } from "./data";
import { downloadCSV } from "./csv";
import {
  BTN_PRIMARY_SM, BTN_SECONDARY_SM, Card, EmptyState, Field, FilterChip, FORM_GRID, INPUT, INPUT_ERR,
  MODAL_FOOT, Notice, PageHeader, Pager, Pill, SearchInput, TD, TH,
} from "./ui";

const STATUS_ORDER = ["pending", "approved", "inprogress", "done", "canceled"];
const PAGE_SIZE = 8;

const ACT_GO = "inline-flex items-center gap-1 rounded-md border border-success/35 bg-success-container px-2.5 py-1.5 font-label text-label-md text-on-success-container transition-colors duration-state-change hover:border-success/60";
const ACT_DANGER = "inline-flex items-center gap-1 rounded-md border border-error/35 bg-error-container px-2.5 py-1.5 font-label text-label-md text-on-error-container transition-colors duration-state-change hover:border-error/60";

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
      <PageHeader
        kicker="عملیات"
        accent="yellow"
        title="مأموریت‌ها"
        desc="درخواست‌های جابه‌جایی را تأیید کنید، خودرو و راننده را هماهنگ کنید و روند هر مأموریت را دنبال کنید."
        actions={
          <>
            <button type="button" className={BTN_SECONDARY_SM} onClick={exportCSV} disabled={filtered.length === 0}>
              <MIcon name="download" size={16} /> خروجی CSV
            </button>
            <button type="button" className={BTN_PRIMARY_SM} onClick={() => setOpen(true)}>
              <MIcon name="add" size={17} /> ثبت مأموریت
            </button>
          </>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="فیلتر وضعیت مأموریت‌ها">
          <FilterChip active={filter === "all"} count={fa(counts.all)} onClick={() => pick("all")}>همه</FilterChip>
          {STATUS_ORDER.map((key) => {
            const meta = MISSION_STATUS[key];
            return (
              <FilterChip
                key={key}
                active={filter === key}
                tone={meta.tone === "muted" ? undefined : meta.tone}
                count={fa(counts[key])}
                onClick={() => pick(key)}
              >
                {meta.label}
              </FilterChip>
            );
          })}
        </div>
        <SearchInput
          value={query}
          onChange={onSearch}
          placeholder="جست‌وجوی عنوان، مقصد، خودرو یا راننده"
          ariaLabel="جست‌وجوی مأموریت"
        />
      </div>

      <Notice text={notice} onClose={() => setNotice("")} />

      {filtered.length === 0 ? (
        <EmptyState
          icon="route"
          title="مأموریتی با این مشخصات پیدا نشد"
          desc="فیلتر وضعیت یا عبارت جست‌وجو را تغییر دهید."
          action={<button type="button" className={BTN_SECONDARY_SM} onClick={resetFilters}>پاک کردن فیلترها</button>}
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-right">
              <thead className="border-b border-outline-variant bg-surface-container-low">
                <tr>
                  <th className={TH}>مأموریت</th>
                  <th className={TH}>زمان</th>
                  <th className={TH}>مسیر</th>
                  <th className={TH}>خودرو و راننده</th>
                  <th className={TH}>درخواست‌کننده</th>
                  <th className={TH}>وضعیت</th>
                  <th className={TH}>اقدام</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/70">
                {rows.map((m) => {
                  const st = MISSION_STATUS[m.status];
                  const assigned = m.vehicle && m.vehicle !== "تعیین‌نشده";
                  return (
                    <tr key={m.id} className="transition-colors duration-state-change hover:bg-surface-container-high/40">
                      <td className={TD}>
                        <div className="flex items-center gap-2">
                          <b className="whitespace-nowrap font-label text-label-lg text-on-surface">{m.title}</b>
                          <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">#{fa(m.id)}</span>
                        </div>
                      </td>
                      <td className={`${TD} whitespace-nowrap`}>
                        <b className="block font-mono text-mono-sm text-on-surface tabular-nums">{m.time}</b>
                        <small className="block font-body text-body-sm text-on-surface-variant">{m.date}</small>
                      </td>
                      <td className={TD}>
                        <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-body text-body-sm text-on-surface-variant">
                          <span className="text-on-surface">{m.origin}</span>
                          <MIcon name="arrow_back" size={13} className="text-outline" />
                          <span className="text-on-surface">{m.dest}</span>
                        </span>
                      </td>
                      <td className={TD}>
                        {assigned ? (
                          <>
                            <b className="block whitespace-nowrap font-label text-label-lg text-on-surface">{m.vehicle}</b>
                            <small className="block whitespace-nowrap font-body text-body-sm text-on-surface-variant">{m.driver}</small>
                          </>
                        ) : (
                          <span className="whitespace-nowrap rounded-full border border-dashed border-outline px-2.5 py-0.5 font-body text-body-sm text-on-surface-variant">در انتظار تخصیص</span>
                        )}
                      </td>
                      <td className={`${TD} whitespace-nowrap text-on-surface-variant`}>{m.requester}</td>
                      <td className={TD}><Pill tone={st.tone} dot>{st.label}</Pill></td>
                      <td className={TD}>
                        <div className="flex flex-wrap items-center gap-1.5">
                          {m.status === "pending" && (
                            <>
                              <button type="button" className={ACT_GO} onClick={() => act(m, approveMission, `مأموریت ${fa(m.id)} تأیید شد.`)}>
                                <MIcon name="check" size={14} /> تأیید
                              </button>
                              <button type="button" className={ACT_DANGER} onClick={() => act(m, cancelMission, `مأموریت ${fa(m.id)} لغو شد.`)}>
                                لغو
                              </button>
                            </>
                          )}
                          {m.status === "approved" && (
                            <>
                              <button type="button" className={ACT_GO} onClick={() => act(m, startMission, `مأموریت ${fa(m.id)} آغاز شد.`)}>
                                شروع
                              </button>
                              <button type="button" className={ACT_DANGER} onClick={() => act(m, cancelMission, `مأموریت ${fa(m.id)} لغو شد.`)}>
                                لغو
                              </button>
                            </>
                          )}
                          {m.status === "inprogress" && (
                            <button type="button" className={ACT_GO} onClick={() => act(m, finishMission, `مأموریت ${fa(m.id)} پایان یافت.`)}>
                              <MIcon name="check" size={14} /> پایان
                            </button>
                          )}
                          {(m.status === "done" || m.status === "canceled") && <span className="text-on-surface-variant">—</span>}
                        </div>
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
            summary={`نمایش ${fa(start + 1)} تا ${fa(Math.min(start + PAGE_SIZE, filtered.length))} از ${fa(filtered.length)} مأموریت`}
          />
        </Card>
      )}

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
    <form className="flex flex-col gap-4" onSubmit={submit} noValidate>
      <div className={FORM_GRID}>
        <Field label="عنوان مأموریت" htmlFor="nm-title" full error={errors.title} errorId="nm-title-err">
          <input
            id="nm-title"
            className={errors.title ? INPUT_ERR : INPUT}
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="مثلاً جلسه در استانداری"
            data-autofocus
            aria-invalid={errors.title ? "true" : undefined}
            aria-describedby={errors.title ? "nm-title-err" : undefined}
          />
        </Field>

        <Field label="ساعت حرکت" htmlFor="nm-time" error={errors.time} errorId="nm-time-err">
          <input
            id="nm-time"
            className={`${errors.time ? INPUT_ERR : INPUT} text-left font-mono text-mono-sm tabular-nums`}
            type="text"
            inputMode="numeric"
            dir="ltr"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            placeholder="۱۰:۳۰"
            aria-invalid={errors.time ? "true" : undefined}
            aria-describedby={errors.time ? "nm-time-err" : undefined}
          />
        </Field>

        <Field label="مبدأ" htmlFor="nm-origin" error={errors.origin} errorId="nm-origin-err">
          <input
            id="nm-origin"
            className={errors.origin ? INPUT_ERR : INPUT}
            type="text"
            value={origin}
            onChange={(e) => setOrigin(e.target.value)}
            aria-invalid={errors.origin ? "true" : undefined}
            aria-describedby={errors.origin ? "nm-origin-err" : undefined}
          />
        </Field>

        <Field label="مقصد" htmlFor="nm-dest" full error={errors.dest} errorId="nm-dest-err">
          <input
            id="nm-dest"
            className={errors.dest ? INPUT_ERR : INPUT}
            type="text"
            value={dest}
            onChange={(e) => setDest(e.target.value)}
            placeholder="مثلاً اداره‌ی پست"
            aria-invalid={errors.dest ? "true" : undefined}
            aria-describedby={errors.dest ? "nm-dest-err" : undefined}
          />
        </Field>

        <Field
          label="خودرو (اختیاری)"
          htmlFor="nm-vehicle"
          full
          hint={vehicle ? `راننده‌ی پیشنهادی: ${driver || "—"}` : "اگر خودرو را خالی بگذارید، پس از تأیید تخصیص داده می‌شود."}
        >
          <select id="nm-vehicle" className={INPUT} value={vehicle} onChange={(e) => pickVehicle(e.target.value)}>
            <option value="">تعیین خودرو در زمان تأیید</option>
            {VEHICLES.map((v) => (
              <option key={v.id} value={v.name}>
                {v.name} — {v.driver} ({v.status})
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className={MODAL_FOOT}>
        <button type="button" className={BTN_SECONDARY_SM} onClick={onCancel}>انصراف</button>
        <button type="submit" className={BTN_PRIMARY_SM}><MIcon name="add" size={16} /> ثبت مأموریت</button>
      </div>
    </form>
  );
}
