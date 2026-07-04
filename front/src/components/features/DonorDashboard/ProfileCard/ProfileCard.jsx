// src/components/features/DonorDashboard/ProfileCard/ProfileCard.jsx
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { profileService } from "../../../../services/profile.service";
import { charityProfileService } from "../../../../services/charityProfile.service";
import "./ProfileCard.scss";

// وضعیت‌های مجاز و تایید شده توسط بک‌اند
const APPROVED_CHARITY_STATUSES = ["APPROVED", "ACTIVE"];

function normalizeCharityProfileResponse(response) {
  if (!response) return null;

  if (response.profile) return response.profile;
  if (response.data?.profile) return response.data.profile;
  if (response.data && typeof response.data === "object") return response.data;
  if (response.has_profile === false) return null;

  return response;
}

function hasApprovedCharityProfile(profile) {
  if (!profile) return false;

  const status = String(profile.status ?? "").trim().toUpperCase();

  const isPublished =
    profile.is_published === true ||
    profile.is_published === "true" ||
    profile.is_published === 1 ||
    profile.is_published === "1";

  return APPROVED_CHARITY_STATUSES.includes(status) && isPublished;
}

export default function ProfileCard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [charityProfile, setCharityProfile] = useState(null);
  const [charityProfileLoading, setCharityProfileLoading] = useState(true);

  // تعداد کمک‌ها
  const [donationCount, setDonationCount] = useState(0);

  // آواتار
  const [avatarError, setAvatarError] = useState("");
  const fileInputRef = useRef(null);

  // دریافت اطلاعات کاربر
  useEffect(() => {
    profileService
      .getMe()
      .then((res) => setUser(res.data))
      .catch((err) => console.error(err));
  }, []);

  // دریافت تعداد کمک‌ها
  useEffect(() => {
    profileService
      .getMyDonations()
      .then((res) => {
        if (Array.isArray(res)) {
          setDonationCount(res.length);
        } else {
          setDonationCount(0);
        }
      })
      .catch(() => setDonationCount(0));
  }, []);

  // دریافت پروفایل موسسه (در صورتی که کاربر موسسه داشته باشد)
  useEffect(() => {
    let isMounted = true;

    charityProfileService
      .getMyProfile()
      .then((response) => {
        if (!isMounted) return;

        const normalizedProfile = normalizeCharityProfileResponse(response);
        setCharityProfile(normalizedProfile);
      })
      .catch((error) => {
        if (!isMounted) return;

        const status = error?.response?.status;

        if (status !== 404 && status !== 400) {
          console.error("Failed to load charity profile:", error);
        }

        setCharityProfile(null);
      })
      .finally(() => {
        if (isMounted) {
          setCharityProfileLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // نام کاربر
  const getUserName = () => {
    const firstName = user?.first_name || user?.firstName || "";
    const lastName = user?.last_name || user?.lastName || "";
    const fullName = `${firstName} ${lastName}`.trim();

    return (
      user?.full_name ||
      user?.fullName ||
      fullName ||
      user?.name ||
      user?.username ||
      "نام و نام خانوادگی"
    );
  };

  // سال عضویت
  const getMembershipYear = () => {
    const directYear = user?.membership_year || user?.member_since_year || user?.joined_year;

    if (directYear) return directYear;

    const dateValue = user?.created_at || user?.date_joined || user?.joined_at;

    if (!dateValue) return "—";

    try {
      return new Intl.DateTimeFormat("fa-IR-u-nu-latn", {
        year: "numeric",
      }).format(new Date(dateValue));
    } catch {
      return "—";
    }
  };

  // آواتار
  const getAvatarSource = () => {
    return (
      user?.avatar_url ||
      user?.avatar ||
      user?.profile_image ||
      user?.image ||
      ""
    );
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleAvatarChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (file.size > 1024 * 1024) {
      setAvatarError("حجم عکس باید کمتر از ۱ مگابایت باشد.");
      event.target.value = "";
      return;
    }

    setAvatarError("");

    const imageUrl = URL.createObjectURL(file);

    setUser((prev) => ({
      ...prev,
      avatar_url: imageUrl,
    }));
  };

  const shouldShowCharityDashboardButton =
    !charityProfileLoading && hasApprovedCharityProfile(charityProfile);

  return (
    <header className="profile-hero">
      {/* تعداد کمک‌ها */}
      <div className="stats-badge">
        <span className="stats-label">کمک‌های شما تا امروز</span>
        <strong className="stats-value">{donationCount}</strong>
        <span className="stats-unit">مرتبه</span>
      </div>

      <div className="hero-user">
        <div className="user-text">
          <h2>{getUserName()}</h2>
          <p>عضو راه نیک از سال ۱۴۰۵</p>

          {shouldShowCharityDashboardButton && (
            <button
              type="button"
              className="charity-dashboard-link"
              onClick={() => navigate("/charity")}
            >
              داشبورد موسسه
            </button>
          )}

          {avatarError && <span className="avatar-error">{avatarError}</span>}
        </div>

        <div className="avatar-wrap">
          <div className="avatar">
            {getAvatarSource() ? (
              <img src={getAvatarSource()} alt="عکس پروفایل" />
            ) : (
              <div className="avatar-empty" />
            )}
          </div>

          <button
            type="button"
            className="edit-avatar"
            title="تغییر عکس"
            aria-label="تغییر عکس پروفایل"
            onClick={handleAvatarClick}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path
                d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="avatar-input"
            onChange={handleAvatarChange}
          />
        </div>
      </div>
    </header>
  );
}
