"use client";
import { useState } from "react";
import Scene from "./Scene";
import Icon from "./Icon";

const FLEET = [
  { color: "green", name: "سواری ۱۰۴", state: "در حرکت", driver: "ر. احمدی", task: "جلسه در استانداری", speed: "۳۸", fuel: 72 },
  { color: "blue", name: "ون ۲۱۱", type: "van", state: "در مأموریت", driver: "م. کریمی", task: "سرویس کارکنان", speed: "۴۵", fuel: 58 },
  { color: "orange", name: "وانت ۳۲۰", type: "van", state: "نزدیک سرویس", driver: "ح. رضایی", task: "حمل تجهیزات", speed: "۳۱", fuel: 44 },
  { color: "red", name: "سواری ۱۱۷", state: "هشدار مسیر", driver: "س. مرادی", task: "خارج از محدوده‌ی مأموریت", speed: "۵۲", fuel: 36 },
  { color: "green", name: "سواری ۱۳۲", state: "در حرکت", driver: "ن. صادقی", task: "بازگشت به پارکینگ", speed: "۲۹", fuel: 81 },
  { color: "blue", name: "مینی‌بوس ۴۰۲", type: "van", state: "در مأموریت", driver: "ع. موسوی", task: "بازدید پروژه", speed: "۴۰", fuel: 63 },
];

export default function Console() {
  const [i, setI] = useState(0);
  const car = FLEET[i];
  return (
    <div className="console">
      <div className="c-bar">
        <b>نمای زنده‌ی ناوگان</b>
        <span className="c-demo">داده‌ی نمایشی</span>
        <span className="c-hint">برای چرخاندن نقشه، آن را بکشید</span>
      </div>
      <div className="c-body">
        <div className="c-list" role="group" aria-label="انتخاب خودرو">
          {FLEET.map((f, k) => (
            <button key={f.name} aria-pressed={k === i} style={{ "--c": `var(--${f.color})` }} onClick={() => setI(k)}>
              <Icon name="car" size={20} />
              <span><b>{f.name}</b><small>{f.driver}</small></span>
              <em>{f.state}</em>
            </button>
          ))}
        </div>
        <Scene fleet={FLEET} selected={i} onSelect={setI} />
      </div>
      <dl className="c-detail" style={{ "--c": `var(--${car.color})` }} aria-live="polite">
        <div><dt>وضعیت</dt><dd className="status">{car.state}</dd></div>
        <div><dt>مأموریت</dt><dd>{car.task}</dd></div>
        <div><dt>راننده</dt><dd>{car.driver}</dd></div>
        <div><dt>سرعت</dt><dd>{car.speed} کیلومتر در ساعت</dd></div>
        <div><dt>سوخت {car.fuel.toLocaleString("fa-IR")}٪</dt><dd><span className="meter"><i style={{ width: `${car.fuel}%` }} /></span></dd></div>
      </dl>
    </div>
  );
}
