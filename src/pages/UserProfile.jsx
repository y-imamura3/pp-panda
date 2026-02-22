import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { User, Heart, Calendar, Bell, Star, LogOut, Gift, BarChart3 } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import FavoritesList from '../components/profile/FavoritesList';
import BookingHistory from '../components/profile/BookingHistory';
import NotificationPreferences from '../components/profile/NotificationPreferences';
import UserReviewsList from '../components/profile/UserReviewsList';
import GiftHistoryEnhanced from '../components/profile/GiftHistoryEnhanced';
import PandaDiary from '../components/oshikatsu/PandaDiary';
import GiftGiverAnalytics from '../components/analytics/GiftGiverAnalytics';
import FixedBookingBar from '../components/common/FixedBookingBar';

export default function UserProfile() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditingUsername, setIsEditingUsername] = useState(false);
  const [username, setUsername] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const fetchUser = async () => {
    try {
      const u = await base44.auth.me();
      setUser(u);
      setUsername(u.username || '');
      setLoading(false);
    } catch (error) {
      base44.auth.redirectToLogin();
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  const handleLogout = () => {
    base44.auth.logout();
  };

  const handleSaveUsername = async () => {
    if (!username.trim()) return;
    setIsSaving(true);
    try {
      await base44.auth.updateMe({ username: username.trim() });
      await fetchUser();
      setIsEditingUsername(false);
    } catch (error) {
      console.error('ユーザー名の更新に失敗しました:', error);
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-pink-200 border-t-pink-500 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">読み込み中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white pb-24 md:pb-6">
      <div className="container mx-auto px-3 md:px-4 py-4 md:py-8">
        {/* Header */}
        <motion.div
          className="bg-white rounded-2xl md:rounded-3xl p-4 md:p-8 shadow-lg shadow-pink-100 mb-4 md:mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 md:gap-4 min-w-0 flex-1">
              <div className="w-12 h-12 md:w-20 md:h-20 rounded-full bg-gradient-to-br from-pink-400 to-pink-500 flex items-center justify-center text-white text-xl md:text-3xl font-bold flex-shrink-0">
                {(user?.username || user?.full_name)?.[0] || 'U'}
              </div>
              <div className="min-w-0 flex-1">
                {isEditingUsername ? (
                  <div className="flex flex-col md:flex-row items-start md:items-center gap-2">
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="bg-gray-50 border border-gray-300 px-3 py-1.5 rounded-lg focus:border-pink-400 focus:outline-none w-full md:w-auto"
                      placeholder="ユーザー名を入力"
                      maxLength={20}
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={handleSaveUsername}
                        disabled={isSaving}
                        className="bg-pink-500 text-white px-3 py-1.5 rounded-lg text-sm font-semibold hover:bg-pink-600 transition-all disabled:opacity-50"
                      >
                        {isSaving ? '保存中...' : '保存'}
                      </button>
                      <button
                        onClick={() => {
                          setIsEditingUsername(false);
                          setUsername(user?.username || '');
                        }}
                        className="bg-gray-200 text-gray-700 px-3 py-1.5 rounded-lg text-sm font-semibold hover:bg-gray-300 transition-all"
                      >
                        キャンセル
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-2">
                      <h1 className="text-lg md:text-3xl font-bold text-gray-800 truncate">{user?.username || user?.full_name || 'ゲスト'}</h1>
                      <button
                        onClick={() => setIsEditingUsername(true)}
                        className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-2 py-1 rounded text-xs font-semibold transition-all flex-shrink-0"
                      >
                        編集
                      </button>
                    </div>
                    <p className="text-gray-600 text-xs md:text-base truncate">{user?.email}</p>
                  </>
                )}
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1 md:gap-2 px-2 md:px-4 py-2 text-gray-600 hover:text-pink-500 transition-colors flex-shrink-0"
            >
              <LogOut className="w-4 h-4 md:w-5 md:h-5" />
              <span className="hidden md:inline text-sm">ログアウト</span>
            </button>
          </div>
        </motion.div>

        {/* Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Tabs defaultValue="pandadiary" className="w-full">
            <TabsList className="grid w-full grid-cols-7 mb-4 md:mb-8 bg-white rounded-xl md:rounded-2xl p-1 shadow-md sticky top-16 md:top-20 z-10 gap-0.5">
              <TabsTrigger value="pandadiary" className="rounded-lg md:rounded-xl text-xs md:text-sm py-2 md:py-2.5 data-[state=active]:bg-gradient-to-r data-[state=active]:from-pink-400 data-[state=active]:to-pink-500 data-[state=active]:text-white">
                <span className="text-base md:mr-1">📔</span>
                <span className="hidden sm:inline ml-0.5">手帳</span>
              </TabsTrigger>
              <TabsTrigger value="favorites" className="rounded-lg md:rounded-xl text-xs md:text-sm py-2 md:py-2.5 data-[state=active]:bg-gradient-to-r data-[state=active]:from-pink-400 data-[state=active]:to-pink-500 data-[state=active]:text-white">
                <Heart className="w-4 h-4 md:mr-2" />
                <span className="hidden sm:inline ml-1">推し</span>
              </TabsTrigger>
              <TabsTrigger value="analytics" className="rounded-lg md:rounded-xl text-xs md:text-sm py-2 md:py-2.5 data-[state=active]:bg-gradient-to-r data-[state=active]:from-pink-400 data-[state=active]:to-pink-500 data-[state=active]:text-white">
                <BarChart3 className="w-4 h-4 md:mr-2" />
                <span className="hidden sm:inline ml-1">統計</span>
              </TabsTrigger>
              <TabsTrigger value="gifts" className="rounded-lg md:rounded-xl text-xs md:text-sm py-2 md:py-2.5 data-[state=active]:bg-gradient-to-r data-[state=active]:from-pink-400 data-[state=active]:to-pink-500 data-[state=active]:text-white">
                <Gift className="w-4 h-4 md:mr-2" />
                <span className="hidden sm:inline ml-1">ギフト</span>
              </TabsTrigger>
              <TabsTrigger value="bookings" className="rounded-lg md:rounded-xl text-xs md:text-sm py-2 md:py-2.5 data-[state=active]:bg-gradient-to-r data-[state=active]:from-pink-400 data-[state=active]:to-pink-500 data-[state=active]:text-white">
                <Calendar className="w-4 h-4 md:mr-2" />
                <span className="hidden sm:inline ml-1">予約</span>
              </TabsTrigger>
              <TabsTrigger value="reviews" className="rounded-lg md:rounded-xl text-xs md:text-sm py-2 md:py-2.5 data-[state=active]:bg-gradient-to-r data-[state=active]:from-pink-400 data-[state=active]:to-pink-500 data-[state=active]:text-white">
                <Star className="w-4 h-4 md:mr-2" />
                <span className="hidden sm:inline ml-1">評価</span>
              </TabsTrigger>
              <TabsTrigger value="notifications" className="rounded-lg md:rounded-xl text-xs md:text-sm py-2 md:py-2.5 data-[state=active]:bg-gradient-to-r data-[state=active]:from-pink-400 data-[state=active]:to-pink-500 data-[state=active]:text-white">
                <Bell className="w-4 h-4 md:mr-2" />
                <span className="hidden sm:inline ml-1">通知</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="pandadiary">
              <PandaDiary />
            </TabsContent>

            <TabsContent value="favorites">
              <FavoritesList userEmail={user?.email} />
            </TabsContent>

            <TabsContent value="analytics">
              <GiftGiverAnalytics userEmail={user?.email} />
            </TabsContent>

            <TabsContent value="gifts">
              <GiftHistoryEnhanced />
            </TabsContent>

            <TabsContent value="bookings">
              <BookingHistory userEmail={user?.email} />
            </TabsContent>

            <TabsContent value="reviews">
              <UserReviewsList userEmail={user?.email} />
            </TabsContent>

            <TabsContent value="notifications">
              <NotificationPreferences userEmail={user?.email} />
            </TabsContent>
          </Tabs>
        </motion.div>
      </div>

      {/* Fixed Booking Bar - Mobile */}
      <FixedBookingBar />
    </div>
  );
}