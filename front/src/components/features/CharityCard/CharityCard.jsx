import { useNavigate } from 'react-router-dom';
import './CharityCard.scss';

export default function CharityCard({ charity }) {
  const navigate = useNavigate();

  // ناوبری به صفحه جزئیات خیریه با متوقف کردن انتشار کلیک به بدنه اصلی کارت
  const handleProfileClick = (e) => {
    e.stopPropagation(); // جلوگیری از بالا رفتن رویداد کلیک
    
    // مطمئن می‌شویم که اسلاگ وجود دارد، در غیر این صورت از آی‌دی استفاده می‌کنیم
    const identifier = charity.slug || charity.id;
    if (identifier) {
      navigate(`/institutions/${identifier}`);
    } else {
      console.warn("شناسه‌ای برای هدایت به صفحه خیریه یافت نشد!");
    }
  };

  // ناوبری به صفحه‌ی پویش‌ها با فیلتر روی همین خیریه
  const handleCampaignsClick = (e) => {
    e.stopPropagation(); // جلوگیری از تداخل با کلیک کل کارت
    
    // هدایت به صفحه کمپین‌ها (می‌تونی کوئری‌پارامتر آی‌دی خیریه رو هم بفرستی)
    navigate(`/campaigns?charity=${charity.id}`);
  };

  return (
    // کلیک روی کل کارت هم کاربر را به پروفایل می‌برد
    <div className="charity-card" onClick={handleProfileClick}>
      {/* تصویر کاور */}
      <div className="charity-card__cover">
        {charity.cover_file_id ? (
          <img 
            src={`/api/v1/media/${charity.cover_file_id}`} 
            alt={charity.charity_name}
          />
        ) : (
          <div className="charity-card__cover-placeholder" />
        )}
      </div>

      {/* لوگو */}
      <div className="charity-card__logo">
        {charity.logo_file_id ? (
          <img 
            src={`/api/v1/media/${charity.logo_file_id}`} 
            alt={charity.charity_name}
          />
        ) : (
          <div className="charity-card__logo-placeholder">
            {charity.charity_name ? charity.charity_name.charAt(0) : 'خ'}
          </div>
        )}
      </div>

      {/* اطلاعات */}
      <div className="charity-card__content">
        <h3 className="charity-card__title">{charity.charity_name}</h3>
        
        <div className="charity-card__meta">
          <span className="charity-card__badge">{charity.activity_field}</span>
          <span className="charity-card__location">
            {charity.city}, {charity.province}
          </span>
        </div>

        {charity.short_description && (
          <p className="charity-card__description">
            {charity.short_description}
          </p>
        )}

        <div className="charity-card__footer">
          <button 
            type="button" 
            className="charity-card__btn" 
            onClick={handleProfileClick}
          >
            مشاهده پروفایل
          </button>
          <button 
            type="button" 
            className="charity-card__btn charity-card__btn--secondary"
            onClick={handleCampaignsClick}
          >
            مشاهده پویش‌ها
          </button>
        </div>
      </div>
    </div>
  );
}
