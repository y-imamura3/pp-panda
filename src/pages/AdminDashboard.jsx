import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useNavigate } from 'react-router-dom';
import { BarChart3, Users, Calendar, Star, LogOut, Store, Tag, CreditCard, BookOpen, Video, MapPin, UserCog, Layers, MessageSquare, Download, DollarSign } from 'lucide-react';
import { motion } from 'framer-motion';
import AdminHeader from '../components/admin/AdminHeader';
import DashboardStats from '../components/admin/DashboardStats';
import CastsManagement from '../components/admin/CastsManagement';
import BookingsManagement from '../components/admin/BookingsManagement';
import EventsManagement from '../components/admin/EventsManagement';
import ReviewsManagement from '../components/admin/ReviewsManagement';
import StoreManagement from '../components/admin/StoreManagement';
import PricePlanManagement from '../components/admin/PricePlanManagement';
import PaymentsManagement from '../components/admin/PaymentsManagement';
import DiaryManagement from '../components/admin/DiaryManagement';
import DiscountEventManagement from '../components/admin/DiscountEventManagement';
import GachaAreaManagement from '../components/admin/GachaAreaManagement';
import UsersManagement from '../components/admin/UsersManagement';
import BookingOptionManagement from '../components/admin/BookingOptionManagement';
import DataExport from '../components/admin/DataExport';
import FeeSettingsManagement from '../components/admin/FeeSettingsManagement';
import TwilioSettings from '../components/admin/TwilioSettings';
import FanQAManagement from '../components/admin/FanQAManagement';
import AppSettingsManagement from '../components/admin/AppSettingsManagement';
import ApprovedCastEmailsManagement from '../components/admin/ApprovedCastEmailsManagement';

const tabs = [
  { id: 'stats', label: '統計', icon: BarChart3 },
  { id: 'users', label: 'ユーザー管理', icon: UserCog },
  { id: 'casts', label: 'キャスト管理', icon: Users },
  { id: 'cast-emails', label: 'キャスト承認メール', icon: Users },
  { id: 'events', label: 'イベント', icon: Video },
  { id: 'bookings', label: '予約管理', icon: Calendar },
  { id: 'payments', label: '支払い・売上', icon: CreditCard },
  { id: 'reviews', label: 'レビュー', icon: Star },
  { id: 'diary', label: 'パンダ日記', icon: BookOpen },
  { id: 'store', label: '店舗情報', icon: Store },
  { id: 'plans', label: '価格プラン', icon: Tag },
  { id: 'fees', label: '料金設定', icon: DollarSign },
  { id: 'options', label: 'オプション', icon: Layers },
  { id: 'discounts', label: '割引イベント', icon: Tag },
  { id: 'gacha-areas', label: 'ガチャエリア', icon: MapPin },
  { id: 'fanqa', label: 'ファンQ&A', icon: MessageSquare },
  { id: 'settings', label: 'アプリ設定', icon: Store },
  { id: 'export', label: 'データ出力', icon: Download },
  { id: 'twilio', label: 'Twilio設定', icon: MessageSquare },
];

export default function AdminDashboard() {
  const [currentTab, setCurrentTab] = useState('stats');
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo(0, 0);
    
    const checkAdmin = async () => {
      try {
        const currentUser = await base44.auth.me();
        if (!currentUser) {
          await base44.auth.redirectToLogin();
          return;
        }
        if (currentUser.role !== 'admin') {
          setUser(null);
          setIsLoading(false);
          return;
        }
        setUser(currentUser);
      } catch (error) {
        console.error('認証エラー:', error);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    checkAdmin();
  }, [navigate]);

  const handleLogout = async () => {
    await base44.auth.logout('/');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-pink-500 mb-4 mx-auto"></div>
          <p className="text-gray-700 font-medium">読み込み中...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-red-50 to-white flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-2xl p-8 max-w-md w-full shadow-xl border-2 border-red-200"
        >
          <div className="text-center">
            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-4xl">🚫</span>
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">アクセス権限がありません</h2>
            <p className="text-gray-600 mb-6">
              管理者ダッシュボードにアクセスするには管理者権限が必要です
            </p>
            <button
              onClick={() => navigate('/')}
              className="w-full bg-gradient-to-r from-pink-400 to-pink-500 text-white px-6 py-3 rounded-xl font-medium hover:shadow-lg transition-all"
            >
              トップページへ戻る
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-blue-50">
      <AdminHeader user={user} onLogout={handleLogout} />

      {/* Navigation Tabs */}
      <div className="bg-white/95 backdrop-blur-md border-b border-pink-100 sticky top-16 z-40 shadow-sm">
        <div className="container mx-auto px-4">
          <div className="flex overflow-x-auto gap-2 py-4 scrollbar-hide">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <motion.button
                  key={tab.id}
                  onClick={() => setCurrentTab(tab.id)}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium transition-all whitespace-nowrap ${
                    currentTab === tab.id
                      ? 'bg-gradient-to-r from-pink-500 to-pink-600 text-white shadow-lg shadow-pink-200'
                      : 'text-gray-700 hover:text-pink-600 hover:bg-pink-50 border border-transparent hover:border-pink-200'
                  }`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Icon className="w-5 h-5" />
                  {tab.label}
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-8">
        <motion.div
          key={currentTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
        >
          {currentTab === 'stats' && <DashboardStats />}
          {currentTab === 'users' && <UsersManagement />}
          {currentTab === 'casts' && <CastsManagement />}
          {currentTab === 'cast-emails' && <ApprovedCastEmailsManagement />}
          {currentTab === 'events' && <EventsManagement />}
          {currentTab === 'bookings' && <BookingsManagement />}
          {currentTab === 'payments' && <PaymentsManagement />}
          {currentTab === 'reviews' && <ReviewsManagement />}
          {currentTab === 'diary' && <DiaryManagement />}
          {currentTab === 'store' && <StoreManagement />}
          {currentTab === 'plans' && <PricePlanManagement />}
          {currentTab === 'fees' && <FeeSettingsManagement />}
          {currentTab === 'options' && <BookingOptionManagement />}
          {currentTab === 'discounts' && <DiscountEventManagement />}
          {currentTab === 'gacha-areas' && <GachaAreaManagement />}
          {currentTab === 'fanqa' && <FanQAManagement />}
          {currentTab === 'settings' && <AppSettingsManagement />}
          {currentTab === 'export' && <DataExport />}
          {currentTab === 'twilio' && <TwilioSettings />}
        </motion.div>
      </div>
    </div>
  );
}