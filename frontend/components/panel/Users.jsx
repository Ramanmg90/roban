"use client";

import { useMemo, useState } from "react";
import Icon from "../Icon";
import Modal from "./Modal";
import { usePanel } from "./PanelStore";
import { ORG_PLANS, ORG_STATUS, fa } from "./data";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const USERNAME_RE = /^[a-zA-Z0-9._-]{3,}$/;
const STATUS_FILTERS = ["all", "active", "inactive"];

// مدیران سازمان‌ها: فقط حساب اصلی هر سازمان (بدون کاربران ناوگان مانند رانندگان و مدیر ناوگان).
export default function Users() {
  const { users, orgs, addUser, toggleUserActive } = usePanel();
  const [statusFilter, setStatusFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState("");

  const orgById = useMemo(() => {
    const map = {};
    for (const o of orgs) map[o.id] = o;
    return map;
  }, [orgs]);

  const counts = useMemo(() => ({
    all: users.length,
    active: users.filter((u) => u.active).length,
    inactive: users.filter((u) => !u.active).length,
  }), [users]);

  const orgsWithoutManager = useMemo(
    () => orgs.filter((o) => !users.some((u) => u.orgId === o.id && u.active)).length,
    [orgs, users]
  );

  const q = query.trim().toLowerCase();
  const filtered = useMemo(() => users.filter((u) => {
    if (statusFilter === "active" && !u.active) return false;
    if (statusFilter === "inactive" && u.active) return false;
    if (!q) return true;
    const org = orgById[u.orgId];
    return [u.name, u.username, org?.name || "", org?.code || "", ORG_PLANS[org?.plan]?.label || ""]
      .join(" ")
      .toLowerCase()
      .includes(q);
  }), [users, statusFilter, q, orgById]);

  const resetFilters = () => {
    setStatusFilter("all");
    setQuery("");
  };

  const toggle = (user) => {
    const next = toggleUserActive(user.id);
    if (next === null) return;
    setNotice(next
      ? `حساب «${user.name}» فعال شد.`
      : `حساب «${user.name}» غیرفعال شد و دیگر نمی‌تواند وارد پنل سازمان شود.`);
  };

  const onCreated = (id, name, orgId) => {
    setOpen(false);
    resetFilters();
    const org = orgById[orgId];
    setNotice(`مدیر سازمان «${name}» برای «${org?.name || "سازمان"}» اضافه شد.`);
  };

  return (
    <>
      <div className="pn-head">
        <div>
          <span className="pn-kicker"><i aria-hidden="true" /> مدیریت سامانه</span>
          <h1>مدیران سازمان‌ها</h1>
          <p>حساب اصلی هر سازمان که مدیر کل با آن در ارتباط است؛ فقط همین حساب‌ها این‌جا دیده می‌شوند و می‌توانید دسترسی‌شان را فعال یا غیرفعال کنید. کاربران ناوگان (مدیر ناوگان و رانندگان) در پنل خود سازمان مدیریت می‌شوند.</p>
        </div>
        <div className="pn-actions">
          <button type="button" className="btn small primary" onClick={() => setOpen(true)}>
            <Icon name="plus" size={17} /> افزودن مدیر سازمان
          </button>
        </div>
      </div>

      <section className="pn-mini-stats" aria-label="خلاصه‌ی مدیران سازمان‌ها">
        <div className="pn-mini tone-yellow">
          <span className="pn-mini-ic" aria-hidden="true"><Icon name="key" size={18} /></span>
          <span><small>کل مدیران سازمان‌ها</small><b>{fa(counts.all)}</b></span>
        </div>
        <div className="pn-mini tone-green">
          <span className="pn-mini-ic" aria-hidden="true"><Icon name="check" size={18} /></span>
          <span><small>فعال</small><b>{fa(counts.active)}</b></span>
        </div>
        <div className="pn-mini tone-orange">
          <span className="pn-mini-ic" aria-hidden="true"><Icon name="lock" size={18} /></span>
          <span><small>غیرفعال</small><b>{fa(counts.inactive)}</b></span>
        </div>
        <div className="pn-mini tone-red">
          <span className="pn-mini-ic" aria-hidden="true"><Icon name="building" size={18} /></span>
          <span><small>سازمان بدون مدیر فعال</small><b>{fa(orgsWithoutManager)}</b></span>
        </div>
      </section>

      <div className="pn-toolbar">
        <div className="pn-chips" role="group" aria-label="فیلتر وضعیت مدیران سازمان‌ها">
          {STATUS_FILTERS.map((id) => (
            <button
              key={id}
              type="button"
              className={`pn-chip${statusFilter === id ? " on" : ""}`}
              aria-pressed={statusFilter === id}
              onClick={() => setStatusFilter(id)}
            >
              {id === "all" ? "همه" : id === "active" ? "فعال" : "غیرفعال"}
              <b>{fa(counts[id])}</b>
            </button>
          ))}
        </div>
        <div className="pn-search">
          <Icon name="search" size={16} />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جست‌وجوی نام، ایمیل یا سازمان"
            aria-label="جست‌وجوی مدیر سازمان"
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
            <span className="pn-empty-ic" aria-hidden="true"><Icon name="search" size={24} /></span>
            <b>مدیری با این مشخصات پیدا نشد</b>
            <p>فیلتر وضعیت یا عبارت جست‌وجو را تغییر دهید.</p>
            <button type="button" className="btn small line" onClick={resetFilters}>پاک کردن فیلترها</button>
          </div>
        ) : (
          <div className="pn-table-scroll">
            <table className="pn-table pn-table-managers">
              <thead>
                <tr>
                  <th>مدیر سازمان</th>
                  <th>سازمان</th>
                  <th>وضعیت</th>
                  <th>آخرین ورود</th>
                  <th>اقدام</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((u) => {
                  const org = orgById[u.orgId];
                  return (
                    <tr key={u.id}>
                      <td data-label="مدیر سازمان" data-primary>
                        <div className={`pn-driver tone-${u.active ? "green" : "muted"}`}>
                          <span className="pn-dr-av" aria-hidden="true">{u.name.slice(0, 1)}</span>
                          <div>
                            <b>{u.name}</b>
                            <small className="pn-username">{u.username}</small>
                          </div>
                        </div>
                      </td>
                      <td data-label="سازمان">
                        <span className="pn-org-due">
                          <b>{org?.name || "—"}</b>
                          <small>{org ? `طرح ${ORG_PLANS[org.plan]?.label || "—"} · ${ORG_STATUS[org.status]?.label || "—"}` : "سازمان حذف‌شده"}</small>
                        </span>
                      </td>
                      <td data-label="وضعیت">
                        <span className={`pn-pill tone-${u.active ? "green" : "muted"}`}>
                          <i aria-hidden="true" />{u.active ? "فعال" : "غیرفعال"}
                        </span>
                      </td>
                      <td data-label="آخرین ورود">{u.lastLogin}</td>
                      <td data-label="اقدام" data-primary>
                        <div className="pn-rowacts">
                          <button
                            type="button"
                            className={`pn-act ${u.active ? "danger" : "go"}`}
                            onClick={() => toggle(u)}
                          >
                            {u.active ? "غیرفعال‌سازی" : "فعال‌سازی"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="افزودن مدیر سازمان"
        subtitle="برای سازمان انتخاب‌شده یک حساب مدیر ثبت می‌شود تا مدیر کل با او در ارتباط باشد."
        labelledBy="pn-new-manager-title"
      >
        <NewManagerForm
          users={users}
          orgs={orgs}
          onDone={onCreated}
          onCancel={() => setOpen(false)}
        />
      </Modal>
    </>
  );
}

function NewManagerForm({ users, orgs, onDone, onCancel }) {
  const { addUser } = usePanel();
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [orgId, setOrgId] = useState("");
  const [errors, setErrors] = useState({});

  const clearError = (key) => setErrors((prev) => (prev[key] ? { ...prev, [key]: "" } : prev));

  const selectedOrg = orgs.find((o) => o.id === orgId);
  const hasActiveManager = selectedOrg
    ? users.some((u) => u.orgId === selectedOrg.id && u.active)
    : false;

  const submit = (e) => {
    e.preventDefault();
    const next = {};
    const cleanName = name.trim();
    const cleanUsername = username.trim();
    if (cleanName.length < 3) next.name = "نام و نام خانوادگی را کامل وارد کنید (حداقل ۳ نویسه).";
    if (!cleanUsername) next.username = "ایمیل سازمانی را وارد کنید.";
    else if (cleanUsername.includes("@") ? !EMAIL_RE.test(cleanUsername) : !USERNAME_RE.test(cleanUsername)) {
      next.username = "ایمیل سازمانی را درست وارد کنید؛ مثل m.rezaei@org.ir";
    } else if (users.some((u) => u.username.toLowerCase() === cleanUsername.toLowerCase())) {
      next.username = "این ایمیل قبلاً به‌عنوان مدیر سازمان ثبت شده است.";
    }
    if (!selectedOrg) next.orgId = "سازمان را انتخاب کنید.";
    setErrors(next);
    if (Object.keys(next).length) return;
    const id = addUser({ name: cleanName, username: cleanUsername, orgId });
    onDone(id, cleanName, orgId);
  };

  return (
    <form className="pn-form" onSubmit={submit} noValidate>
      <div className="pn-form-grid">
        <div className={`pn-field full${errors.name ? " err" : ""}`}>
          <label htmlFor="nu-name">نام و نام خانوادگی</label>
          <input
            id="nu-name"
            className="pn-input"
            type="text"
            value={name}
            onChange={(e) => { setName(e.target.value); clearError("name"); }}
            placeholder="مثلاً م. رضایی"
            data-autofocus
            aria-invalid={errors.name ? "true" : undefined}
            aria-describedby={errors.name ? "nu-name-err" : undefined}
          />
          {errors.name && <span className="pn-err" id="nu-name-err">{errors.name}</span>}
        </div>

        <div className={`pn-field full${errors.username ? " err" : ""}`}>
          <label htmlFor="nu-username">ایمیل سازمانی</label>
          <input
            id="nu-username"
            className="pn-input"
            type="text"
            dir="ltr"
            autoCapitalize="none"
            spellCheck="false"
            value={username}
            onChange={(e) => { setUsername(e.target.value); clearError("username"); }}
            placeholder="m.rezaei@org.ir"
            aria-invalid={errors.username ? "true" : undefined}
            aria-describedby={errors.username ? "nu-username-err" : undefined}
          />
          {errors.username && <span className="pn-err" id="nu-username-err">{errors.username}</span>}
        </div>

        <div className={`pn-field full${errors.orgId ? " err" : ""}`}>
          <label htmlFor="nu-org">سازمان</label>
          <select
            id="nu-org"
            className="pn-input"
            value={orgId}
            onChange={(e) => {
              setOrgId(e.target.value);
              clearError("orgId");
            }}
            aria-invalid={errors.orgId ? "true" : undefined}
            aria-describedby={errors.orgId ? "nu-org-err" : undefined}
          >
            <option value="" disabled>انتخاب سازمان…</option>
            {orgs.map((o) => (
              <option key={o.id} value={o.id}>
                {o.name} — {ORG_STATUS[o.status]?.label || o.status}
              </option>
            ))}
          </select>
          <small className="pn-hint">
            {selectedOrg
              ? hasActiveManager
                ? `سازمان «${selectedOrg.name}» در حال حاضر مدیر فعال دارد؛ حساب جدید به‌عنوان مدیر دیگر همین سازمان ثبت می‌شود.`
                : `سازمان «${selectedOrg.name}» مدیر فعال ندارد؛ این حساب دسترسی مدیریت سازمان را باز می‌کند.`
              : "فقط سازمان‌های مشترک در سامانه قابل انتخاب‌اند."}
          </small>
          {errors.orgId && <span className="pn-err" id="nu-org-err">{errors.orgId}</span>}
        </div>
      </div>

      <div className="pn-modal-foot">
        <button type="button" className="btn small line" onClick={onCancel}>انصراف</button>
        <button type="submit" className="btn small primary"><Icon name="plus" size={16} /> افزودن مدیر سازمان</button>
      </div>
    </form>
  );
}
