"use client";

import { useState } from "react";
import Link from "next/link";
import MIcon from "../MIcon";
import { usePanel } from "./PanelStore";
import {
  DRIVER_ME, DRIVERS, MISSION_STATUS, REQUEST_STATUS, TIME_LABEL, TODAY_LABEL, VEHICLES, fa,
} from "./data";
import {
  BTN_GHOST, BTN_PRIMARY_SM, BTN_SECONDARY_SM, Card, CardHead, EmptyState, MiniStat, Notice, PageHeader, Pill, toneOf,
} from "./ui";

export default function DriverHome() {
  const { missions, requests, startMission, finishMission } = usePanel();
  const [notice, setNotice] = useState("");

  const me = DRIVERS.find((d) => d.id === DRIVER_ME.id) || DRIVER_ME;
  const car = VEHICLES.find((v) => v.name === DRIVER_ME.vehicle) || VEHICLES[0];
  const mine = missions.filter((m) => m.driver === DRIVER_ME.name);
  const today = mine.filter((m) => m.date === "امروز");
  const active = today.filter((m) => ["pending", "approved", "inprogress"].includes(m.status));
  const inProgress = today.filter((m) => m.status === "inprogress").length;
  const current = today.find((m) => m.status === "inprogress")
    || today.find((m) => m.status === "approved")
    || today.find((m) => m.status === "pending")
    || today[0];
  const others = active.filter((m) => m.id !== current?.id);
  const myReqs = requests.filter((r) => r.driver === DRIVER_ME.name);
  const openReqs = myReqs.filter((r) => r.status !== "done").length;
  const fuelTone = car.fuel >= 50 ? "green" : car.fuel >= 25 ? "yellow" : "red";

  const act = (id, fn, text) => {
    fn(id);
    setNotice(text);
  };

  const st = current ? MISSION_STATUS[current.status] : null;
  const stTone = st ? toneOf(st.tone) : null;

  return (
    <>
      <PageHeader
        kicker="پنل راننده"
        title={`سلام، ${me.name}؛ آماده‌ی حرکتید؟`}
        desc={`${TODAY_LABEL} · ${TIME_LABEL} — مأموریت‌های امروز، وضعیت خودرو و درخواست‌هایت را یک‌جا ببین.`}
        actions={
          <>
            <Link href="/driver/vehicle" className={BTN_SECONDARY_SM}>
              خودروی من <MIcon name="directions_car" size={16} />
            </Link>
            <Link href="/driver/requests" className={BTN_PRIMARY_SM}>
              گزارش مشکل <MIcon name="add" size={17} />
            </Link>
          </>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="خلاصه‌ی امروز">
        <MiniStat tone="green" icon="route" label="مأموریت امروز" value={fa(active.length)} />
        <MiniStat tone="yellow" icon="pending_actions" label="در حال انجام" value={fa(inProgress)} />
        <MiniStat tone={fuelTone} icon="local_gas_station" label="سوخت باک" value={`${fa(car.fuel)}٪`} />
        <MiniStat tone="yellow" icon="star" label="امتیاز رانندگی" value={fa(me.score)} />
      </section>

      <Notice text={notice} onClose={() => setNotice("")} />

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <Card aria-labelledby="drv-today-title" className="xl:col-span-2">
          <CardHead
            id="drv-today-title"
            title="مأموریت امروز"
            desc={active.length ? `${fa(active.length)} مأموریت فعال برای امروز` : "مأموریت فعالی برای امروز ثبت نشده"}
            aside={
              <Link href="/driver/missions" className={BTN_GHOST}>
                همه‌ی مأموریت‌ها <MIcon name="arrow_back" size={15} />
              </Link>
            }
          />

          <div className="p-5">
            {current ? (
              <article className={`flex flex-col gap-5 rounded-lg border ${stTone.border} ${stTone.soft} p-5`}>
                <div className="flex flex-wrap items-start gap-3">
                  <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-md border ${stTone.border} ${stTone.bg} ${stTone.text}`} aria-hidden="true">
                    <MIcon name="route" size={22} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <b className="block font-headline text-headline-md text-on-surface">{current.title}</b>
                    <small className="block font-body text-body-sm text-on-surface-variant tabular-nums">مأموریت #{fa(current.id)} · {current.time}</small>
                  </div>
                  <Pill tone={st.tone} dot>{st.label}</Pill>
                </div>

                <div className="flex items-center gap-3 rounded-md border border-outline-variant bg-surface-container-low p-4">
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <small className="inline-flex items-center gap-1.5 font-label text-label-sm text-on-surface-variant">
                      <span className="h-2 w-2 rounded-full border-2 border-success bg-success-container" aria-hidden="true" />
                      مبدأ
                    </small>
                    <b className="truncate font-label text-label-lg text-on-surface">{current.origin}</b>
                  </div>
                  <MIcon name="arrow_back" size={18} className="text-outline" />
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <small className="inline-flex items-center gap-1.5 font-label text-label-sm text-on-surface-variant">
                      <span className="h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
                      مقصد
                    </small>
                    <b className="truncate font-label text-label-lg text-primary">{current.dest}</b>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {[
                    ["directions_car", car.name, `پلاک ${car.plate}`],
                    ["schedule", current.time, "ساعت حرکت"],
                    ["person", current.requester, "درخواست‌کننده"],
                  ].map(([icon, main, sub]) => (
                    <div key={sub} className="flex items-center gap-2.5 rounded-md border border-outline-variant bg-surface-container px-3 py-2.5">
                      <MIcon name={icon} size={17} className="text-on-surface-variant" />
                      <span className="min-w-0">
                        <b className="block truncate font-label text-label-md text-on-surface tabular-nums">{main}</b>
                        <small className="block truncate font-body text-body-sm text-on-surface-variant">{sub}</small>
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {current.status === "inprogress" && (
                    <button
                      type="button"
                      className={BTN_PRIMARY_SM}
                      onClick={() => act(current.id, finishMission, `مأموریت ${fa(current.id)} پایان یافت.`)}
                    >
                      <MIcon name="check" size={17} /> پایان مأموریت
                    </button>
                  )}
                  {current.status === "approved" && (
                    <button
                      type="button"
                      className={BTN_PRIMARY_SM}
                      onClick={() => act(current.id, startMission, `مأموریت ${fa(current.id)} آغاز شد.`)}
                    >
                      <MIcon name="route" size={17} /> شروع مأموریت
                    </button>
                  )}
                  {current.status === "pending" && (
                    <span className="inline-flex items-center gap-1.5 rounded-md border border-outline-variant bg-surface-container px-3 py-2 font-body text-body-sm text-on-surface-variant">
                      <MIcon name="schedule" size={15} /> در انتظار تأیید مدیر ناوگان
                    </span>
                  )}
                  <Link href="/driver/missions" className={BTN_SECONDARY_SM}>جزئیات مأموریت‌ها</Link>
                </div>
              </article>
            ) : (
              <EmptyState icon="check_circle" title="امروز مأموریتی ندارید" desc="اگر مأموریت جدیدی به شما واگذار شود، همین‌جا نمایش داده می‌شود." />
            )}

            {others.length > 0 && (
              <div className="mt-5 flex flex-col gap-2">
                <small className="font-label text-label-sm text-on-surface-variant">سایر مأموریت‌های امروز</small>
                <div className="flex flex-col divide-y divide-outline-variant/70 rounded-lg border border-outline-variant bg-surface-container-low">
                  {others.map((m) => {
                    const meta = MISSION_STATUS[m.status];
                    const t = toneOf(meta.tone);
                    return (
                      <div className="flex items-center gap-3 px-4 py-3" key={m.id}>
                        <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-md border ${t.border} ${t.bg} ${t.text}`} aria-hidden="true">
                          <MIcon name="route" size={16} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <b className="block truncate font-label text-label-md text-on-surface">
                            {m.title} <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">#{fa(m.id)}</span>
                          </b>
                          <small className="block truncate font-body text-body-sm text-on-surface-variant tabular-nums">{m.time} · {m.origin} ← {m.dest}</small>
                        </div>
                        <Pill tone={meta.tone} dot>{meta.label}</Pill>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </Card>

        <div className="flex flex-col gap-5">
          <Card aria-labelledby="drv-car-title">
            <CardHead
              id="drv-car-title"
              title="خودروی من"
              desc={`${car.type} · خودروی تخصیصی شما`}
              aside={
                <Link href="/driver/vehicle" className={BTN_GHOST}>
                  جزئیات <MIcon name="arrow_back" size={15} />
                </Link>
              }
            />
            <div className="flex flex-col gap-4 p-5">
              <div className="flex items-center gap-3 rounded-lg border border-outline-variant bg-surface-container-low p-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-md border border-primary/30 bg-primary-container text-primary" aria-hidden="true">
                  <MIcon name="directions_car" size={24} />
                </span>
                <div className="min-w-0 flex-1">
                  <b className="block truncate font-headline text-headline-sm text-on-surface">{car.name}</b>
                  <small className="block truncate font-body text-body-sm text-on-surface-variant tabular-nums">پلاک {car.plate}</small>
                </div>
                <Pill tone={car.tone} dot>{car.status}</Pill>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-md border border-outline-variant bg-surface-container-low p-3">
                  <small className="block font-body text-body-sm text-on-surface-variant">سوخت باک</small>
                  <b className={`block font-headline text-headline-md tabular-nums ${toneOf(fuelTone).text}`}>{fa(car.fuel)}٪</b>
                  <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-surface-container-high" aria-hidden="true">
                    <i className={`block h-full rounded-full ${toneOf(fuelTone).bar}`} style={{ width: `${car.fuel}%` }} />
                  </span>
                </div>
                <div className="rounded-md border border-outline-variant bg-surface-container-low p-3">
                  <small className="block font-body text-body-sm text-on-surface-variant">کیلومتر کارکرد</small>
                  <b className="block font-headline text-headline-md text-on-surface tabular-nums">{fa(car.km)}</b>
                  <em className="block font-body text-body-sm not-italic text-on-surface-variant">کیلومتر</em>
                </div>
                <div className="rounded-md border border-outline-variant bg-surface-container-low p-3">
                  <small className="block font-body text-body-sm text-on-surface-variant">تا سرویس بعدی</small>
                  <b className={`block font-headline text-headline-md tabular-nums ${car.serviceLeft <= 600 ? "text-warning" : "text-on-surface"}`}>{fa(car.serviceLeft)}</b>
                  <em className="block font-body text-body-sm not-italic text-on-surface-variant">کیلومتر</em>
                </div>
              </div>
            </div>
          </Card>

          <Card aria-labelledby="drv-req-title">
            <CardHead
              id="drv-req-title"
              title="درخواست‌های من"
              desc={openReqs ? `${fa(openReqs)} درخواست در جریان` : "درخواست بازی ندارید"}
              aside={
                <Link href="/driver/requests" className={BTN_GHOST}>
                  ثبت درخواست <MIcon name="arrow_back" size={15} />
                </Link>
              }
            />
            {myReqs.length === 0 ? (
              <div className="p-5">
                <EmptyState icon="inbox" title="هنوز درخواستی ثبت نکرده‌اید" desc="مشکل خودرو یا درخواست سرویس را از صفحه‌ی درخواست‌ها ثبت کنید." />
              </div>
            ) : (
              <div className="divide-y divide-outline-variant/70">
                {myReqs.slice(0, 3).map((r) => {
                  const rs = REQUEST_STATUS[r.status] || REQUEST_STATUS.pending;
                  const t = toneOf(rs.tone);
                  return (
                    <div className="flex items-start gap-3 px-5 py-3" key={r.id}>
                      <i className={`mt-2 h-2 w-2 shrink-0 rounded-full ${t.dot}`} aria-hidden="true" />
                      <div className="min-w-0 flex-1">
                        <b className="block truncate font-label text-label-md text-on-surface">{r.title}</b>
                        <small className="block truncate font-body text-body-sm text-on-surface-variant">{r.category} · {r.createdAt}</small>
                      </div>
                      <Pill tone={rs.tone} dot>{rs.label}</Pill>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}
