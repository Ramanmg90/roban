// داده‌ی نمایشی پنل روبان
// تا زمانی که API ماژول‌های پنل در دسترس نباشد، همه‌ی نماها با همین داده کار می‌کنند
// و اعداد با پیش‌نمایش‌های صفحه‌ی اصلی و ورود هم‌خوان هستند (۴۸ خودرو: ۳۱ آماده، ۱۲ مأموریت، ۳ سرویس، ۲ هشدار).

export const TODAY_LABEL = "سه‌شنبه ۸ دی";
export const TIME_LABEL = "۱۰:۴۲";

const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
export const faDigits = (v) =>
  String(v)
    .replace(/\d/g, (d) => FA_DIGITS[+d])
    .replace(/\./g, "٫");
export const fa = (n) => Number(n).toLocaleString("fa-IR");

// ساعت را به شکل «۱۰:۳۰» برمی‌گرداند؛ اگر نامعتبر بود null
export function normalizeTime(raw) {
  const s = String(raw || "")
    .trim()
    .replace(/[۰-۹]/g, (d) => String(FA_DIGITS.indexOf(d)));
  const m = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(s);
  return m ? `${m[1].padStart(2, "0")}:${m[2]}` : null;
}
export const toFaTime = (hhmm) => faDigits(hhmm);

export const MISSION_STATUS = {
  pending: { label: "منتظر تأیید", tone: "orange" },
  approved: { label: "تأییدشده", tone: "green" },
  inprogress: { label: "در حال انجام", tone: "yellow" },
  done: { label: "پایان‌یافته", tone: "muted" },
  canceled: { label: "لغو‌شده", tone: "red" },
};

export const TONE_META = {
  green: { label: "آماده", icon: "check" },
  yellow: { label: "در مأموریت", icon: "route" },
  orange: { label: "نیاز به سرویس", icon: "wrench" },
  red: { label: "هشدار", icon: "alert" },
};

/* ---------- رانندگان (۴۸ نفر: ۴۲ معتبر، ۵ نزدیک به تمدید، ۱ نیازمند بررسی) ---------- */
const BASE_DRIVER_ROWS = [
  // نام، گواهینامه تا، شیفت، امتیاز، رنگ وضعیت، برچسب وضعیت
  ["ر. احمدی", "۱۴۰۸/۰۳", "صبح", 92, "green", "معتبر"],
  ["م. کریمی", "۱۴۰۷/۱۱", "صبح", 78, "yellow", "نزدیک به تمدید"],
  ["ح. رضایی", "۱۴۰۷/۰۶", "صبح", 84, "green", "معتبر"],
  ["س. مرادی", "۱۴۰۵/۱۱", "عصر", 49, "red", "نیازمند بررسی"],
  ["ن. صادقی", "۱۴۰۸/۰۱", "عصر", 90, "green", "معتبر"],
  ["ع. موسوی", "۱۴۰۶/۰۹", "عصر", 88, "green", "معتبر"],
];

const DRIVER_FIRSTS = [
  "ا.", "ب.", "پ.", "ت.", "ج.", "چ.", "خ.", "د.", "ذ.", "ر.", "ز.", "ژ.",
  "س.", "ش.", "ص.", "ض.", "ط.", "ظ.", "ع.", "غ.", "ف.", "ق.", "ک.", "گ.",
  "ل.", "م.", "ن.", "و.", "ه.", "ی.", "آ.", "ح.",
];
const DRIVER_LASTS = [
  "احمدی", "کریمی", "رضایی", "صادقی", "مرادی", "موسوی", "کاظمی", "رستمی",
  "نوروزی", "شریفی", "قاسمی", "توکلی", "بهرامی", "جباری", "حیدری", "رحیمی",
  "سعیدی", "امینی", "بابایی", "پارسا", "ثقفی", "خسروی", "دهقان", "ذاکری",
  "رنجبر", "زارع", "سلطانی", "طاهری", "عباسی", "غفاری", "فرهادی", "قربانی",
  "کوهی", "گلستانی", "لطفی", "مهدوی", "نصیری", "وحیدی", "هاشمی", "یزدانی",
  "آذری", "بختیاری", "پیروز", "ترابی", "جلالی", "چراغی", "حسینی", "داودی",
];

const rawDrivers = BASE_DRIVER_ROWS.map(([name, license, shift, score, tone, status], i) => ({
  id: `d${i + 1}`, name, license, shift, score, tone, status,
}));

{
  const used = new Set(rawDrivers.map((d) => d.name));
  const names = [];
  for (let k = 0; used.size < 48 && k < 600; k++) {
    const first = DRIVER_FIRSTS[k % DRIVER_FIRSTS.length];
    const last = DRIVER_LASTS[(k * 7 + Math.floor(k / DRIVER_FIRSTS.length) * 3) % DRIVER_LASTS.length];
    const name = `${first} ${last}`;
    if (used.has(name)) continue;
    used.add(name);
    names.push(name);
  }
  const yellowAt = new Set([8, 14, 21, 29]);
  const yellowLicenses = ["۱۴۰۵/۱۲", "۱۴۰۶/۰۱", "۱۴۰۶/۰۲", "۱۴۰۶/۰۳", "۱۴۰۶/۰۴"];
  names.forEach((name, j) => {
    const i = 6 + j;
    const isYellow = yellowAt.has(i);
    const tone = isYellow ? "yellow" : "green";
    const month = String(1 + ((i * 5) % 12)).padStart(2, "0");
    const license = isYellow
      ? yellowLicenses[(i - 8) % yellowLicenses.length]
      : `${faDigits(1406 + ((i * 3) % 5))}/${faDigits(month)}`;
    rawDrivers.push({
      id: `d${i + 1}`,
      name,
      license,
      shift: ["صبح", "عصر", "شب"][i % 3],
      score: isYellow ? 66 + ((i * 3) % 11) : 74 + ((i * 7) % 24),
      tone,
      status: isYellow ? "نزدیک به تمدید" : "معتبر",
    });
  });
}

/* ---------- خودروها (۴۸ دستگاه: ۳۱ آماده، ۱۲ در مأموریت، ۳ نیاز به سرویس، ۲ هشدار) ---------- */
const BASE_VEHICLES = [
  { name: "سواری ۱۰۴", type: "سواری", plate: "۱۲ ب ۴۵۷", tone: "green", status: "آماده", km: 68240, fuel: 78, serviceLeft: 5200, insuranceDays: 120 },
  { name: "ون ۲۱۱", type: "ون", plate: "۳۴ ج ۸۱۲", tone: "yellow", status: "در مأموریت", km: 112500, fuel: 54, serviceLeft: 3100, insuranceDays: 9 },
  { name: "وانت ۳۲۰", type: "وانت", plate: "۵۶ د ۲۹۴", tone: "orange", status: "نیاز به سرویس", km: 94580, fuel: 41, serviceLeft: 420, insuranceDays: 64 },
  { name: "سواری ۱۱۷", type: "سواری", plate: "۷۸ س ۶۳۱", tone: "red", status: "هشدار", km: 121400, fuel: 23, serviceLeft: 900, insuranceDays: 24 },
  { name: "سواری ۱۳۲", type: "سواری", plate: "۹۰ ط ۱۵۸", tone: "green", status: "آماده", km: 41070, fuel: 88, serviceLeft: 6100, insuranceDays: 150 },
  { name: "مینی‌بوس ۴۰۲", type: "مینی‌بوس", plate: "۲۲ ق ۷۴۰", tone: "yellow", status: "در مأموریت", km: 77850, fuel: 62, serviceLeft: 4300, insuranceDays: 97 },
];

const VEHICLE_TYPES = ["سواری", "ون", "وانت", "سواری", "مینی‌بوس", "سواری", "وانت"];
const PLATE_LETTERS = ["ب", "ج", "د", "س", "ص", "ط", "ق", "ل", "م", "ن", "و", "ه", "ی"];

export const VEHICLES = [
  ...BASE_VEHICLES.map((v, i) => ({
    id: `v${i + 1}`,
    ...v,
    driver: rawDrivers[i].name,
  })),
];

{
  // ۴۲ خودروی دیگر: ۲۹ آماده، ۱۰ در مأموریت، ۲ نیاز به سرویس، ۱ هشدار
  const tones = Array(42).fill("green");
  [1, 5, 9, 13, 18, 22, 27, 31, 36, 40].forEach((k) => { tones[k] = "yellow"; });
  [4, 30].forEach((k) => { tones[k] = "orange"; });
  tones[17] = "red";
  tones.forEach((tone, j) => {
    const i = 6 + j;
    const type = VEHICLE_TYPES[j % VEHICLE_TYPES.length];
    const num = 501 + j * 7;
    const km = Math.round((14200 + ((j * 7919 + 1300) % 138000)) / 10) * 10;
    const fuel = tone === "red" ? 22 : tone === "orange" ? 30 + (j % 12) : 24 + ((j * 17 + 11) % 74);
    const serviceLeft = tone === "orange" ? 180 + (j % 6) * 90 : tone === "red" ? 400 : 700 + ((j * 613) % 6800);
    const insuranceDays = tone === "red" ? 14 : tone === "orange" ? 38 : tone === "yellow" ? 25 + ((j * 7) % 50) : 60 + ((j * 13) % 200);
    VEHICLES.push({
      id: `v${i + 1}`,
      name: `${type} ${faDigits(num)}`,
      type,
      plate: `${faDigits(10 + ((j * 7) % 80))} ${PLATE_LETTERS[j % PLATE_LETTERS.length]} ${faDigits(100 + ((j * 137) % 900))}`,
      tone,
      status: TONE_META[tone].label,
      km,
      fuel,
      serviceLeft,
      insuranceDays,
      driver: rawDrivers[i].name,
    });
  });
}

export const DRIVERS = rawDrivers.map((d, i) => ({ ...d, vehicle: VEHICLES[i]?.name || "—" }));

export const FLEET_COUNTS = {
  green: VEHICLES.filter((v) => v.tone === "green").length,
  yellow: VEHICLES.filter((v) => v.tone === "yellow").length,
  orange: VEHICLES.filter((v) => v.tone === "orange").length,
  red: VEHICLES.filter((v) => v.tone === "red").length,
};
export const DRIVER_COUNTS = {
  green: DRIVERS.filter((d) => d.tone === "green").length,
  yellow: DRIVERS.filter((d) => d.tone === "yellow").length,
  red: DRIVERS.filter((d) => d.tone === "red").length,
};
export const FLEET_TOTAL = VEHICLES.length;

/* ---------- مأموریت‌ها ---------- */
export const MISSIONS = [
  { id: 147, title: "جلسه در استانداری", time: "۰۹:۰۰", date: "امروز", origin: "ساختمان مرکزی", dest: "استانداری", vehicle: "سواری ۱۰۴", driver: "ر. احمدی", requester: "واحد روابط عمومی", status: "inprogress" },
  { id: 148, title: "تحویل اسناد", time: "۱۱:۳۰", date: "امروز", origin: "ساختمان مرکزی", dest: "اداره‌ی پست", vehicle: "تعیین‌نشده", driver: "—", requester: "واحد اداری", status: "pending" },
  { id: 149, title: "بازدید پروژه", time: "۰۷:۴۵", date: "امروز", origin: "ساختمان مرکزی", dest: "سایت پروژه", vehicle: "مینی‌بوس ۴۰۲", driver: "ع. موسوی", requester: "واحد فنی", status: "inprogress" },
  { id: 150, title: "جابه‌جایی کارکنان", time: "۰۷:۰۰", date: "امروز", origin: "ساختمان مرکزی", dest: "شعبه‌ی مرکزی", vehicle: "سواری ۱۳۲", driver: "ن. صادقی", requester: "واحد سرمایه‌ی انسانی", status: "approved" },
  { id: 145, title: "دیدار با تأمین‌کننده", time: "۱۰:۰۰", date: "امروز", origin: "ساختمان مرکزی", dest: "شهرک صنعتی", vehicle: "ون ۲۱۱", driver: "م. کریمی", requester: "واحد تدارکات", status: "inprogress" },
  { id: 151, title: "ارسال نمونه‌ها", time: "۱۳:۳۰", date: "امروز", origin: "آزمایشگاه", dest: "اداره‌ی استاندارد", vehicle: "تعیین‌نشده", driver: "—", requester: "واحد کنترل کیفیت", status: "pending" },
  { id: 146, title: "بازدید نمایشگاه", time: "۱۴:۰۰", date: "امروز", origin: "ساختمان مرکزی", dest: "نمایشگاه بین‌المللی", vehicle: "سواری ۱۱۷", driver: "س. مرادی", requester: "واحد بازاریابی", status: "approved" },
  { id: 144, title: "خرید تجهیزات", time: "۰۸:۱۵", date: "امروز", origin: "ساختمان مرکزی", dest: "بازار مرکزی", vehicle: "وانت ۳۲۰", driver: "ح. رضایی", requester: "واحد تدارکات", status: "done" },
  { id: 143, title: "اخذ مجوز پروژه", time: "۱۱:۰۰", date: "دیروز", origin: "ساختمان مرکزی", dest: "شهرداری", vehicle: "سواری ۱۰۴", driver: "ر. احمدی", requester: "واحد حقوقی", status: "done" },
  { id: 142, title: "حمل تجهیزات دفتری", time: "۰۹:۳۰", date: "دیروز", origin: "انبار مرکزی", dest: "ساختمان مرکزی", vehicle: "وانت ۳۲۰", driver: "ح. رضایی", requester: "واحد پشتیبانی", status: "done" },
];

/* ---------- سوخت و نگهداری ---------- */
export const MAINTENANCE = [
  { id: "mt1", title: "بیمه‌ی شخص ثالث", vehicle: "ون ۲۱۱", due: "۹ روز", urgency: "urgent", urgencyLabel: "فوری", tone: "red", done: false },
  { id: "mt2", title: "شمع و وایر", vehicle: "سواری ۱۱۷", due: "۱۴۰ کیلومتر", urgency: "urgent", urgencyLabel: "فوری", tone: "red", done: false },
  { id: "mt3", title: "تعویض روغن", vehicle: "وانت ۳۲۰", due: "۴۲۰ کیلومتر", urgency: "soon", urgencyLabel: "نزدیک", tone: "orange", done: false },
  { id: "mt4", title: "معاینه‌ی فنی", vehicle: "سواری ۱۱۷", due: "۲۴ روز", urgency: "soon", urgencyLabel: "نزدیک", tone: "yellow", done: false },
  { id: "mt5", title: "ترمز و لنت", vehicle: "ون ۲۱۱", due: "۱٬۲۰۰ کیلومتر", urgency: "soon", urgencyLabel: "نزدیک", tone: "orange", done: false },
  { id: "mt6", title: "لاستیک", vehicle: "سواری ۱۰۴", due: "۸٬۰۰۰ کیلومتر", urgency: "normal", urgencyLabel: "عادی", tone: "green", done: false },
  { id: "mt7", title: "باتری", vehicle: "سواری ۱۳۲", due: "۷۵ روز", urgency: "normal", urgencyLabel: "عادی", tone: "green", done: false },
  { id: "mt8", title: "فیلتر هوا", vehicle: "مینی‌بوس ۴۰۲", due: "۲٬۵۰۰ کیلومتر", urgency: "normal", urgencyLabel: "عادی", tone: "green", done: false },
  { id: "mt9", title: "بیمه‌ی بدنه", vehicle: "سواری ۱۰۴", due: "۴۵ روز", urgency: "normal", urgencyLabel: "عادی", tone: "green", done: false },
  { id: "mt10", title: "سرویس کامل", vehicle: "مینی‌بوس ۴۰۲", due: "۳۵ روز", urgency: "normal", urgencyLabel: "عادی", tone: "green", done: false },
  { id: "mt11", title: "تعویض فیلتر سوخت", vehicle: "ون ۲۱۱", due: "۴٬۳۰۰ کیلومتر", urgency: "normal", urgencyLabel: "عادی", tone: "green", done: true },
  { id: "mt12", title: "تنظیم باد لاستیک", vehicle: "سواری ۱۳۲", due: "۱٬۱۰۰ کیلومتر", urgency: "normal", urgencyLabel: "عادی", tone: "green", done: false },
];

/* ---------- فعالیت‌ها، اعلان‌ها و نمودار هفته ---------- */
export const FEED = [
  { id: "f1", tone: "green", title: "مأموریت ۱۴۲ تأیید شد", sub: "سواری ۱۰۴ · ۱۰:۳۸" },
  { id: "f2", tone: "orange", title: "سررسید سرویس وانت ۳۲۰", sub: "تا ۳ روز آینده" },
  { id: "f3", tone: "red", title: "خارج از محدوده‌ی مأموریت", sub: "سواری ۱۱۷ · ۱۰:۲۱" },
  { id: "f4", tone: "yellow", title: "مأموریت جدید ثبت شد", sub: "مینی‌بوس ۴۰۲ · ۱۰:۱۵" },
  { id: "f5", tone: "green", title: "سواری ۱۳۲ به پارکینگ بازگشت", sub: "۱۰:۰۲" },
];

export const NOTIFICATIONS = [
  { id: "n1", tone: "red", icon: "alert", title: "خارج از محدوده‌ی مأموریت", sub: "سواری ۱۱۷ · ۱۰:۲۱" },
  { id: "n2", tone: "red", icon: "shield", title: "بیمه‌ی ون ۲۱۱ تا ۹ روز دیگر منقضی می‌شود", sub: "سررسید فوری · نیازمند تمدید" },
  { id: "n3", tone: "orange", icon: "wrench", title: "تعویض روغن وانت ۳۲۰", sub: "۴۲۰ کیلومتر تا سررسید" },
];

export const WEEK_CHART = [
  { day: "ش", value: 4, tone: "orange" },
  { day: "ی", value: 6, tone: "yellow" },
  { day: "د", value: 5, tone: "green" },
  { day: "س", value: 7, tone: "yellow" },
  { day: "چ", value: 4, tone: "orange" },
  { day: "پ", value: 2, tone: "green" },
];

/* ---------- پنل راننده (نمونه: ر. احمدی / سواری ۱۰۴) ---------- */
export const DRIVER_ME = {
  id: DRIVERS[0].id,
  name: DRIVERS[0].name,
  license: DRIVERS[0].license,
  shift: DRIVERS[0].shift,
  score: DRIVERS[0].score,
  tone: DRIVERS[0].tone,
  status: DRIVERS[0].status,
  vehicle: VEHICLES[0].name,
};

export const DRIVER_NOTIFICATIONS = [
  { id: "dn1", tone: "yellow", icon: "route", title: "مأموریت ۱۴۷ در حال انجام است", sub: "سواری ۱۰۴ · استانداری" },
  { id: "dn2", tone: "orange", icon: "wrench", title: "سررسید «لاستیک» سواری ۱۰۴", sub: "۸٬۰۰۰ کیلومتر تا سررسید" },
  { id: "dn3", tone: "green", icon: "shield", title: "بیمه‌ی سواری ۱۰۴ فعال است", sub: "۱۲۰ روز تا انقضا" },
];

export const REQUEST_STATUS = {
  pending: { label: "در انتظار بررسی", tone: "orange" },
  reviewing: { label: "در حال بررسی", tone: "yellow" },
  done: { label: "انجام‌شده", tone: "green" },
};

export const REQUEST_URGENCY = {
  urgent: { label: "فوری", tone: "red" },
  soon: { label: "نزدیک", tone: "orange" },
  normal: { label: "عادی", tone: "green" },
};

export const REQUEST_CATEGORIES = [
  { id: "فنی", icon: "wrench" },
  { id: "سرویس", icon: "sliders" },
  { id: "سوخت", icon: "fuel" },
  { id: "بیمه و مدارک", icon: "shield" },
  { id: "سایر", icon: "info" },
];

export const categoryIcon = (id) => REQUEST_CATEGORIES.find((c) => c.id === id)?.icon || "info";

export const REQUESTS = [
  {
    id: "rq1", driver: "ر. احمدی", vehicle: "سواری ۱۰۴", title: "بررسی صدای جلوبندی",
    category: "فنی", note: "هنگام عبور از دست‌انداز، صدای تق‌تق از جلوی خودرو شنیده می‌شود.",
    urgency: "soon", createdAt: "امروز · ۰۸:۲۰", status: "reviewing",
  },
  {
    id: "rq2", driver: "م. کریمی", vehicle: "ون ۲۱۱", title: "درخواست تعویض لاستیک",
    category: "سرویس", note: "آج لاستیک‌های جلو کم شده است.",
    urgency: "urgent", createdAt: "امروز · ۰۷:۵۰", status: "pending",
  },
  {
    id: "rq3", driver: "ن. صادقی", vehicle: "سواری ۱۳۲", title: "گزارش کمبود سوخت",
    category: "سوخت", note: "باک خودرو کمتر از یک‌چهارم است.",
    urgency: "normal", createdAt: "دیروز · ۱۶:۱۰", status: "done",
  },
  {
    id: "rq4", driver: "ع. موسوی", vehicle: "مینی‌بوس ۴۰۲", title: "تمدید بیمه‌ی شخص ثالث",
    category: "بیمه و مدارک", note: "",
    urgency: "soon", createdAt: "دیروز · ۱۴:۳۰", status: "pending",
  },
];

/* ---------- سازمان‌ها، طرح‌ها، مدیران سازمان و گزارش فعالیت (پنل مدیر کل) ---------- */
// مدیر کل فقط در سطح پلتفرم کار می‌کند: سازمان‌های مشترک، طرح و اشتراکشان و حساب مدیر هر سازمان.
// جزئیات عملیاتی ناوگان (خودرو، مأموریت، راننده) در پنل مدیر ناوگان و راننده می‌ماند.
export const ORG_PLANS = {
  starter: { label: "پایه", tone: "green", vehicles: 15, users: 20 },
  pro: { label: "حرفه‌ای", tone: "yellow", vehicles: 60, users: 60 },
  enterprise: { label: "سازمانی", tone: "orange", vehicles: 300, users: 500 },
};
export const ORG_PLAN_IDS = ["starter", "pro", "enterprise"];

export const ORG_STATUS = {
  active: { label: "فعال", tone: "green" },
  trial: { label: "دوره آزمایشی", tone: "yellow" },
  suspended: { label: "معلق", tone: "red" },
};

// روزهای باقی‌مانده تا تمدید اشتراک؛ عدد منفی یعنی از موعد گذشته است.
export const dueLabel = (days) => {
  const d = Number(days) || 0;
  if (d > 0) return `${fa(d)} روز دیگر`;
  if (d === 0) return "امروز";
  return `${fa(-d)} روز پیش`;
};

// سازمان نیازمند توجه: معلق شده یا کمتر از یک هفته تا پایان اشتراکش مانده.
export const orgNeedsAttention = (org) => org.status === "suspended" || org.daysLeft <= 7;

export const ORGS = [
  { id: "org1", name: "سازمان نمونه", code: "ROBAN-001", industry: "حمل‌ونقل شهری", city: "تهران", plan: "enterprise", status: "active", manager: "م. کریمی", managerEmail: "m.karimi@roban.ir", phone: "۰۲۱-۸۸۷۷۶۶۵۰", vehicles: 48, drivers: 42, users: 56, seats: 60, daysLeft: 74, createdAt: "۱۴۰۴/۰۱/۲۰", note: "ناوگان مرکزی" },
  { id: "org2", name: "شهرداری منطقه ۳", code: "ROBAN-002", industry: "خدمات شهری", city: "تهران", plan: "pro", status: "active", manager: "س. رستمی", managerEmail: "s.rostami@m3.ir", phone: "۰۲۱-۸۸۴۴۲۱۱۰", vehicles: 34, drivers: 29, users: 38, seats: 50, daysLeft: 41, createdAt: "۱۴۰۳/۱۱/۰۵", note: "" },
  { id: "org3", name: "پخش دارویی آرین", code: "ROBAN-003", industry: "پخش و لجستیک", city: "اصفهان", plan: "pro", status: "trial", manager: "م. رضایی", managerEmail: "m.rezaei@arian-pharma.ir", phone: "۰۳۱-۳۶۶۵۴۴۲۲", vehicles: 12, drivers: 11, users: 14, seats: 25, daysLeft: 11, createdAt: "۱۴۰۴/۱۰/۲۸", note: "دوره آزمایشی ۳۰ روزه" },
  { id: "org4", name: "حمل‌ونقل بین‌شهری پارس", code: "ROBAN-004", industry: "مسافربری", city: "شیراز", plan: "starter", status: "active", manager: "ع. موسوی", managerEmail: "a.mousavi@parstrans.ir", phone: "۰۷۱-۳۲۲۴۴۵۵۶", vehicles: 9, drivers: 8, users: 11, seats: 15, daysLeft: 3, createdAt: "۱۴۰۴/۰۷/۲۰", note: "تمدید نزدیک است" },
  { id: "org5", name: "فولاد و صنایع جنوب", code: "ROBAN-005", industry: "صنعتی", city: "اهواز", plan: "enterprise", status: "suspended", manager: "ح. قاسمی", managerEmail: "h.ghasemi@joob.ir", phone: "۰۶۱-۳۳۳۳۴۴۵۵", vehicles: 22, drivers: 19, users: 24, seats: 40, daysLeft: -31, createdAt: "۱۴۰۳/۰۶/۱۵", note: "تعلیق به‌دلیل تسویه‌نشدن صورتحساب" },
  { id: "org6", name: "بیمارستان مهر", code: "ROBAN-006", industry: "بهداشت و درمان", city: "کرج", plan: "starter", status: "trial", manager: "ن. صادقی", managerEmail: "n.sadeghi@mehrhosp.ir", phone: "۰۲۱-۵۵۴۴۳۳۲۲", vehicles: 6, drivers: 5, users: 8, seats: 12, daysLeft: 14, createdAt: "۱۴۰۵/۰۱/۰۱", note: "دوره آزمایشی" },
  { id: "org7", name: "کشت و صنعت زاگرس", code: "ROBAN-007", industry: "کشاورزی", city: "کرمانشاه", plan: "pro", status: "suspended", manager: "ک. بهرامی", managerEmail: "k.bahrami@zagros-ag.ir", phone: "۰۸۳-۳۳۴۴۵۵۶۶", vehicles: 16, drivers: 14, users: 19, seats: 25, daysLeft: -42, createdAt: "۱۴۰۴/۰۲/۱۰", note: "غیرفعال‌سازی موقت به درخواست سازمان" },
];

// مدیران سازمان‌ها: حساب اصلی هر سازمان که مدیر کل با آن در ارتباط است.
export const USERS = [
  { id: "u1", name: "م. کریمی", username: "m.karimi@roban.ir", orgId: "org1", active: true, lastLogin: "امروز · ۰۷:۴۰" },
  { id: "u2", name: "س. رستمی", username: "s.rostami@m3.ir", orgId: "org2", active: true, lastLogin: "امروز · ۰۸:۱۵" },
  { id: "u3", name: "م. رضایی", username: "m.rezaei@arian-pharma.ir", orgId: "org3", active: true, lastLogin: "دیروز · ۱۶:۰۵" },
  { id: "u4", name: "ع. موسوی", username: "a.mousavi@parstrans.ir", orgId: "org4", active: true, lastLogin: "امروز · ۰۶:۵۰" },
  { id: "u5", name: "ح. قاسمی", username: "h.ghasemi@joob.ir", orgId: "org5", active: false, lastLogin: "۹ روز پیش" },
  { id: "u6", name: "ن. صادقی", username: "n.sadeghi@mehrhosp.ir", orgId: "org6", active: true, lastLogin: "دیروز · ۱۶:۲۰" },
  { id: "u7", name: "ک. بهرامی", username: "k.bahrami@zagros-ag.ir", orgId: "org7", active: false, lastLogin: "۱۴ روز پیش" },
];

export const AUDIT_KINDS = {
  org: { label: "سازمان‌ها", tone: "yellow" },
  account: { label: "حساب‌های سازمان", tone: "orange" },
  session: { label: "ورود و امنیت", tone: "green" },
};

export const AUDIT = [
  { id: "a1", role: "admin", kind: "org", action: "تمدید اشتراک سازمان", target: "حمل‌ونقل بین‌شهری پارس · ۳۰ روز", tone: "green", time: "۱۰:۴۲" },
  { id: "a2", role: "admin", kind: "account", action: "غیرفعال‌سازی مدیر سازمان", target: "ح. قاسمی · فولاد و صنایع جنوب", tone: "red", time: "۱۰:۱۸" },
  { id: "a3", role: "admin", kind: "org", action: "تعلیق سازمان", target: "فولاد و صنایع جنوب · تسویه‌نشدن صورتحساب", tone: "red", time: "۰۹:۵۵" },
  { id: "a4", role: "admin", kind: "org", action: "تغییر طرح سازمان", target: "شهرداری منطقه ۳ → حرفه‌ای", tone: "yellow", time: "۰۹:۳۲" },
  { id: "a5", role: "admin", kind: "org", action: "ساخت سازمان", target: "بیمارستان مهر · پایه · دوره آزمایشی", tone: "orange", time: "۰۹:۱۰" },
  { id: "a6", role: "admin", kind: "account", action: "افزودن مدیر سازمان", target: "ن. صادقی · بیمارستان مهر", tone: "orange", time: "۰۸:۵۰" },
  { id: "a7", role: "admin", kind: "org", action: "فعال‌سازی سازمان", target: "حمل‌ونقل بین‌شهری پارس · دسترسی سازمان باز شد", tone: "green", time: "۰۸:۳۰" },
  { id: "a8", role: "admin", kind: "session", action: "ورود موفق", target: "مدیر کل سامانه · مرورگر کروم", tone: "green", time: "۰۸:۱۵" },
  { id: "a9", role: "admin", kind: "account", action: "فعال‌سازی مدیر سازمان", target: "ک. بهرامی · کشت و صنعت زاگرس", tone: "green", time: "۰۸:۰۵" },
];
