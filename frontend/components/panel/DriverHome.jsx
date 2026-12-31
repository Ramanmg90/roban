"use client";

import { useState } from "react";
import Link from "next/link";
import Icon from "../Icon";
import { usePanel } from "./PanelStore";
import {
  DRIVER_ME, DRIVERS, MISSION_STATUS, REQUEST_STATUS, TIME_LABEL, TODAY_LABEL, VEHICLES, fa,
} from "./data";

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

  return (
    <>
      <div className="pn-head">
        <div>
          <span className="pn-kicker"><i aria-hidden="true" /> پنل راننده</span>
          <h1>سلام، {me.name}؛ آماده‌ی حرکتید؟</h1>
          <p>{TODAY_LABEL} · {TIME_LABEL} — مأموریت‌های امروز، وضعیت خودرو و درخواست‌هایت را یک‌جا ببین.</p>
        </div>
        <div className="pn-actions">
          <Link href="/driver/vehicle" className="btn small line">
            خودروی من <Icon name="car" size={17} />
          </Link>
          <Link href="/driver/requests" className="btn small primary">
            گزارش مشکل <Icon name="plus" size={17} />
          </Link>
        </div>
      </div>

      <section className="pn-mini-stats" aria-label="خلاصه‌ی امروز">
        <div className="pn-mini tone-green">
          <span className="pn-mini-ic" aria-hidden="true"><Icon name="route" size={18} /></span>
          <span><small>مأموریت امروز</small><b>{fa(active.length)}</b></span>
        </div>
        <div className="pn-mini tone-yellow">
          <span className="pn-mini-ic" aria-hidden="true"><Icon name="route" size={18} /></span>
          <span><small>در حال انجام</small><b>{fa(inProgress)}</b></span>
        </div>
        <div className="pn-mini tone-green">
          <span className="pn-mini-ic" aria-hidden="true"><Icon name="fuel" size={18} /></span>
          <span><small>سوخت باک</small><b>{fa(car.fuel)}٪</b></span>
        </div>
        <div className="pn-mini tone-yellow">
          <span className="pn-mini-ic" aria-hidden="true"><Icon name="spark" size={18} /></span>
          <span><small>امتیاز رانندگی</small><b>{fa(me.score)}</b></span>
        </div>
      </section>

      {notice && (
        <div className="pn-notice" role="status">
          <Icon name="check" size={16} />
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice("")} aria-label="بستن پیام">
            <Icon name="close" size={14} />
          </button>
        </div>
      )}

      <div className="pn-row pn-row-3">
        <section className="pn-card drv-today" aria-labelledby="drv-today-title">
          <div className="pn-card-head">
            <div>
              <h2 id="drv-today-title">مأموریت امروز</h2>
              <p>{active.length ? `${fa(active.length)} مأموریت فعال برای امروز` : "مأموریت فعالی برای امروز ثبت نشده"}</p>
            </div>
            <Link href="/driver/missions" className="pn-more">همه‌ی مأموریت‌ها <Icon name="arrow" size={14} /></Link>
          </div>

          {current ? (
            <article className={`drv-mission tone-${st.tone}`}>
              <div className="drv-mission-top">
                <span className="drv-mission-ic" aria-hidden="true"><Icon name="route" size={22} /></span>
                <div className="drv-mission-title">
                  <b>{current.title}</b>
                  <small>مأموریت #{fa(current.id)} · {current.time}</small>
                </div>
                <span className="pn-pill"><i aria-hidden="true" />{st.label}</span>
              </div>

              <div className="drv-route">
                <span className="drv-stop">
                  <i aria-hidden="true" />
                  <small>مبدأ</small>
                  <b>{current.origin}</b>
                </span>
                <Icon name="arrow" size={18} />
                <span className="drv-stop">
                  <i aria-hidden="true" />
                  <small>مقصد</small>
                  <b>{current.dest}</b>
                </span>
              </div>

              <div className="drv-mission-meta">
                <span>
                  <Icon name="car" size={16} />
                  <span><b>{car.name}</b><small>پلاک {car.plate}</small></span>
                </span>
                <span>
                  <Icon name="clock" size={16} />
                  <span><b>{current.time}</b><small>ساعت حرکت</small></span>
                </span>
                <span>
                  <Icon name="user" size={16} />
                  <span><b>{current.requester}</b><small>درخواست‌کننده</small></span>
                </span>
              </div>

              <div className="drv-mission-foot">
                {current.status === "inprogress" && (
                  <button
                    type="button"
                    className="btn primary drv-go"
                    onClick={() => act(current.id, finishMission, `مأموریت ${fa(current.id)} پایان یافت.`)}
                  >
                    <Icon name="check" size={18} /> پایان مأموریت
                  </button>
                )}
                {current.status === "approved" && (
                  <button
                    type="button"
                    className="btn primary drv-go"
                    onClick={() => act(current.id, startMission, `مأموریت ${fa(current.id)} آغاز شد.`)}
                  >
                    <Icon name="route" size={18} /> شروع مأموریت
                  </button>
                )}
                {current.status === "pending" && (
                  <span className="drv-wait"><Icon name="clock" size={16} /> در انتظار تأیید مدیر ناوگان</span>
                )}
                <Link href="/driver/missions" className="btn small line">جزئیات مأموریت‌ها</Link>
              </div>
            </article>
          ) : (
            <div className="pn-empty pn-empty-slim">
              <span className="pn-empty-ic" aria-hidden="true"><Icon name="check" size={24} /></span>
              <b>امروز مأموریتی ندارید</b>
              <p>اگر مأموریت جدیدی به شما واگذار شود، همین‌جا نمایش داده می‌شود.</p>
            </div>
          )}

          {others.length > 0 && (
            <div className="drv-others">
              <small className="drv-others-label">سایر مأموریت‌های امروز</small>
              <div className="pn-mlist">
                {others.map((m) => {
                  const meta = MISSION_STATUS[m.status];
                  return (
                    <div className={`pn-mrow tone-${meta.tone}`} key={m.id}>
                      <span className="pn-mrow-ic" aria-hidden="true"><Icon name="route" size={17} /></span>
                      <div className="pn-mrow-txt">
                        <b>{m.title} <span className="pn-id">#{fa(m.id)}</span></b>
                        <small>{m.time} · {m.origin} ← {m.dest}</small>
                      </div>
                      <span className="pn-pill"><i aria-hidden="true" />{meta.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        <div className="pn-stack">
          <section className="pn-card" aria-labelledby="drv-car-title">
            <div className="pn-card-head">
              <div>
                <h2 id="drv-car-title">خودروی من</h2>
                <p>{car.type} · خودروی تخصیصی شما</p>
              </div>
              <Link href="/driver/vehicle" className="pn-more">جزئیات <Icon name="arrow" size={14} /></Link>
            </div>

            <div className={`drv-car-mini tone-${car.tone}`}>
              <span className="drv-car-ic" aria-hidden="true"><Icon name="car" size={24} /></span>
              <div className="drv-car-mini-txt">
                <b>{car.name}</b>
                <small>پلاک {car.plate}</small>
              </div>
              <span className="pn-pill"><i aria-hidden="true" />{car.status}</span>
            </div>

            <div className="drv-gauges">
              <div className="drv-gauge">
                <small>سوخت باک</small>
                <b>{fa(car.fuel)}٪</b>
                <span className={`pn-fuel tone-${fuelTone}`}>
                  <span className="pn-fuel-bar" aria-hidden="true"><i style={{ "--w": `${car.fuel}%` }} /></span>
                </span>
              </div>
              <div className="drv-gauge">
                <small>کیلومتر کارکرد</small>
                <b>{fa(car.km)}</b>
                <em>کیلومتر</em>
              </div>
              <div className="drv-gauge">
                <small>تا سرویس بعدی</small>
                <b className={car.serviceLeft <= 600 ? "pn-soon" : ""}>{fa(car.serviceLeft)}</b>
                <em>کیلومتر</em>
              </div>
            </div>
          </section>

          <section className="pn-card" aria-labelledby="drv-req-title">
            <div className="pn-card-head">
              <div>
                <h2 id="drv-req-title">درخواست‌های من</h2>
                <p>{openReqs ? `${fa(openReqs)} درخواست در جریان` : "درخواست بازی ندارید"}</p>
              </div>
              <Link href="/driver/requests" className="pn-more">ثبت درخواست <Icon name="arrow" size={14} /></Link>
            </div>

            {myReqs.length === 0 ? (
              <div className="pn-empty pn-empty-slim">
                <span className="pn-empty-ic" aria-hidden="true"><Icon name="log" size={22} /></span>
                <b>هنوز درخواستی ثبت نکرده‌اید</b>
                <p>مشکل خودرو یا درخواست سرویس را از صفحه‌ی درخواست‌ها ثبت کنید.</p>
              </div>
            ) : (
              <div className="pn-feed-list drv-req-mini">
                {myReqs.slice(0, 3).map((r) => {
                  const rs = REQUEST_STATUS[r.status] || REQUEST_STATUS.pending;
                  return (
                    <div className={`pn-feed-row tone-${rs.tone}`} key={r.id}>
                      <i aria-hidden="true" />
                      <div className="drv-feed-txt">
                        <b>{r.title}</b>
                        <small>{r.category} · {r.createdAt}</small>
                      </div>
                      <span className="pn-pill"><i aria-hidden="true" />{rs.label}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
