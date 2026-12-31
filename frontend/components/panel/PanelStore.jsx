"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import {
  AUDIT, DRIVER_ME, FEED, MAINTENANCE, MISSIONS, ORGS, ORG_PLANS, ORG_STATUS, REQUESTS, REQUEST_STATUS, REQUEST_URGENCY, TIME_LABEL, USERS, fa,
} from "./data";
import { ROLE_META } from "./roles";

const PanelContext = createContext(null);

export function usePanel() {
  const ctx = useContext(PanelContext);
  if (!ctx) throw new Error("usePanel must be used inside PanelProvider");
  return ctx;
}

// وضعیت مشترک بین صفحه‌های هر پنل؛ با جابه‌جایی بین صفحات حفظ می‌شود.
// role و base مشخص می‌کنند کاربر در کدام پنل است و لینک‌های داخلی به کجا اشاره کنند.
export function PanelProvider({ role = "manager", base = "/manager", children }) {
  const meta = ROLE_META[role] || ROLE_META.manager;
  const [missions, setMissions] = useState(MISSIONS);
  const [feed, setFeed] = useState(FEED);
  const [maintenance, setMaintenance] = useState(MAINTENANCE);
  const [requests, setRequests] = useState(REQUESTS);
  const [orgs, setOrgs] = useState(ORGS);
  const [users, setUsers] = useState(USERS);
  const [audit, setAudit] = useState(AUDIT);
  const seq = useRef(1000);
  const mtSeq = useRef(100);
  const reqSeq = useRef(100);
  const userSeq = useRef(100);
  const orgSeq = useRef(100);
  const auditSeq = useRef(1000);

  const pushFeed = useCallback((tone, title, sub) => {
    seq.current += 1;
    setFeed((prev) => [{ id: `fe${seq.current}`, tone, title, sub }, ...prev].slice(0, 8));
  }, []);

  // kind فقط برای دسته‌بندی گزارش فعالیت مدیر کل است: org / account / session (یا other)
  const pushAudit = useCallback((action, target, tone = "muted", kind = "other") => {
    // شناسه و زمان همین‌جا ساخته می‌شود تا اگر چند اقدام در یک رویداد ثبت شوند (مثل ساخت سازمان + مدیر آن)
    // همه‌ی رکوردها شناسه‌ی یکتا بگیرند؛ خواندن ref داخل updater باعث تکرار شناسه می‌شد.
    auditSeq.current += 1;
    const entry = { id: `au${auditSeq.current}`, role: meta.id, kind, action, target, tone, time: TIME_LABEL };
    setAudit((prev) => [entry, ...prev].slice(0, 60));
  }, [meta.id]);

  const setMissionStatus = useCallback((id, status) => {
    setMissions((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)));
  }, []);

  const approveMission = useCallback((id) => {
    const m = missions.find((x) => x.id === id);
    if (!m) return;
    setMissionStatus(id, "approved");
    const where = m.vehicle && m.vehicle !== "تعیین‌نشده" ? m.vehicle : "در انتظار تخصیص خودرو";
    pushFeed("green", `مأموریت ${fa(id)} تأیید شد`, `${where} · ${m.time}`);
    pushAudit("تأیید مأموریت", `مأموریت ${fa(id)} · ${m.title}`, "green");
  }, [missions, pushFeed, pushAudit, setMissionStatus]);

  const cancelMission = useCallback((id) => {
    const m = missions.find((x) => x.id === id);
    if (!m) return;
    setMissionStatus(id, "canceled");
    pushFeed("red", `درخواست مأموریت ${fa(id)} لغو شد`, `${m.requester} · ${m.time}`);
    pushAudit("لغو مأموریت", `مأموریت ${fa(id)} · ${m.title}`, "red");
  }, [missions, pushFeed, pushAudit, setMissionStatus]);

  const startMission = useCallback((id) => {
    const m = missions.find((x) => x.id === id);
    if (!m) return;
    setMissionStatus(id, "inprogress");
    pushFeed("yellow", `مأموریت ${fa(id)} آغاز شد`, `${m.vehicle} · ${m.driver}`);
    pushAudit("آغاز مأموریت", `مأموریت ${fa(id)} · ${m.title}`, "yellow");
  }, [missions, pushFeed, pushAudit, setMissionStatus]);

  const finishMission = useCallback((id) => {
    const m = missions.find((x) => x.id === id);
    if (!m) return;
    setMissionStatus(id, "done");
    pushFeed("green", `مأموریت ${fa(id)} پایان یافت`, `${m.vehicle} · ${m.time}`);
    pushAudit("پایان مأموریت", `مأموریت ${fa(id)} · ${m.title}`, "green");
  }, [missions, pushFeed, pushAudit, setMissionStatus]);

  const addMission = useCallback((data) => {
    const nextId = Math.max(0, ...missions.map((m) => m.id)) + 1;
    const fromDriver = data.source === "driver";
    const mission = {
      id: nextId,
      title: data.title,
      time: data.time,
      date: "امروز",
      origin: data.origin || "ساختمان مرکزی",
      dest: data.dest,
      vehicle: data.vehicle,
      driver: data.driver,
      requester: data.requester || "واحد برنامه‌ریزی",
      status: "pending",
    };
    setMissions((prev) => [mission, ...prev]);
    pushFeed("yellow", fromDriver ? `درخواست مأموریت ${fa(nextId)} ثبت شد` : `مأموریت ${fa(nextId)} ثبت شد`, `${data.title} · ${data.time}`);
    pushAudit(fromDriver ? "درخواست مأموریت" : "ثبت مأموریت", `مأموریت ${fa(nextId)} · ${data.title}`, "orange");
    return nextId;
  }, [missions, pushFeed, pushAudit]);

  const toggleMaintenance = useCallback((id) => {
    const item = maintenance.find((m) => m.id === id);
    if (!item) return;
    const nextDone = !item.done;
    setMaintenance((prev) => prev.map((m) => (m.id === id ? { ...m, done: nextDone } : m)));
    if (nextDone) {
      pushFeed("green", `${item.title} انجام شد`, `${item.vehicle} · ثبت در سوابق`);
      pushAudit("انجام سرویس", `${item.title} · ${item.vehicle}`, "green");
    } else {
      pushFeed("orange", `${item.title} به حالت باز برگشت`, `${item.vehicle} · نیازمند پیگیری`);
      pushAudit("بازگشت سرویس به حالت باز", `${item.title} · ${item.vehicle}`, "orange");
    }
  }, [maintenance, pushFeed, pushAudit]);

  const addMaintenance = useCallback((data) => {
    const metaU = REQUEST_URGENCY[data.urgency] || REQUEST_URGENCY.normal;
    const item = {
      id: `mt-n${(mtSeq.current += 1)}`,
      title: data.title,
      vehicle: data.vehicle,
      due: data.due,
      urgency: data.urgency,
      urgencyLabel: metaU.label,
      tone: metaU.tone,
      done: false,
    };
    setMaintenance((prev) => [item, ...prev]);
    pushFeed(metaU.tone, `سررسید جدید: ${data.title}`, `${data.vehicle} · ${data.due}`);
    pushAudit("ثبت سررسید جدید", `${data.title} · ${data.vehicle}`, "orange");
    return item.id;
  }, [pushFeed, pushAudit]);

  // درخواست/گزارش راننده
  const addRequest = useCallback((data) => {
    const nextId = `rq-n${(reqSeq.current += 1)}`;
    const item = {
      id: nextId,
      driver: data.driver || DRIVER_ME.name,
      vehicle: data.vehicle || DRIVER_ME.vehicle,
      title: data.title,
      category: data.category || "سایر",
      note: data.note || "",
      urgency: data.urgency || "normal",
      createdAt: `امروز · ${TIME_LABEL}`,
      status: "pending",
    };
    setRequests((prev) => [item, ...prev]);
    pushFeed("orange", `درخواست جدید راننده: ${item.title}`, `${item.driver} · ${item.vehicle}`);
    pushAudit("ثبت درخواست راننده", `${item.title} · ${item.vehicle}`, "orange");
    return nextId;
  }, [pushFeed, pushAudit]);

  const setRequestStatus = useCallback((id, status) => {
    if (!REQUEST_STATUS[status]) return;
    const item = requests.find((r) => r.id === id);
    if (!item || item.status === status) return;
    setRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    if (status === "done") {
      pushFeed("green", `درخواست «${item.title}» انجام شد`, `${item.driver} · ${item.vehicle}`);
      pushAudit("انجام درخواست راننده", `${item.title} · ${item.driver}`, "green");
    } else if (status === "reviewing") {
      pushAudit("شروع بررسی درخواست", `${item.title} · ${item.driver}`, "yellow");
    } else {
      pushAudit("بازگشت درخواست به بررسی", `${item.title} · ${item.driver}`, "orange");
    }
  }, [requests, pushFeed, pushAudit]);

  // مدیریت سازمان‌ها (فقط مدیر کل) — در سطح پلتفرم، بدون جزئیات عملیاتی ناوگان
  const addOrg = useCallback((data) => {
    const plan = ORG_PLANS[data.plan] ? data.plan : "starter";
    const planMeta = ORG_PLANS[plan];
    const nextNum = orgs.reduce((max, o) => Math.max(max, parseInt(String(o.code).replace(/\D/g, ""), 10) || 0), 0) + 1;
    const orgId = `org-n${(orgSeq.current += 1)}`;
    const org = {
      id: orgId,
      name: data.name,
      code: `ROBAN-${String(nextNum).padStart(3, "0")}`,
      industry: data.industry,
      city: data.city || "—",
      plan,
      status: "trial",
      manager: data.manager,
      managerEmail: data.managerEmail,
      phone: data.phone || "—",
      vehicles: 0,
      drivers: 0,
      users: 1,
      seats: planMeta.users,
      daysLeft: 30,
      createdAt: "امروز",
      note: data.note || "",
    };
    setOrgs((prev) => [org, ...prev]);
    const userId = `u-n${(userSeq.current += 1)}`;
    setUsers((prev) => [
      { id: userId, name: data.manager, username: data.managerEmail, orgId, active: true, lastLogin: "—" },
      ...prev,
    ]);
    pushAudit("ساخت سازمان", `${data.name} · ${planMeta.label} · دوره آزمایشی`, "orange", "org");
    pushAudit("افزودن مدیر سازمان", `${data.manager} · ${data.name}`, "orange", "account");
    return orgId;
  }, [orgs, pushAudit]);

  const setOrgStatus = useCallback((id, status) => {
    if (!ORG_STATUS[status]) return;
    const org = orgs.find((o) => o.id === id);
    if (!org || org.status === status) return;
    setOrgs((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
    // تعلیق سازمان دسترسی حساب‌های مدیر همان سازمان را می‌بندد و فعال‌سازی دوباره بازشان می‌کند.
    const suspending = status === "suspended";
    setUsers((prev) => prev.map((u) => (u.orgId === id ? { ...u, active: !suspending } : u)));
    pushAudit(
      suspending ? "تعلیق سازمان" : "فعال‌سازی سازمان",
      suspending ? `${org.name} · دسترسی سازمان و مدیرانش بسته شد` : `${org.name} · دسترسی سازمان و مدیرانش باز شد`,
      suspending ? "red" : "green",
      "org"
    );
  }, [orgs, pushAudit]);

  const renewOrg = useCallback((id) => {
    const org = orgs.find((o) => o.id === id);
    if (!org) return;
    const daysLeft = Math.max(0, org.daysLeft) + 30;
    setOrgs((prev) => prev.map((o) => (o.id === id ? { ...o, daysLeft } : o)));
    pushAudit("تمدید اشتراک سازمان", `${org.name} · ۳۰ روز`, "green", "org");
  }, [orgs, pushAudit]);

  const setOrgPlan = useCallback((id, plan) => {
    const planMeta = ORG_PLANS[plan];
    const org = orgs.find((o) => o.id === id);
    if (!planMeta || !org || org.plan === plan) return;
    setOrgs((prev) => prev.map((o) => (o.id === id ? { ...o, plan, seats: planMeta.users } : o)));
    pushAudit("تغییر طرح سازمان", `${org.name} → ${planMeta.label}`, "yellow", "org");
  }, [orgs, pushAudit]);

  // مدیران سازمان‌ها: حساب اصلی هر سازمان (فقط مدیر کل)
  const addUser = useCallback((data) => {
    const org = orgs.find((o) => o.id === data.orgId);
    if (!org) return null;
    const nextId = `u-n${(userSeq.current += 1)}`;
    const user = {
      id: nextId,
      name: data.name,
      username: data.username,
      orgId: data.orgId,
      active: true,
      lastLogin: "—",
    };
    setUsers((prev) => [user, ...prev]);
    pushAudit("افزودن مدیر سازمان", `${data.name} · ${org.name}`, "orange", "account");
    return nextId;
  }, [orgs, pushAudit]);

  const toggleUserActive = useCallback((id) => {
    const user = users.find((u) => u.id === id);
    if (!user) return null;
    const next = !user.active;
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, active: next } : u)));
    const org = orgs.find((o) => o.id === user.orgId);
    pushAudit(
      next ? "فعال‌سازی مدیر سازمان" : "غیرفعال‌سازی مدیر سازمان",
      `${user.name}${org ? ` · ${org.name}` : ""}`,
      next ? "green" : "red",
      "account"
    );
    return next;
  }, [users, orgs, pushAudit]);

  const value = useMemo(() => ({
    role: meta.id,
    base,
    missions, feed, maintenance, requests, orgs, users, audit,
    approveMission, cancelMission, startMission, finishMission, addMission,
    toggleMaintenance, addMaintenance, addRequest, setRequestStatus,
    addOrg, setOrgStatus, renewOrg, setOrgPlan,
    addUser, toggleUserActive,
  }), [
    meta.id, base, missions, feed, maintenance, requests, orgs, users, audit,
    approveMission, cancelMission, startMission, finishMission, addMission,
    toggleMaintenance, addMaintenance, addRequest, setRequestStatus,
    addOrg, setOrgStatus, renewOrg, setOrgPlan,
    addUser, toggleUserActive,
  ]);

  return <PanelContext.Provider value={value}>{children}</PanelContext.Provider>;
}
