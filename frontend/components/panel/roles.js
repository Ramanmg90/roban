// نقش‌ها، نشست کاربر و مسیرهای سه پنل روبان:
// ۱) مدیر کل (/admin) — مدیریت سازمان‌های مشترک و اشتراک‌ها (بدون جزئیات عملیاتی ناوگان)
// ۲) مدیر ناوگان (/manager)  ۳) راننده (/driver)

export const API = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");

export const TOKEN_KEY = "roban.auth.token";
export const REFRESH_KEY = "roban.auth.refresh";
export const ROLE_KEY = "roban.auth.role";
export const NAME_KEY = "roban.auth.name";

export const ROLE_IDS = ["admin", "manager", "driver"];

export const ROLE_META = {
  admin: {
    id: "admin",
    label: "مدیر کل",
    title: "پنل مدیر کل",
    user: "مدیر کل سامانه",
    sub: "مدیریت سازمان‌ها و اشتراک‌ها",
    org: "کنترل سازمان‌های مشترک",
    home: "/admin",
    icon: "shield",
    tone: "orange",
  },
  manager: {
    id: "manager",
    label: "مدیر ناوگان",
    title: "پنل مدیر ناوگان",
    user: "مدیر ناوگان",
    sub: "خودروها، رانندگان و مأموریت‌ها",
    org: "ناوگان مرکزی · ۴۸ خودرو",
    home: "/manager",
    icon: "building",
    tone: "yellow",
  },
  driver: {
    id: "driver",
    label: "راننده",
    title: "پنل راننده",
    user: "ر. احمدی",
    sub: "راننده · سواری ۱۰۴",
    org: "راننده · سواری ۱۰۴",
    home: "/driver",
    icon: "car",
    tone: "green",
  },
};

export const MANAGER_PATHS = ["vehicles", "missions", "drivers", "maintenance"];
export const ADMIN_PATHS = ["orgs", "users", "audit"];
export const DRIVER_PATHS = ["missions", "vehicle", "requests"];

const faNorm = (value) =>
  String(value)
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/\u200c/g, " ")
    .toLowerCase();

const clean = (value) => faNorm(value).trim().replace(/[_\-]+/g, " ").replace(/\s+/g, " ");

const ALIASES = {
  admin: ["admin", "administrator", "superadmin", "super admin", "root", "owner", "مدیر کل", "مدیرکل", "مدیر ارشد", "ادمین"],
  manager: ["manager", "fleet manager", "fleetmanager", "operator", "مدیر ناوگان", "مسئول ناوگان", "مدیر عملیات", "مدیر"],
  driver: ["driver", "راننده", "راننده خودرو"],
};

// نقش را به یکی از سه شناسه‌ی admin / manager / driver تبدیل می‌کند؛ در غیر این صورت "".
export function normalizeRole(raw) {
  if (raw == null) return "";
  const s = clean(raw);
  if (!s) return "";
  for (const role of ROLE_IDS) {
    if (ALIASES[role].some((a) => clean(a) === s)) return role;
  }
  if (/admin|administrator|مدیر\s?کل|ادمین/.test(s)) return "admin";
  if (/driver|راننده/.test(s)) return "driver";
  if (/manager|fleet|operator|مدیر\s?ناوگان|مسئول\s?ناوگان|مدیر/.test(s)) return "manager";
  return "";
}

export function roleMeta(role) {
  return ROLE_META[normalizeRole(role) || "driver"];
}

export function roleHome(role) {
  return roleMeta(role).home;
}

function decodeJwtPayload(token) {
  try {
    const part = String(token || "").split(".")[1];
    if (!part) return null;
    const b64 = part.replace(/-/g, "+").replace(/_/g, "/");
    const padded = b64 + "=".repeat((4 - (b64.length % 4)) % 4);
    let json;
    if (typeof atob === "function") {
      const bin = atob(padded);
      const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
      json = new TextDecoder("utf-8").decode(bytes);
    } else {
      json = Buffer.from(padded, "base64").toString("utf8");
    }
    return JSON.parse(json);
  } catch {
    return null;
  }
}

const roleOf = (value) =>
  normalizeRole(value && typeof value === "object" ? value.name ?? value.slug ?? value.code ?? value.role : value);

// نقش از claimهای توکن JWT (role، user_type، roles، groups و …)
export function roleFromToken(token) {
  const payload = decodeJwtPayload(token);
  if (!payload) return "";
  const groups = Array.isArray(payload.groups) ? payload.groups : [];
  const roles = Array.isArray(payload.roles) ? payload.roles : [];
  const candidates = [
    payload.role,
    payload.user_role,
    payload.userRole,
    payload.user_type,
    payload.userType,
    payload.type,
    payload.user?.role,
    payload.user?.user_type,
    payload.profile?.role,
    ...roles,
    ...groups,
  ];
  for (const c of candidates) {
    const role = roleOf(c);
    if (role) return role;
  }
  return "";
}

// نقش از نام کاربری (قرارداد نمایشی: admin / manager / driver در ابتدای نام)
export function roleFromUsername(raw) {
  const s = faNorm(String(raw || "").split("@")[0]).trim();
  if (!s) return "";
  if (/admin|root|owner|super|مدیر/.test(s)) return "admin";
  if (/manager|fleet|operator|ops/.test(s)) return "manager";
  if (/driver|ranande|راننده/.test(s)) return "driver";
  return "";
}

// ترتیب اولویت: فیلد نقش در پاسخ ورود → claim توکن → نام کاربری
export function roleFromLogin(data, username, token) {
  if (data && typeof data === "object") {
    const list = Array.isArray(data.roles) ? data.roles : [];
    const userRoles = Array.isArray(data.user?.roles) ? data.user.roles : [];
    const candidates = [
      data.role,
      data.user_role,
      data.userRole,
      data.user_type,
      data.userType,
      data.user?.role,
      data.user?.user_role,
      data.user?.user_type,
      data.profile?.role,
      data.account?.role,
      data.data?.role,
      data.data?.user?.role,
      ...list,
      ...userRoles,
    ];
    for (const c of candidates) {
      const role = roleOf(c);
      if (role) return role;
    }
  }
  const fromToken = roleFromToken(token);
  if (fromToken) return fromToken;
  return roleFromUsername(username);
}

// نام نمایشی از پاسخ ورود (در صورت وجود)؛ برای نام کاربری خالی برمی‌گرداند تا نام پیش‌فرض نقش نمایش داده شود.
export function nameFromLogin(data) {
  const pools = [data?.user, data?.profile, data?.account, data];
  for (const p of pools) {
    if (!p || typeof p !== "object") continue;
    const full = [p.first_name, p.last_name].filter((x) => typeof x === "string" && x.trim()).join(" ").trim();
    for (const v of [p.name, p.full_name, p.fullName, p.display_name, p.displayName, full]) {
      if (typeof v === "string" && v.trim()) return v.trim();
    }
  }
  return "";
}

// توکن و نقش را در همان انبار انتخاب‌شده (remember) ذخیره می‌کند و انبار دیگر را پاک می‌کند.
export function saveSession({ token, refresh, role, name, remember }) {
  if (typeof window === "undefined") return;
  const target = remember ? window.localStorage : window.sessionStorage;
  const keys = [TOKEN_KEY, REFRESH_KEY, ROLE_KEY, NAME_KEY];
  for (const store of [window.localStorage, window.sessionStorage]) {
    for (const key of keys) {
      try { store.removeItem(key); } catch {}
    }
  }
  try {
    if (token) target.setItem(TOKEN_KEY, token);
    if (refresh) target.setItem(REFRESH_KEY, refresh);
    if (role) target.setItem(ROLE_KEY, role);
    if (name) target.setItem(NAME_KEY, name);
  } catch {}
}

export function readSession() {
  if (typeof window === "undefined") return { token: "", refresh: "", role: "", name: "" };
  for (const store of [window.localStorage, window.sessionStorage]) {
    try {
      const token = store.getItem(TOKEN_KEY) || "";
      if (token) {
        return {
          token,
          refresh: store.getItem(REFRESH_KEY) || "",
          role: store.getItem(ROLE_KEY) || "",
          name: store.getItem(NAME_KEY) || "",
        };
      }
    } catch {}
  }
  return { token: "", refresh: "", role: "", name: "" };
}

export function readToken() {
  return readSession().token;
}

export function clearSession() {
  if (typeof window === "undefined") return;
  for (const store of [window.localStorage, window.sessionStorage]) {
    for (const key of [TOKEN_KEY, REFRESH_KEY, ROLE_KEY, NAME_KEY]) {
      try { store.removeItem(key); } catch {}
    }
  }
}

// نقش نشست فعلی؛ اگر ذخیره نشده باشد از توکن خوانده می‌شود. بدون نقش معتبر "" برمی‌گرداند.
export function resolveRole() {
  const session = readSession();
  return normalizeRole(session.role) || roleFromToken(session.token) || "";
}

// نقش مؤثر برای هدایت و کنترل دسترسی؛ پیش‌فرض کم‌دسترس‌ترین نقش (راننده) است.
export function currentRole() {
  return resolveRole() || "driver";
}
