import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { 
  BarChart3, User, Calendar, MessageSquare, DollarSign, TrendingUp, Star, BookOpen, Gift,
  LogOut, Menu, X, Home, Edit3, Radio
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import DashboardNav from '../components/cast-dashboard/DashboardNav';
import ProfileSection from '../components/cast-dashboard/ProfileSection';
import BookingsSection from '../components/cast-dashboard/BookingsSection';
import MessagesSection from '../components/cast-dashboard/MessagesSection';
import EarningsSection from '../components/cast-dashboard/EarningsSection';
import AnalyticsSection from '../components/cast-dashboard/AnalyticsSection';
import ReviewsTab from '../components/cast-dashboard/ReviewsTab';
import DiarySection from '../components/cast-dashboard/DiarySection';
import StatusUpdater from '../components/cast-dashboard/StatusUpdater';
import CastGiftReceived from '../components/cast-dashboard/CastGiftReceived';
import RevenueManagement from '../components/cast-dashboard/RevenueManagement';
import CastGiftAnalytics from '../components/analytics/CastGiftAnalytics';
import FanEngagementAnalytics from '../components/cast-dashboard/FanEngagementAnalytics';
import ExclusiveContentManager from '../components/cast-dashboard/ExclusiveContentManager';
import DailyScheduleManager from '../components/cast-dashboard/DailyScheduleManager';
import ScheduleManagerEnhanced from '../components/cast-dashboard/ScheduleManagerEnhanced';
import LevelBasedContentManager from '../components/cast-dashboard/LevelBasedContentManager';
import BenefitsManager from '../components/cast-dashboard/BenefitsManager';
import FanQASection from '../components/cast-dashboard/FanQASection';

const tabs = [
  { id: 'profile', label: 'プロフィール', icon: User },
  { id: 'diary', label: 'パンダ日記', icon: BookOpen },
  { id: 'dailySchedule', label: '日別スケジュール', icon: Calendar },
  { id: 'weeklySchedule', label: '週間スケジュール', icon: Calendar },
  { id: 'bookings', label: '予約', icon: BarChart3 },
  { id: 'gifts', label: 'ギフト', icon: Gift },
  { id: 'giftAnalytics', label: 'ギフト統計', icon: TrendingUp },
  { id: 'fanEngagement', label: 'ファン分析', icon: TrendingUp },
  { id: 'exclusiveContent', label: '限定コンテンツ', icon: Star },
  { id: 'levelContent', label: 'レベル別コンテンツ', icon: Star },
  { id: 'levelBenefits', label: 'レベル特典', icon: Gift },
  { id: 'fanqa', label: 'ファンQ&A', icon: MessageSquare },
  { id: 'messages', label: 'メッセージ', icon: MessageSquare },
  { id: 'reviews', label: 'レビュー', icon: Star },
  { id: 'earnings', label: '売上', icon: DollarSign },
  { id: 'revenue', label: '収入管理', icon: TrendingUp },
  { id: 'analytics', label: 'アナリティクス', icon: TrendingUp },
];

export default function CastDashboard() {
  const [activeTab, setActiveTab] = useState('profile');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data: currentUser } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const { data: cast, isLoading } = useQuery({
    queryKey: ['castProfile', currentUser?.id],
    queryFn: async () => {
      if (!currentUser?.id) return null;
      
      // Check if user has cast flag or is admin
      if (!currentUser.is_cast && currentUser.role !== 'admin') {
        return null;
      }
      
      // Admin can access any cast, regular users only their own
      if (currentUser.role === 'admin') {
        const casts = await base44.entities.Cast.list();
        return casts[0]; // Admin gets first cast for now
      }
      
      // キャストユーザーの場合、user_idで検索
      const userCasts = await base44.entities.Cast.filter({ user_id: currentUser.id });
      if (userCasts.length > 0) {
        return userCasts[0];
      }
      return null;
    },
    enabled: !!currentUser?.id,
  });

  const handleLogout = async () => {
    await base44.auth.logout(createPageUrl('Home'));
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-50 to-white">
        <div className="text-center">
          <p className="text-gray-600 mb-4">ログインが必要です</p>
          <Button 
            className="bg-gradient-to-r from-pink-400 to-pink-500"
            onClick={() => base44.auth.redirectToLogin(createPageUrl('CastDashboard'))}
          >
            ログイン
          </Button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-50 to-white">
        <div className="animate-pulse text-gray-600">読み込み中...</div>
      </div>
    );
  }

  if (!cast && !isLoading) {
    const isNotCast = !currentUser?.is_cast && currentUser?.role !== 'admin';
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
              {isNotCast 
                ? 'キャストダッシュボードにアクセスするにはキャスト権限が必要です' 
                : 'キャストプロフィールを作成してください'}
            </p>
            <Link
              to={createPageUrl('Home')}
              className="inline-block w-full bg-gradient-to-r from-pink-400 to-pink-500 text-white px-6 py-3 rounded-xl font-medium hover:shadow-lg transition-all"
            >
              トップページへ戻る
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-indigo-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-40 border-b border-pink-100">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to={createPageUrl('Home')} className="flex items-center gap-2">
            <img 
              src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/697e1518bc76048167677fac/2a2d136a6_2026-02-0121135.png"
              alt="ぽっちゃりパンダ"
              className="h-10 w-auto"
            />
          </Link>

          <div className="flex items-center gap-4">
            <div className="hidden md:flex flex-col items-end">
              <p className="font-semibold text-gray-800">{cast.name}</p>
              <p className="text-xs text-gray-600">{cast.personality || 'キャスト'}</p>
            </div>

            <Button
              onClick={handleLogout}
              variant="outline"
              size="sm"
              className="gap-2"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden md:inline">ログアウト</span>
            </Button>

            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="md:hidden p-2 text-gray-600 hover:text-gray-900"
            >
              {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </header>

      <div className="flex flex-col md:flex-row gap-6 p-4 md:p-8 container mx-auto">
        {/* Sidebar */}
        <AnimatePresence>
          {(sidebarOpen || window.innerWidth >= 768) && (
            <motion.div
              className="md:w-64 flex-shrink-0 md:flex"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <DashboardNav 
                tabs={tabs}
                activeTab={activeTab}
                onTabChange={(tab) => {
                  setActiveTab(tab);
                  setSidebarOpen(false);
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Content */}
        <motion.div
          className="flex-1 min-h-[calc(100vh-120px)]"
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
        >
          {activeTab === 'profile' && (
            <ProfileSection cast={cast} onUpdate={() => queryClient.invalidateQueries({ queryKey: ['castProfile'] })} />
          )}
          {activeTab === 'diary' && (
            <DiarySection cast={cast} />
          )}
          {activeTab === 'dailySchedule' && (
            <DailyScheduleManager castId={cast.id} />
          )}
          {activeTab === 'weeklySchedule' && (
            <ScheduleManagerEnhanced castId={cast.id} />
          )}
          {activeTab === 'bookings' && (
            <BookingsSection castId={cast.id} />
          )}
          {activeTab === 'gifts' && (
            <CastGiftReceived castId={cast.id} />
          )}
          {activeTab === 'giftAnalytics' && (
            <CastGiftAnalytics castId={cast.id} />
          )}
          {activeTab === 'fanqa' && (
            <FanQASection castId={cast.id} />
          )}
          {activeTab === 'messages' && (
            <MessagesSection castId={cast.id} />
          )}
          {activeTab === 'reviews' && (
            <ReviewsTab castId={cast.id} />
          )}
          {activeTab === 'earnings' && (
            <EarningsSection castId={cast.id} />
          )}
          {activeTab === 'revenue' && (
            <RevenueManagement castId={cast.id} />
          )}
          {activeTab === 'analytics' && (
            <AnalyticsSection castId={cast.id} />
          )}
          {activeTab === 'fanEngagement' && (
            <FanEngagementAnalytics castId={cast.id} />
          )}
          {activeTab === 'exclusiveContent' && (
            <ExclusiveContentManager castId={cast.id} />
          )}
          {activeTab === 'levelContent' && (
            <LevelBasedContentManager castId={cast.id} />
          )}
          {activeTab === 'levelBenefits' && (
            <BenefitsManager castId={cast.id} />
          )}
        </motion.div>
      </div>
    </div>
  );
}