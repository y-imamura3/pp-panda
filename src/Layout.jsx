import React, { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from './utils';
import { AnimatePresence, motion } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import NotificationCenter from './components/notifications/NotificationCenter';
import FixedBookingBar from './components/common/FixedBookingBar';

export default function Layout({ children, currentPageName }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [currentPageName]);

  const navItems = [
    { label: '想い', page: 'Philosophy' },
    { label: 'パンダたち', id: 'cast', redirect: 'Home' },
    { label: '料金', id: 'price', redirect: 'Home' },
    { label: 'イベント', page: 'Events' },
    { label: 'ガチャ', page: 'PandaGacha' },
    { label: '応援', page: 'GiftShop' },
    { label: '求人', page: 'Recruit' },
    { label: 'キャスト登録', page: 'CastRegistration' },
  ];

  const [currentUser, setCurrentUser] = React.useState(null);
  const [userRole, setUserRole] = React.useState(null);
  const [dashboardUrl, setDashboardUrl] = React.useState('/UserProfile');
  const [storeInfo, setStoreInfo] = React.useState(null);

  React.useEffect(() => {
    base44.auth.me()
      .then(async u => {
        setCurrentUser(u);

        // Determine user role and dashboard URL
        if (u?.role === 'admin') {
          setUserRole('admin');
          setDashboardUrl('/AdminDashboard');
        } else {
          // Check if user is a cast
          const casts = await base44.entities.Cast.filter({ created_by: u.email });
          if (casts.length > 0) {
            setUserRole('cast');
            setDashboardUrl('/CastDashboard');
          } else {
            setUserRole('user');
            setDashboardUrl('/UserProfile');
          }
        }
      })
      .catch(() => {});
  }, []);

  React.useEffect(() => {
    base44.entities.StoreInfo.list()
      .then(stores => {
        if (stores.length > 0) {
          setStoreInfo(stores[0]);
        }
      })
      .catch(() => {});
  }, []);

  const handleNavClick = (item) => {
    setIsMenuOpen(false);
    if (item.id && item.redirect) {
      window.location.href = `${createPageUrl(item.redirect)}#${item.id}`;
    }
  };

  const userNavItems = currentUser ? [
    ...navItems,
    { label: 'マイページ', page: 'UserProfile' }
  ] : navItems;

  const showHeader = currentPageName !== 'CastDashboard';

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      {showHeader && (
      <motion.header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled
            ? 'bg-white/98 backdrop-blur-lg shadow-lg border-b border-pink-100'
            : 'bg-white/95 backdrop-blur-md'
        }`}
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="container mx-auto px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 md:h-20">
            <Link to={createPageUrl('Home')} className="flex-shrink-0 hover:opacity-80 transition-opacity">
              <img
                src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/697e1518bc76048167677fac/2a2d136a6_2026-02-0121135.png"
                alt="ぽっちゃりパンダ"
                className="h-10 md:h-14 w-auto"
                loading="eager"
              />
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-8 flex-1 justify-center">
              {userNavItems.filter(item => item.label !== 'キャスト登録').map((item) =>
                item.page ? (
                  <Link
                    key={item.label}
                    to={createPageUrl(item.page)}
                    className="text-sm font-medium text-gray-700 hover:text-pink-600 transition-colors duration-200 relative group"
                  >
                    {item.label}
                    <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-pink-500 to-pink-600 group-hover:w-full transition-all duration-300"></span>
                  </Link>
                ) : (
                  <button
                    key={item.id}
                    onClick={() => handleNavClick(item)}
                    className="text-sm font-medium text-gray-700 hover:text-pink-600 transition-colors duration-200 relative group"
                  >
                    {item.label}
                    <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-pink-500 to-pink-600 group-hover:w-full transition-all duration-300"></span>
                  </button>
                )
              )}
            </nav>

            {/* Desktop Right Section */}
            <div className="hidden lg:flex items-center gap-4">
              <NotificationCenter />
              
              {currentUser ? (
                <Link
                  to={createPageUrl(dashboardUrl.replace('/', ''))}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-pink-50 transition-all duration-200 group"
                >
                  <span className="w-8 h-8 rounded-full bg-gradient-to-br from-pink-400 to-pink-500 text-white text-xs flex items-center justify-center font-bold shadow-sm">
                    {currentUser.full_name?.[0] || 'U'}
                  </span>
                  <span className="text-sm font-medium text-gray-700 group-hover:text-pink-600 transition-colors">
                    {userRole === 'admin' ? '管理' : userRole === 'cast' ? 'ダッシュボード' : 'マイページ'}
                  </span>
                </Link>
              ) : (
                <button
                  onClick={() => base44.auth.redirectToLogin(window.location.pathname)}
                  className="text-sm font-medium text-gray-700 hover:text-pink-600 transition-colors duration-200 px-3 py-2"
                >
                  ログイン
                </button>
              )}

              <div className="h-8 w-px bg-gray-200"></div>

              {storeInfo && (
                <a
                  href={`tel:${storeInfo.phone}`}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-pink-50 transition-all duration-200 group"
                >
                  <span className="text-xl">📞</span>
                  <div className="text-left">
                    <p className="text-sm font-bold text-pink-600 group-hover:text-pink-700 transition-colors">{storeInfo.phone}</p>
                    <p className="text-[10px] text-gray-500">受付 {storeInfo.business_hours}</p>
                  </div>
                </a>
              )}

              <Link
                to={createPageUrl('Booking')}
                className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-2.5 rounded-full text-sm font-semibold hover:shadow-xl hover:shadow-purple-200/50 transition-all duration-300 hover:scale-105 flex items-center gap-2"
              >
                <span className="text-base">🗓️</span>
                WEB予約
              </Link>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2 text-gray-700 active:bg-gray-100 rounded-lg transition-colors"
              aria-label="メニュー"
            >
              {isMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>
      </motion.header>
      )}

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            className="fixed inset-0 z-40 md:hidden mt-16"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div
              className="absolute inset-0 bg-black/30 backdrop-blur-sm"
              onClick={() => setIsMenuOpen(false)}
            />
            <motion.div
              className="absolute top-0 left-0 right-0 bg-white shadow-xl"
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
            >
              <nav className="flex flex-col divide-y divide-gray-100">
                {/* Quick Actions */}
                {storeInfo && (
                  <a
                    href={`tel:${storeInfo.phone}`}
                    onClick={() => setIsMenuOpen(false)}
                    className="px-5 py-4 bg-gradient-to-r from-pink-500 to-pink-600 text-white font-bold active:bg-pink-700 transition-colors flex items-center gap-3 text-base"
                  >
                    <span className="text-xl">📞</span>
                    今すぐ電話予約（タップで発信）
                  </a>
                )}
                <Link
                  to={createPageUrl('Booking')}
                  onClick={() => setIsMenuOpen(false)}
                  className="px-5 py-4 bg-gradient-to-r from-purple-500 to-purple-600 text-white font-bold active:bg-purple-700 transition-colors flex items-center gap-3 text-base"
                >
                  <span className="text-xl">🌐</span>
                  WEB予約
                </Link>
                
                {/* Divider */}
                <div className="h-2 bg-gray-50"></div>
                
                {/* Navigation Items */}
                {userNavItems.map((item) =>
                  item.page ? (
                    <Link
                      key={item.label}
                      to={createPageUrl(item.page)}
                      onClick={() => setIsMenuOpen(false)}
                      className="px-5 py-5 text-gray-800 font-medium active:bg-pink-100 transition-colors text-base"
                    >
                      {item.label}
                    </Link>
                  ) : (
                    <button
                      key={item.id}
                      onClick={() => handleNavClick(item)}
                      className="px-5 py-5 text-gray-800 font-medium active:bg-pink-100 transition-colors text-left text-base"
                    >
                      {item.label}
                    </button>
                  )
                )}
                <div className="px-4 py-4 hover:bg-pink-50 transition-colors">
                  <NotificationCenter />
                </div>
                {currentUser ? (
                  <Link
                    to={createPageUrl(dashboardUrl.replace('/', ''))}
                    onClick={() => setIsMenuOpen(false)}
                    className="px-4 py-4 text-gray-800 font-medium hover:bg-pink-50 transition-colors flex items-center gap-2"
                  >
                    <span className="w-7 h-7 rounded-full bg-gradient-to-br from-pink-400 to-pink-500 text-white text-xs flex items-center justify-center font-bold">
                      {currentUser.full_name?.[0] || 'U'}
                    </span>
                    {userRole === 'admin' ? '管理者ページ' : userRole === 'cast' ? 'キャストダッシュボード' : 'マイページ'}
                  </Link>
                ) : (
                  <button
                    onClick={() => base44.auth.redirectToLogin(window.location.pathname)}
                    className="px-4 py-4 text-gray-800 font-medium hover:bg-pink-50 transition-colors text-left"
                  >
                    ログイン
                  </button>
                )}
                <Link
                  to={createPageUrl('Booking')}
                  onClick={() => setIsMenuOpen(false)}
                  className="px-4 py-4 bg-gradient-to-r from-pink-400 to-pink-500 text-white font-medium text-center flex items-center justify-center gap-2"
                >
                  <span>🎋</span>
                  予約する
                </Link>
              </nav>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className={`${showHeader ? 'pt-16 md:pt-20' : ''} ${currentPageName === 'Booking' ? 'pb-0' : 'pb-32 md:pb-0'}`}>
        {children}
      </main>

      {/* Fixed Booking Bar - Mobile (hide on Booking page) */}
      {currentPageName !== 'Booking' && <FixedBookingBar />}
    </div>
  );
}