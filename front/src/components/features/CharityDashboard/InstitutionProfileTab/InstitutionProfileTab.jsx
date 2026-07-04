import React, { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import "./InstitutionProfileTab.scss";

function formatEmpty(value) {
  if (value === null || value === undefined || value === "") {
    return "ثبت نشده";
  }

  return value;
}

function formatDateFa(dateValue) {
  if (!dateValue) return "ثبت نشده";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return "ثبت نشده";
  }

  return date.toLocaleDateString("fa-IR");
}

function getStatusLabel(status) {
  const statusMap = {
    incomplete: "ناقص",
    pending: "در انتظار بررسی",
    submitted: "ارسال شده برای بررسی",
    approved: "تأیید شده",
    rejected: "رد شده",
    suspended: "تعلیق شده",
    active: "فعال",
  };

  return statusMap[status] || status || "ثبت نشده";
}

function getStatusVariant(status) {
  const variantMap = {
    incomplete: "warning",
    pending: "warning",
    submitted: "info",
    approved: "success",
    rejected: "danger",
    suspended: "danger",
    active: "success",
  };

  return variantMap[status] || "neutral";
}

function getActivityYears(establishmentDate) {
  if (!establishmentDate) return null;

  const established = new Date(establishmentDate);

  if (Number.isNaN(established.getTime())) {
    return null;
  }

  const now = new Date();
  const years = now.getFullYear() - established.getFullYear();

  if (years <= 0) {
    return "کمتر از یک سال سابقه فعالیت";
  }

  return `${years.toLocaleString("fa-IR")} سال سابقه فعالیت`;
}

function normalizeWebsite(url) {
  if (!url) return "ثبت نشده";
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  return `https://${url}`;
}

function InfoCard({ label, value, ltr = false, wide = false }) {
  return (
    <div
      className={`institution-profile__card ${
        wide ? "institution-profile__card--wide" : ""
      }`}
    >
      <span className="institution-profile__label">{label}</span>

      <strong
        className={`institution-profile__value ${
          ltr ? "institution-profile__value--ltr" : ""
        }`}
      >
        {value}
      </strong>
    </div>
  );
}

function ProfileSection({ title, eyebrow, tone = "blue", children }) {
  return (
    <section className={`institution-profile__section institution-profile__section--${tone}`}>
      <div className="institution-profile__section-head">
        <div className="institution-profile__section-title-wrap">
          <span className="institution-profile__section-marker" />

          <div>
            <p className="institution-profile__section-eyebrow">{eyebrow}</p>
            <h3 className="institution-profile__section-title">{title}</h3>
          </div>
        </div>

        <span className="institution-profile__section-line" />
      </div>

      {children}
    </section>
  );
}

export default function InstitutionProfileTab({ charity, hasProfile }) {
  const navigate = useNavigate();

  const handleEditProfile = () => {
    navigate("/charity/profile/edit");
  };

  const profileData = useMemo(() => {
    if (!charity) return null;

    const location =
      charity.city && charity.province
        ? `${charity.province}، ${charity.city}`
        : charity.province || charity.city || "ثبت نشده";

    const description =
      charity.about_text ||
      charity.short_description ||
      charity.vision_text ||
      "توضیحاتی برای این مؤسسه ثبت نشده است.";

    const activityYears = getActivityYears(charity.establishment_date);

    const chips = [
      {
        text: charity.is_published ? "منتشر شده" : "منتشر نشده",
        variant: charity.is_published ? "success" : "neutral",
      },
      {
        text: getStatusLabel(charity.status),
        variant: getStatusVariant(charity.status),
      },
    ];

    if (activityYears) {
      chips.push({
        text: activityYears,
        variant: "info",
      });
    }

    return {
      institutionName: charity.charity_name || "نام مؤسسه ثبت نشده",
      description,
      chips,

      identity: [
        {
          label: "نام رسمی مؤسسه",
          value: formatEmpty(charity.charity_name),
        },
        {
          label: "شماره ثبت",
          value: formatEmpty(charity.registration_number),
          ltr: true,
        },
        {
          label: "تاریخ تأسیس",
          value: formatDateFa(charity.establishment_date),
        },
        {
          label: "حوزه فعالیت",
          value: formatEmpty(charity.activity_field),
        },
        {
          label: "استان و شهر",
          value: location,
        },
      ],

      contact: [
        {
          label: "شماره تماس",
          value: formatEmpty(charity.phone),
          ltr: true,
        },
        {
          label: "ایمیل",
          value: formatEmpty(charity.email),
          ltr: true,
        },
        {
          label: "وب‌سایت",
          value: normalizeWebsite(charity.website),
          ltr: true,
        },
        {
          label: "آدرس کامل",
          value: formatEmpty(charity.full_address),
          wide: true,
        },
      ],

      banking: [
        {
          label: "نام بانک",
          value: formatEmpty(charity.bank_name),
        },
        {
          label: "نام صاحب حساب",
          value: formatEmpty(charity.account_name),
        },
        {
          label: "شماره شبا",
          value: formatEmpty(charity.shaba_number),
          ltr: true,
          wide: true,
        },
      ],

      system: [
        {
          label: "نشانی عمومی مؤسسه",
          value: formatEmpty(charity.slug),
          ltr: true,
        },
        {
          label: "آخرین بروزرسانی",
          value: formatDateFa(charity.updated_at),
        },
      ],
    };
  }, [charity]);

  if (!hasProfile || !profileData) {
    return (
      <section className="institution-profile institution-profile--empty">
        <div className="institution-profile__empty-card">
          <div className="institution-profile__empty-icon">!</div>

          <h2>نمایه مؤسسه هنوز تکمیل نشده است</h2>

          <p>
            برای نمایش حرفه‌ای اطلاعات مؤسسه در سامانه، ابتدا باید پروفایل خیریه
            خود را تکمیل کنید.
          </p>

          <button
            className="institution-profile__edit-btn"
            type="button"
            onClick={handleEditProfile}
          >
            تکمیل اطلاعات مؤسسه
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="institution-profile">
      <div className="institution-profile__header">
        <div className="institution-profile__title-wrap">
          <p className="institution-profile__subtitle">پرونده مؤسسه</p>
          <h2 className="institution-profile__title">نمایه عمومی و اطلاعات</h2>
        </div>

        <button
          className="institution-profile__edit-btn"
          type="button"
          onClick={handleEditProfile}
        >
          ویرایش اطلاعات
        </button>
      </div>

      <div className="institution-profile__hero">
        <div className="institution-profile__hero-glow" />

        <div className="institution-profile__hero-main">
          <span className="institution-profile__hero-kicker">
            خلاصه نمایه مؤسسه
          </span>

          <h3 className="institution-profile__hero-title">
            {profileData.institutionName}
          </h3>

          <p className="institution-profile__hero-desc">
            {profileData.description}
          </p>

          <div className="institution-profile__chips">
            {profileData.chips.map((chip) => (
              <span
                key={`${chip.text}-${chip.variant}`}
                className={`institution-profile__chip institution-profile__chip--${chip.variant}`}
              >
                {chip.text}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="institution-profile__sections">
        <ProfileSection
          title="مشخصات اصلی"
          eyebrow="هویت و ثبت مؤسسه"
          tone="blue"
        >
          <div className="institution-profile__grid">
            {profileData.identity.map((item) => (
              <InfoCard key={item.label} {...item} />
            ))}
          </div>
        </ProfileSection>

        <ProfileSection
          title="راه‌های ارتباطی"
          eyebrow="اطلاعات تماس و نشانی"
          tone="cyan"
        >
          <div className="institution-profile__grid">
            {profileData.contact.map((item) => (
              <InfoCard key={item.label} {...item} />
            ))}
          </div>
        </ProfileSection>

        <ProfileSection
          title="اطلاعات مالی"
          eyebrow="حساب بانکی و دریافت کمک"
          tone="green"
        >
          <div className="institution-profile__grid">
            {profileData.banking.map((item) => (
              <InfoCard key={item.label} {...item} />
            ))}
          </div>
        </ProfileSection>

        <ProfileSection
          title="اطلاعات تکمیلی"
          eyebrow="وضعیت و بروزرسانی"
          tone="slate"
        >
          <div className="institution-profile__grid">
            {profileData.system.map((item) => (
              <InfoCard key={item.label} {...item} />
            ))}
          </div>
        </ProfileSection>
      </div>
    </section>
  );
}
