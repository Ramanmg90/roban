"use client";

import Link from "next/link";
import MIcon from "../MIcon";
import { usePanel } from "./PanelStore";
import { DRIVER_ME, DRIVERS, REQUEST_STATUS, VEHICLES, fa } from "./data";
import { BTN_GHOST, BTN_PRIMARY, BTN_PRIMARY_SM, Card, CardHead, PageHeader, Pill, toneOf } from "./ui";

export default function DriverVehicle() {
  const { maintenance, requests } = usePanel();
  const me = DRIVERS.find((d) => d.id === DRIVER_ME.id) || DRIVER_ME;
  const car = VEHICLES.find((v) => v.name === DRIVER_ME.vehicle) || VEHICLES[0];
  const dues = maintenance.filter((m) => m.vehicle === car.name);
  const openDues = dues.filter((m) => !m.done).length;
  const myReqs = requests.filter((r) => r.driver === DRIVER_ME.name);
  const lastReq = myReqs[0];
  const lastStatus = lastReq ? REQUEST_STATUS[lastReq.status] || REQUEST_STATUS.pending : null;
  const fuelTone = car.fuel >= 50 ? "green" : car.fuel >= 25 ? "yellow" : "red";
  const ct = toneOf(car.tone);

  return (
    <>
      <PageHeader
        kicker="پنل راننده"
        title="خودروی من"
        desc={`وضعیت، سوخت و سررسیدهای ${car.name} را ببینید؛ اگر مشکلی دیدید، از همین‌جا گزارش دهید.`}
        actions={
          <Link href="/driver/requests" className={BTN_PRIMARY_SM}>
            <MIcon name="add" size={17} /> گزارش مشکل / درخواست سرویس
          </Link>
        }
      />

      <section className={`rounded-xl border ${ct.border} bg-surface-container p-6`} aria-labelledby="drv-car-h">
        <div className="flex flex-wrap items-center gap-4">
          <span className={`grid h-16 w-16 shrink-0 place-items-center rounded-lg border ${ct.border} ${ct.bg} ${ct.text}`} aria-hidden="true">
            <MIcon name="directions_car" size={34} />
          </span>
          <div className="min-w-0 flex-1">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface-container-high px-3 py-1 font-label text-label-sm text-on-surface-variant">
              خودروی تخصیصی
            </span>
            <h2 id="drv-car-h" className="mt-1.5 font-headline text-headline-lg text-on-surface">{car.name}</h2>
            <p className="font-body text-body-md text-on-surface-variant tabular-nums">
              {car.type} · پلاک <b className="font-mono text-mono-sm text-on-surface">{car.plate}</b>
            </p>
          </div>
          <Pill tone={car.tone} dot>{car.status}</Pill>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="flex flex-col gap-1 rounded-lg border border-outline-variant bg-surface-container-low p-4">
            <span className="inline-flex items-center gap-2 font-body text-body-sm text-on-surface-variant">
              <MIcon name="local_gas_station" size={17} /> سوخت باک
            </span>
            <b className={`font-headline text-headline-lg tabular-nums ${toneOf(fuelTone).text}`}>{fa(car.fuel)}٪</b>
            <span className="mt-1 block h-2 overflow-hidden rounded-full bg-surface-container-high" aria-hidden="true">
              <i className={`block h-full rounded-full ${toneOf(fuelTone).bar}`} style={{ width: `${car.fuel}%` }} />
            </span>
          </div>
          <div className="flex flex-col gap-1 rounded-lg border border-outline-variant bg-surface-container-low p-4">
            <span className="inline-flex items-center gap-2 font-body text-body-sm text-on-surface-variant">
              <MIcon name="speed" size={17} /> کیلومتر کارکرد
            </span>
            <b className="font-headline text-headline-lg text-on-surface tabular-nums">{fa(car.km)}</b>
            <em className="font-body text-body-sm not-italic text-on-surface-variant">کیلومتر</em>
          </div>
          <div className="flex flex-col gap-1 rounded-lg border border-outline-variant bg-surface-container-low p-4">
            <span className="inline-flex items-center gap-2 font-body text-body-sm text-on-surface-variant">
              <MIcon name="build" size={17} /> تا سرویس بعدی
            </span>
            <b className={`font-headline text-headline-lg tabular-nums ${car.serviceLeft <= 600 ? "text-warning" : "text-on-surface"}`}>{fa(car.serviceLeft)}</b>
            <em className="font-body text-body-sm not-italic text-on-surface-variant">کیلومتر</em>
          </div>
          <div className="flex flex-col gap-1 rounded-lg border border-outline-variant bg-surface-container-low p-4">
            <span className="inline-flex items-center gap-2 font-body text-body-sm text-on-surface-variant">
              <MIcon name="shield" size={17} /> بیمه تا انقضا
            </span>
            <b className={`font-headline text-headline-lg tabular-nums ${car.insuranceDays <= 30 ? "text-error" : "text-on-surface"}`}>{fa(car.insuranceDays)}</b>
            <em className="font-body text-body-sm not-italic text-on-surface-variant">روز</em>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3 rounded-lg border border-outline-variant bg-surface-container-low p-4">
          <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border font-label text-label-lg ${toneOf(me.tone).border} ${toneOf(me.tone).bg} ${toneOf(me.tone).text}`} aria-hidden="true">
            {me.name.slice(0, 1)}
          </span>
          <div className="min-w-0 flex-1">
            <b className="block font-label text-label-lg text-on-surface">{me.name}</b>
            <small className="block font-body text-body-sm text-on-surface-variant">راننده‌ی خودرو · شیفت {me.shift} · گواهینامه تا {me.license}</small>
          </div>
          <Pill tone={me.tone} dot>{me.status}</Pill>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <Card aria-labelledby="drv-dues-title" className="xl:col-span-2">
          <CardHead
            id="drv-dues-title"
            title="سررسیدهای خودروی من"
            desc={`${fa(dues.length)} مورد ثبت‌شده برای ${car.name}`}
            aside={<span className="rounded-full border border-outline-variant bg-surface-container-high px-3 py-1 font-label text-label-sm text-on-surface-variant tabular-nums">{fa(openDues)} مورد باز</span>}
          />
          {dues.length === 0 ? (
            <p className="px-5 py-6 text-center font-body text-body-sm text-on-surface-variant">سررسیدی برای این خودرو ثبت نشده است.</p>
          ) : (
            <div className="divide-y divide-outline-variant/70">
              {dues.map((m) => {
                const t = toneOf(m.tone);
                return (
                  <div className={`flex items-center gap-3 px-5 py-3 ${m.done ? "opacity-60" : ""}`} key={m.id}>
                    <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-md border ${t.border} ${t.bg} ${t.text}`} aria-hidden="true">
                      <MIcon name="build" size={17} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <b className={`block truncate font-label text-label-lg text-on-surface ${m.done ? "line-through" : ""}`}>{m.title}</b>
                      <small className="block truncate font-body text-body-sm text-on-surface-variant">{m.vehicle}</small>
                    </div>
                    <span className="shrink-0 whitespace-nowrap font-mono text-mono-sm text-on-surface-variant tabular-nums">{m.due}</span>
                    <Pill tone={m.done ? "muted" : m.tone} dot>{m.done ? "انجام‌شده" : m.urgencyLabel}</Pill>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <Card aria-labelledby="drv-quick-title">
          <CardHead id="drv-quick-title" title="اقدام سریع" desc="گزارش مشکل یا درخواست سرویس برای مدیر ناوگان" />
          <div className="flex flex-col gap-4 p-5">
            <p className="font-body text-body-md text-on-surface-variant">
              اگر صدای غیرعادی، افت سوخت، مشکل ترمز یا هر مورد دیگری دیدید، از صفحه‌ی درخواست‌ها ثبت کنید تا مدیر ناوگان آن را بررسی کند.
            </p>
            <Link href="/driver/requests" className={`${BTN_PRIMARY} w-full`}>
              <MIcon name="add" size={17} /> ثبت درخواست جدید
            </Link>

            <div className="flex flex-col gap-2.5 rounded-lg border border-outline-variant bg-surface-container-low p-4">
              <small className="font-label text-label-sm text-on-surface-variant">آخرین درخواست من</small>
              {lastReq ? (
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <b className="block truncate font-label text-label-lg text-on-surface">{lastReq.title}</b>
                    <small className="block truncate font-body text-body-sm text-on-surface-variant">{lastReq.createdAt} · {lastReq.category}</small>
                  </div>
                  <Pill tone={lastStatus.tone} dot>{lastStatus.label}</Pill>
                </div>
              ) : (
                <p className="font-body text-body-sm text-on-surface-variant">هنوز درخواستی ثبت نکرده‌اید.</p>
              )}
              <Link href="/driver/requests" className={BTN_GHOST}>
                مشاهده‌ی همه‌ی درخواست‌ها <MIcon name="arrow_back" size={15} />
              </Link>
            </div>
          </div>
        </Card>
      </div>
    </>
  );
}
