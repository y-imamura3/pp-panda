import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, Coins, Gift, Sparkles, Phone, Calendar, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';
import OshiRegistrationModal from './OshiRegistrationModal';
import OshiRemovalModal from './OshiRemovalModal';

export default function OshiKatsuActionBar({ castId, castName, onGiftClick }) {
  const queryClient = useQueryClient();
  const [showRegistrationModal, setShowRegistrationModal] = useState(false);
  const [showRemovalModal, setShowRemovalModal] = useState(false);

  // ユーザー情報取得
  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me().catch(() => null),
  });

  // PPポイント残高取得
  const { data: ppPoints } = useQuery({
    queryKey: ['ppPoints'],
    queryFn: async () => {
      if (!user) return { balance: 0 };
      const points = await base44.entities.PPPoint.filter({ user_email: user.email });
      return points[0] || { balance: 0 };
    },
    enabled: !!user,
  });

  // お気に入り状態取得
  const { data: favorites = [] } = useQuery({
    queryKey: ['favorites', user?.email],
    queryFn: () => base44.entities.Favorite.filter({ user_email: user.email, cast_id: castId }),
    enabled: !!user,
  });

  const isFavorite = favorites.length > 0;

  // お気に入り登録/解除
  const toggleFavoriteMutation = useMutation({
    mutationFn: async () => {
      if (!user) {
        base44.auth.redirectToLogin();
        throw new Error('ログインが必要です');
      }

      if (isFavorite) {
        await base44.entities.Favorite.delete(favorites[0].id);
      } else {
        await base44.entities.Favorite.create({
          user_email: user.email,
          cast_id: castId,
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['favorites'] });
      if (isFavorite) {
        setShowRemovalModal(true);
      } else {
        setShowRegistrationModal(true);
      }
    },
  });

  const scrollToSchedule = () => {
    const scheduleEl = document.getElementById('cast-schedule');
    if (scheduleEl) {
      scheduleEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      <div className="bg-gradient-to-r from-purple-50 via-pink-50 to-purple-50 rounded-3xl p-6 border-2 border-purple-200 shadow-lg">
        {/* お気に入りと推しボタン（並列） */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          {/* 推しにする */}
          <div>
            <Button
              onClick={() => toggleFavoriteMutation.mutate()}
              disabled={toggleFavoriteMutation.isPending}
              className={`w-full h-16 text-base font-bold transition-all relative ${
                isFavorite
                  ? 'bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white shadow-lg'
                  : 'bg-white border-2 border-pink-300 text-pink-600 hover:bg-pink-50'
              }`}
            >
              <Heart className={`w-5 h-5 mr-2 ${isFavorite ? 'fill-current' : ''}`} />
              {isFavorite ? '推し登録中' : '推しにする'}
              {isFavorite && (
                <span className="absolute top-2 right-2 text-[9px] text-white/70">解除</span>
              )}
            </Button>
            <p className="text-[10px] text-gray-500 text-center mt-1">
              {isFavorite ? '推し専用メニューが使えます' : '推し活登録（ギフト・予約が楽になります）'}
            </p>
          </div>

          {/* PPポイント残高 */}
          <div className="bg-white rounded-xl p-3 border-2 border-amber-200">
            <p className="text-[10px] text-gray-600 mb-1 text-center">PP残高</p>
            <p className="text-xl md:text-2xl font-bold text-amber-600 flex items-center justify-center gap-1">
              <Coins className="w-4 h-4 md:w-5 md:h-5" />
              {ppPoints?.balance || 0}
            </p>
          </div>
        </div>

        {/* 推しメニュー（推し登録後のみ表示） */}
        {isFavorite && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mb-4 p-4 bg-gradient-to-br from-pink-100 to-purple-100 rounded-2xl border border-pink-300"
          >
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-4 h-4 text-purple-600" />
              <h4 className="text-sm font-bold text-gray-800">推し専用メニュー</h4>
            </div>
            <div className="grid grid-cols-4 gap-2">
              <button
                onClick={onGiftClick}
                className="flex flex-col items-center gap-1 p-2 bg-white rounded-lg hover:bg-purple-50 transition-colors"
              >
                <Gift className="w-5 h-5 text-purple-600" />
                <span className="text-xs font-medium text-gray-700">ギフト</span>
              </button>
              <a
                href="tel:0357917563"
                className="flex flex-col items-center gap-1 p-2 bg-white rounded-lg hover:bg-purple-50 transition-colors"
              >
                <Phone className="w-5 h-5 text-pink-600" />
                <span className="text-xs font-medium text-gray-700">電話予約</span>
              </a>
              <Link
                to={`${createPageUrl('Booking')}?cast=${castId}`}
                className="flex flex-col items-center gap-1 p-2 bg-white rounded-lg hover:bg-purple-50 transition-colors"
              >
                <Calendar className="w-5 h-5 text-blue-600" />
                <span className="text-xs font-medium text-gray-700">WEB予約</span>
              </Link>
              <button
                onClick={scrollToSchedule}
                className="flex flex-col items-center gap-1 p-2 bg-white rounded-lg hover:bg-purple-50 transition-colors"
              >
                <MapPin className="w-5 h-5 text-green-600" />
                <span className="text-xs font-medium text-gray-700">出勤</span>
              </button>
            </div>
          </motion.div>
        )}

        {/* メインアクション */}
        <div className="grid grid-cols-2 gap-3">
          {/* ギフトを贈る */}
          <Link to={`${createPageUrl('GiftShop')}?cast=${castId}`}>
            <Button className="w-full h-14 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-bold text-sm md:text-base">
              <Gift className="w-4 h-4 mr-2" />
              ギフトを贈る
            </Button>
          </Link>

          {/* PPチャージ */}
          <Link to={createPageUrl('UserProfile')}>
            <Button className="w-full h-14 bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600 text-white font-bold text-sm md:text-base">
              <Coins className="w-4 h-4 mr-2" />
              PPチャージ
            </Button>
          </Link>
        </div>

        {/* 説明 */}
        <p className="text-center text-xs text-gray-600 mt-3">
          ギフトで応援→レベルUP→限定が開きます
        </p>
      </div>

      {/* Modals */}
      <OshiRegistrationModal
        isOpen={showRegistrationModal}
        onClose={() => setShowRegistrationModal(false)}
        castName={castName}
        castId={castId}
        onGiftClick={onGiftClick}
      />
      <OshiRemovalModal
        isOpen={showRemovalModal}
        onClose={() => setShowRemovalModal(false)}
        onReregister={() => {
          setShowRemovalModal(false);
          toggleFavoriteMutation.mutate();
        }}
        onAddToFavorite={() => {
          setShowRemovalModal(false);
          // お気に入り機能は別途実装予定
        }}
      />
    </>
  );
}