"use client";

import { useState } from "react";
import Icon from "../Icon";
import { usePwa } from "../PwaProvider";
import PwaSheet from "./PwaSheet";

export default function PwaInstallButton() {
  const { standalone, isIOS, install } = usePwa();
  const [helpOpen, setHelpOpen] = useState(false);

  if (standalone) {
    return (
      <span className="pwa-installed" title="روبان در حالت اپلیکیشن نصب‌شده اجرا می‌شود">
        <Icon name="check" size={14} />
        نصب‌شده
      </span>
    );
  }

  const onClick = async () => {
    const result = await install();
    if (result === "unavailable") setHelpOpen(true);
  };

  return (
    <>
      <button type="button" className="pwa-install" onClick={onClick}>
        <Icon name="download" size={15} />
        <span>نصب اپ</span>
      </button>
      <PwaSheet
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        title="نصب اپلیکیشن روبان"
        subtitle="برای دمو، روبان را مثل یک اپ مستقل روی دستگاه نصب کنید"
        labelledBy="pwa-install-title"
      >
        <div className="pwa-install-help">
          <span className="pwa-install-ic" aria-hidden="true"><Icon name="spark" size={24} /></span>
          <ol>
            {isIOS ? (
              <>
                <li>روی دکمه‌ی اشتراک‌گذاری در مرورگر سافاری بزنید.</li>
                <li>گزینه‌ی «افزودن به صفحه اصلی» (Add to Home Screen) را انتخاب کنید.</li>
                <li>روبان از این پس مثل یک اپ کامل و بدون نوار مرورگر باز می‌شود.</li>
              </>
            ) : (
              <>
                <li>از منوی مرورگر گزینه‌ی «نصب برنامه» یا «افزودن به صفحه اصلی» را انتخاب کنید.</li>
                <li>نصب را تأیید کنید تا روبان به‌صورت پنجره‌ی مستقل باز شود.</li>
                <li>صفحه‌های خودروها و رانندگان پس از اولین بازدید، آفلاین هم در دسترس‌اند.</li>
              </>
            )}
          </ol>
          <p className="pwa-install-note">
            <Icon name="info" size={15} />
            این قابلیت روی نسخه‌ی HTTPS و در مرورگرهای مدرن پشتیبانی می‌شود.
          </p>
          <button type="button" className="pwa-btn primary" onClick={() => setHelpOpen(false)}>
            متوجه شدم
          </button>
        </div>
      </PwaSheet>
    </>
  );
}
