"use client";

import Link from "next/link";
import Icon from "../Icon";
import { usePanel } from "./PanelStore";
import { DRIVER_ME, DRIVERS, REQUEST_STATUS, VEHICLES, fa } from "./data";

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

  return (
    <>
      <div className="pn-head">
        <div>
          <span className="pn-kicker"><i aria-hidden="true" /> پنل راننده</span>
          <h1>خودروی من</h1>
          <p>وضعیت، سوخت و سررسیدهای {car.name} را ببینید؛ اگر مشکلی دیدید، از همین‌جا گزارش دهید.</p>
        </div>
        <div className="pn-actions">
          <Link href="/driver/requests" className="btn small primary">
            <Icon name="plus" size={17} /> گزارش مشکل / درخواست سرویس
          </Link>
        </div>
      </div>

      <section className={`pn-card drv-car-hero tone-${car.tone}`} aria-labelledby="drv-car-h">
        <div className="drv-car-hero-top">
          <span className="drv-car-big-ic" aria-hidden="true"><Icon name="car" size={34} /></span>
          <div className="drv-car-hero-title">
            <span className="pn-chip-static">خودروی تخصیصی</span>
            <h2 id="drv-car-h">{car.name}</h2>
            <p>{car.type} · پلاک <b className="drv-plate">{car.plate}</b></p>
          </div>
          <span className="pn-pill"><i aria-hidden="true" />{car.status}</span>
        </div>

        <div className="drv-car-metrics">
          <div className="drv-metric">
            <span className="drv-metric-ic" aria-hidden="true"><Icon name="fuel" size={18} /></span>
            <small>سوخت باک</small>
            <b>{fa(car.fuel)}٪</b>
            <span className={`pn-fuel tone-${fuelTone}`}>
              <span className="pn-fuel-bar" aria-hidden="true"><i style={{ "--w": `${car.fuel}%` }} /></span>
            </span>
          </div>
          <div className="drv-metric">
            <span className="drv-metric-ic" aria-hidden="true"><Icon name="activity" size={18} /></span>
            <small>کیلومتر کارکرد</small>
            <b>{fa(car.km)}</b>
            <em>کیلومتر</em>
          </div>
          <div className="drv-metric">
            <span className="drv-metric-ic" aria-hidden="true"><Icon name="wrench" size={18} /></span>
            <small>تا سرویس بعدی</small>
            <b className={car.serviceLeft <= 600 ? "pn-soon" : ""}>{fa(car.serviceLeft)}</b>
            <em>کیلومتر</em>
          </div>
          <div className="drv-metric">
            <span className="drv-metric-ic" aria-hidden="true"><Icon name="shield" size={18} /></span>
            <small>بیمه تا انقضا</small>
            <b>{fa(car.insuranceDays)}</b>
            <em>روز</em>
          </div>
        </div>

        <div className="drv-car-owner">
          <span className={`pn-dr-av tone-${me.tone}`} aria-hidden="true">{me.name.slice(0, 1)}</span>
          <div>
            <b>{me.name}</b>
            <small>راننده‌ی خودرو · شیفت {me.shift} · گواهینامه تا {me.license}</small>
          </div>
          <span className="pn-pill tone-green"><i aria-hidden="true" />{me.status}</span>
        </div>
      </section>

      <div className="pn-row pn-row-2">
        <section className="pn-card" aria-labelledby="drv-dues-title">
          <div className="pn-card-head">
            <div>
              <h2 id="drv-dues-title">سررسیدهای خودروی من</h2>
              <p>{fa(dues.length)} مورد ثبت‌شده برای {car.name}</p>
            </div>
            <span className="pn-chip-static">{fa(openDues)} مورد باز</span>
          </div>

          {dues.length === 0 ? (
            <p className="pn-empty-inline">سررسیدی برای این خودرو ثبت نشده است.</p>
          ) : (
            <div className="pn-mt-list">
              {dues.map((m) => (
                <div className={`pn-mt-row drv-due tone-${m.tone}${m.done ? " done" : ""}`} key={m.id}>
                  <span className="pn-mt-ic" aria-hidden="true"><Icon name="wrench" size={17} /></span>
                  <div className="pn-mt-txt">
                    <b>{m.title}</b>
                    <small>{m.vehicle}</small>
                  </div>
                  <div className="pn-mt-meta">
                    <span className="pn-mt-due">{m.due}</span>
                    <span className="pn-pill"><i aria-hidden="true" />{m.done ? "انجام‌شده" : m.urgencyLabel}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="pn-card" aria-labelledby="drv-quick-title">
          <div className="pn-card-head">
            <div>
              <h2 id="drv-quick-title">اقدام سریع</h2>
              <p>گزارش مشکل یا درخواست سرویس برای مدیر ناوگان</p>
            </div>
          </div>

          <p className="drv-quick-text">
            اگر صدای غیرعادی، افت سوخت، مشکل ترمز یا هر مورد دیگری دیدید، از صفحه‌ی درخواست‌ها ثبت کنید تا مدیر ناوگان آن را بررسی کند.
          </p>
          <Link href="/driver/requests" className="btn small primary drv-quick-cta">
            <Icon name="plus" size={16} /> ثبت درخواست جدید
          </Link>

          <div className="drv-quick-last">
            <small>آخرین درخواست من</small>
            {lastReq ? (
              <div className="drv-quick-req">
                <div>
                  <b>{lastReq.title}</b>
                  <small>{lastReq.createdAt} · {lastReq.category}</small>
                </div>
                <span className={`pn-pill tone-${lastStatus.tone}`}>
                  <i aria-hidden="true" />{lastStatus.label}
                </span>
              </div>
            ) : (
              <p className="pn-empty-inline">هنوز درخواستی ثبت نکرده‌اید.</p>
            )}
            <Link href="/driver/requests" className="pn-more">
              مشاهده‌ی همه‌ی درخواست‌ها <Icon name="arrow" size={14} />
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
