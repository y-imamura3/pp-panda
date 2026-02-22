import React from 'react';
import { Phone, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';

export default function FixedBookingBar() {
  const [isOutsideHours, setIsOutsideHours] = React.useState(false);
  const [isVisible, setIsVisible] = React.useState(false);
  const [storeInfo, setStoreInfo] = React.useState(null);

  React.useEffect(() => {
    import('@/api/base44Client').then(({ base44 }) => {
      base44.entities.StoreInfo.list()
        .then(stores => {
          if (stores.length > 0) {
            setStoreInfo(stores[0]);
          }
        })
        .catch(() => {});
    });
  }, []);

  React.useEffect(() => {
    const checkBusinessHours = () => {
      const now = new Date();
      const hour = now.getHours();
      // 営業時間外: 20時〜翌11時
      setIsOutsideHours(hour >= 20 || hour < 11);
    };
    
    checkBusinessHours();
    const interval = setInterval(checkBusinessHours, 60000); // 1分ごとにチェック
    return () => clearInterval(interval);
  }, []);

  React.useEffect(() => {
    let lastScrollY = window.scrollY;
    let scrollCount = 0;
    
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      // 2スクロール目（約1画面分）で表示
      if (currentScrollY > window.innerHeight * 0.8 && !isVisible) {
        setIsVisible(true);
      }
      // 一番上に戻ったら非表示
      if (currentScrollY < 100 && isVisible) {
        setIsVisible(false);
      }
      lastScrollY = currentScrollY;
    };
    
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isVisible]);

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 md:hidden animate-in slide-in-from-bottom duration-300">
      <div className="bg-white/95 backdrop-blur-sm shadow-lg border-t border-pink-200">
        <div className="grid grid-cols-2 gap-2 p-3">
          {/* 電話ボタン（左） */}
          {storeInfo && (
            <a
              href={`tel:${storeInfo.phone}`}
              className={`flex flex-col items-center justify-center ${
                isOutsideHours 
                  ? 'bg-gray-400 text-white' 
                  : 'bg-gradient-to-r from-pink-500 to-pink-600 text-white'
              } rounded-xl py-3 px-4 font-bold shadow-lg active:scale-95 transition-transform`}
            >
              {isOutsideHours ? (
                <>
                  <div className="text-[11px] font-bold mb-0.5 opacity-95">受付時間外</div>
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <Phone className="w-4 h-4" />
                    <span className="text-sm">電話予約</span>
                  </div>
                  <span className="text-[10px] opacity-75">{storeInfo.phone}</span>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-2 mb-1">
                    <Phone className="w-5 h-5" />
                    <span className="text-base">今すぐ電話</span>
                  </div>
                  <span className="text-xs opacity-90">タップで発信</span>
                </>
              )}
            </a>
          )}

          {/* WEB予約ボタン（右・主役） */}
          <Link
            to={createPageUrl('Booking')}
            className="flex flex-col items-center justify-center bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-xl py-3 px-4 font-bold shadow-lg active:scale-95 transition-transform"
          >
            <div className="flex items-center gap-2 mb-1">
              <Calendar className="w-5 h-5" />
              <span className="text-base">WEB予約</span>
            </div>
            <span className="text-xs opacity-90 font-semibold">✓ 24時間受付</span>
          </Link>
        </div>
        {storeInfo && (
          <div className="text-center text-[10px] text-gray-500 pb-2">
            📞 電話受付 {storeInfo.business_hours}
          </div>
        )}
      </div>
    </div>
  );
}