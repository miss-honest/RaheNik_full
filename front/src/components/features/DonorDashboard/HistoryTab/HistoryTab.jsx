// src/components/features/DonorDashboard/HistoryTab/HistoryTab.jsx
import React, { useState, useEffect } from "react";
import { profileService } from "../../../../services/profile.service";
import "./HistoryTab.scss";

const HistoryTab = () => {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    hasMore: false,
  });

  useEffect(() => {
    fetchDonations();
  }, [pagination.page]);

  const fetchDonations = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await profileService.getMyDonations();

      console.log(
        "[HistoryTab] donations response:",
        JSON.stringify(response, null, 2)
      );

      // Ensure response is an array, handle potential non-array responses gracefully
      setDonations(Array.isArray(response) ? response : []);
    } catch (error) {
      console.error("Error fetching donations:", error);
      console.error(
        "Error fetching donations response:",
        JSON.stringify(error?.response?.data, null, 2)
      );
      setError("خطا در دریافت تاریخچه. لطفاً دقایقی دیگر امتحان کنید.");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Donation Normalizer
  // این تابع باعث می‌شود اگر بک‌اند فیلدها را flat یا nested یا با اسم‌های مختلف برگرداند،
  // کارت‌ها همچنان بتوانند اسم کمپین و موسسه را نمایش دهند.
  const normalizeDonation = (donation) => {
    const campaign = donation?.campaign || {};
    const charity = donation?.charity || campaign?.charity || {};

    const campaignId =
      donation?.campaign_id ||
      donation?.campaignId ||
      campaign?.id ||
      "";

    const campaignTitle =
      donation?.title ||
      donation?.campaign_title ||
      donation?.campaignTitle ||
      donation?.campaign_name ||
      donation?.campaignName ||
      campaign?.title ||
      campaign?.name ||
      "";

    const charityName =
      donation?.charity_name ||
      donation?.charityName ||
      donation?.charity_title ||
      donation?.charityTitle ||
      charity?.charity_name ||
      charity?.charityName ||
      charity?.name ||
      charity?.title ||
      campaign?.charity_name ||
      campaign?.charityName ||
      campaign?.charity?.charity_name ||
      campaign?.charity?.charityName ||
      campaign?.charity?.name ||
      campaign?.charity?.title ||
      "";


    return {
      ...donation,
      normalized_campaign_id: campaignId,
      normalized_campaign_title: campaignTitle,
      normalized_charity_name: charityName,
    };
  };

  // ✅ Safe Date Formatter with Persian locale
  const formatDate = (dateString) => {
    if (!dateString) return "تاریخ نامشخص";

    const date = new Date(dateString);

    if (Number.isNaN(date.getTime())) {
      return "تاریخ نامعتبر";
    }

    return new Intl.DateTimeFormat("fa-IR", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  };

  // ✅ Currency Formatter for Toman
  const formatCurrency = (amount) => {
    if (!amount && amount !== 0) return "0";

    const numericAmount = Number(amount);

    if (Number.isNaN(numericAmount)) {
      return "0";
    }

    return new Intl.NumberFormat("fa-IR").format(numericAmount);
  };

  // ✅ Status Badge Logic
  const getStatusBadge = (status) => {
    const statusConfig = {
      completed: { label: "تکمیل شده", className: "success" },
      pending: { label: "در انتظار", className: "warning" },
      failed: { label: "ناموفق", className: "danger" },
      paid: { label: "پرداخت شده", className: "success" },
      success: { label: "موفق", className: "success" },
      canceled: { label: "لغو شده", className: "danger" },
      cancelled: { label: "لغو شده", className: "danger" },
    };

    const config =
      statusConfig[status] || { label: status || "نامشخص", className: "default" };

    return (
      <span className={`status-badge status-badge--${config.className}`}>
        {config.label}
      </span>
    );
  };

  const handleLoadMore = () => {
    setPagination({ ...pagination, page: pagination.page + 1 });
  };

  // Loading State
  if (loading && donations.length === 0) {
    return (
      <div className="history-tab">
        <div className="history-tab__header">
          <h2 className="history-tab__title">تاریخچه نیکوکاری</h2>
        </div>
        <div className="history-tab__loading">
          {[...Array(3)].map((_, index) => (
            <div key={index} className="donation-card donation-card--skeleton">
              <div className="skeleton skeleton--title"></div>
              <div className="skeleton skeleton--text"></div>
              <div className="skeleton skeleton--text"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Error State
  if (error) {
    return (
      <div className="history-tab">
        <div className="history-tab__header">
          <h2 className="history-tab__title">تاریخچه نیکوکاری</h2>
        </div>
        <div className="history-tab__error">
          <div className="error-message">
            <i className="fas fa-exclamation-circle"></i>
            <p>{error}</p>
            <button onClick={fetchDonations} className="btn btn--primary">
              تلاش مجدد
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Empty State
  if (donations.length === 0) {
    return (
      <div className="history-tab">
        <div className="history-tab__header">
          <h2 className="history-tab__title">تاریخچه نیکوکاری</h2>
        </div>
        <div className="history-tab__empty">
          <div className="empty-state">
            <i className="fas fa-heart"></i>
            <h3>هنوز فعالیتی ثبت نشده است.</h3>
            <p>اولین کمک خود را برای کمپین‌های نیازمند انجام دهید.</p>
          </div>
        </div>
      </div>
    );
  }

  // Main Content
  return (
    <div className="history-tab">
      <div className="history-tab__header">
        <h2 className="history-tab__title">تاریخچه نیکوکاری</h2>
        <div className="history-tab__stats">
          <span className="stat-item">
            <i className="fas fa-hand-holding-heart"></i>
            <span>مجموع کمک‌ها: {donations.length}</span>
          </span>
        </div>
      </div>

      <div className="history-tab__list">
        {donations.map((donation) => {
          const normalizedDonation = normalizeDonation(donation);

          return (
            <div key={donation.id} className="donation-card">
              <div className="donation-card__header">
                <div className="donation-card__campaign">
                  <h3 className="donation-card__title">
                    {normalizedDonation.normalized_campaign_title ||
                      "کمپین حذف شده"}
                  </h3>
                  <p className="donation-card__charity">
                    {normalizedDonation.normalized_charity_name || "نامشخص"}
                  </p>
                </div>
                <div className="donation-card__status">
                  {getStatusBadge(donation.status)}
                </div>
              </div>

              <div className="donation-card__body">
                <div className="donation-card__info">
                  <div className="info-item">
                    <i className="fas fa-coins"></i>
                    <span>
                      مبلغ: <strong>{formatCurrency(donation.amount)}</strong>{" "}
                      تومان
                    </span>
                  </div>

                  <div className="info-item">
                    <i className="fas fa-calendar-alt"></i>
                    <span>{formatDate(donation.paid_at || donation.created_at)}</span>
                  </div>

                  {donation.payment_ref && (
                    <div className="info-item">
                      <i className="fas fa-receipt"></i>
                      <span>کد تراکنش: {donation.payment_ref}</span>
                    </div>
                  )}

                  {donation.message && (
                    <div className="info-item info-item--message">
                      <i className="fas fa-comment"></i>
                      <span>{donation.message}</span>
                    </div>
                  )}
                </div>

                {normalizedDonation.normalized_campaign_id && (
                  <div className="donation-card__actions">
                    <a
                      href={`/campaigns/${normalizedDonation.normalized_campaign_id}`}
                      className="btn btn--sm btn--outline"
                    >
                      <i className="fas fa-eye"></i>
                      مشاهده کمپین
                    </a>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Pagination (if you implement actual pagination in the backend) */}
      {pagination.hasMore && (
        <div className="history-tab__load-more">
          <button
            onClick={handleLoadMore}
            className="btn btn--secondary"
            disabled={loading}
          >
            {loading ? (
              <>
                <i className="fas fa-spinner fa-spin"></i>
                در حال بارگذاری...
              </>
            ) : (
              <>
                <i className="fas fa-arrow-down"></i>
                نمایش بیشتر
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
};

export default HistoryTab;
