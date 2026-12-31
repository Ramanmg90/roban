"use client";

import { useMemo, useState } from "react";
import MIcon from "../MIcon";
import Modal from "./Modal";
import { usePanel } from "./PanelStore";
import { ORG_PLANS, ORG_STATUS, fa } from "./data";
import {
  BTN_PRIMARY_SM, BTN_SECONDARY_SM, Card, EmptyState, Field, FilterChip, FORM_GRID, INPUT, INPUT_ERR,
  MODAL_FOOT, MiniStat, Notice, PageHeader, Pill, SearchInput, TD, TH,
} from "./ui";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const USERNAME_RE = /^[a-zA-Z0-9._-]{3,}$/;
const FILTERS = ["all", "active", "inactive"];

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
      <PageHeader
        kicker="مدیریت سامانه"
        accent="yellow"
        title="مدیران سازمان‌ها"
        desc="حساب اصلی هر سازمان که مدیر کل با آن در ارتباط است؛ فقط همین حساب‌ها این‌جا دیده می‌شوند و می‌توانید دسترسی‌شان را فعال یا غیرفعال کنید. کاربران ناوگان (مدیر ناوگان و رانندگان) در پنل خود سازمان مدیریت می‌شوند."
        actions={
          <button type="button" className={BTN_PRIMARY_SM} onClick={() => setOpen(true)}>
            <MIcon name="add" size={17} /> افزودن مدیر سازمان
          </button>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="خلاصه‌ی مدیران سازمان‌ها">
        <MiniStat tone="yellow" icon="key" label="کل مدیران سازمان‌ها" value={fa(counts.all)} />
        <MiniStat tone="green" icon="check_circle" label="فعال" value={fa(counts.active)} />
        <MiniStat tone="orange" icon="lock" label="غیرفعال" value={fa(counts.inactive)} />
        <MiniStat tone="red" icon="business" label="سازمان بدون مدیر فعال" value={fa(orgsWithoutManager)} />
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="فیلتر وضعیت مدیران سازمان‌ها">
          {FILTERS.map((id) => (
            <FilterChip key={id} active={statusFilter === id} count={fa(counts[id])} onClick={() => setStatusFilter(id)}>
              {id === "all" ? "همه" : id === "active" ? "فعال" : "غیرفعال"}
            </FilterChip>
          ))}
        </div>
        <SearchInput
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="جست‌وجوی نام، ایمیل یا سازمان"
          ariaLabel="جست‌وجوی مدیر سازمان"
        />
      </div>

      <Notice text={notice} onClose={() => setNotice("")} />

      {filtered.length === 0 ? (
        <EmptyState
          icon="search"
          title="مدیری با این مشخصات پیدا نشد"
          desc="فیلتر وضعیت یا عبارت جست‌وجو را تغییر دهید."
          action={<button type="button" className={BTN_SECONDARY_SM} onClick={resetFilters}>پاک کردن فیلترها</button>}
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-right">
              <thead className="border-b border-outline-variant bg-surface-container-low">
                <tr>
                  <th className={TH}>مدیر سازمان</th>
                  <th className={TH}>سازمان</th>
                  <th className={TH}>وضعیت</th>
                  <th className={TH}>آخرین ورود</th>
                  <th className={TH}>اقدام</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/70">
                {filtered.map((u) => {
                  const org = orgById[u.orgId];
                  return (
                    <tr key={u.id} className="transition-colors duration-state-change hover:bg-surface-container-high/40">
                      <td className={TD}>
                        <div className="flex items-center gap-3">
                          <span
                            className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border font-label text-label-md ${
                              u.active
                                ? "border-primary/30 bg-primary-container text-on-primary-container"
                                : "border-outline-variant bg-surface-container-high text-on-surface-variant"
                            }`}
                            aria-hidden="true"
                          >
                            {u.name.slice(0, 1)}
                          </span>
                          <div className="min-w-0">
                            <b className="block whitespace-nowrap font-label text-label-lg text-on-surface">{u.name}</b>
                            <small className="block font-mono text-mono-sm text-on-surface-variant" dir="ltr">{u.username}</small>
                          </div>
                        </div>
                      </td>
                      <td className={TD}>
                        <b className="block whitespace-nowrap font-label text-label-lg text-on-surface">{org?.name || "—"}</b>
                        <small className="block whitespace-nowrap font-body text-body-sm text-on-surface-variant">
                          {org ? `طرح ${ORG_PLANS[org.plan]?.label || "—"} · ${ORG_STATUS[org.status]?.label || "—"}` : "سازمان حذف‌شده"}
                        </small>
                      </td>
                      <td className={TD}>
                        <Pill tone={u.active ? "green" : "muted"} dot>{u.active ? "فعال" : "غیرفعال"}</Pill>
                      </td>
                      <td className={`${TD} whitespace-nowrap text-on-surface-variant`}>{u.lastLogin}</td>
                      <td className={TD}>
                        <button
                          type="button"
                          onClick={() => toggle(u)}
                          className={
                            u.active
                              ? "inline-flex items-center gap-1 rounded-md border border-error/35 bg-error-container px-2.5 py-1.5 font-label text-label-md text-on-error-container transition-colors duration-state-change hover:border-error/60"
                              : "inline-flex items-center gap-1 rounded-md border border-success/35 bg-success-container px-2.5 py-1.5 font-label text-label-md text-on-success-container transition-colors duration-state-change hover:border-success/60"
                          }
                        >
                          <MIcon name={u.active ? "block" : "check"} size={14} />
                          {u.active ? "غیرفعال‌سازی" : "فعال‌سازی"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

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
    <form className="flex flex-col gap-4" onSubmit={submit} noValidate>
      <div className={FORM_GRID}>
        <Field label="نام و نام خانوادگی" htmlFor="nu-name" full error={errors.name} errorId="nu-name-err">
          <input
            id="nu-name"
            className={errors.name ? INPUT_ERR : INPUT}
            type="text"
            value={name}
            onChange={(e) => { setName(e.target.value); clearError("name"); }}
            placeholder="مثلاً م. رضایی"
            data-autofocus
            aria-invalid={errors.name ? "true" : undefined}
            aria-describedby={errors.name ? "nu-name-err" : undefined}
          />
        </Field>

        <Field label="ایمیل سازمانی" htmlFor="nu-username" full error={errors.username} errorId="nu-username-err">
          <input
            id="nu-username"
            className={`${errors.username ? INPUT_ERR : INPUT} text-left font-mono text-mono-sm`}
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
        </Field>

        <Field
          label="سازمان"
          htmlFor="nu-org"
          full
          error={errors.orgId}
          errorId="nu-org-err"
          hint={
            selectedOrg
              ? hasActiveManager
                ? `سازمان «${selectedOrg.name}» در حال حاضر مدیر فعال دارد؛ حساب جدید به‌عنوان مدیر دیگر همین سازمان ثبت می‌شود.`
                : `سازمان «${selectedOrg.name}» مدیر فعال ندارد؛ این حساب دسترسی مدیریت سازمان را باز می‌کند.`
              : "فقط سازمان‌های مشترک در سامانه قابل انتخاب‌اند."
          }
        >
          <select
            id="nu-org"
            className={errors.orgId ? INPUT_ERR : INPUT}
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
        </Field>
      </div>

      <div className={MODAL_FOOT}>
        <button type="button" className={BTN_SECONDARY_SM} onClick={onCancel}>انصراف</button>
        <button type="submit" className={BTN_PRIMARY_SM}><MIcon name="add" size={16} /> افزودن مدیر سازمان</button>
      </div>
    </form>
  );
}
