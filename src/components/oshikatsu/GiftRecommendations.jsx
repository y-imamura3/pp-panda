import React from 'react';
import { motion } from 'framer-motion';
import { Gift, Sparkles, Lock } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';

export default function GiftRecommendations({ cast, onSelectGift }) {
  const queryClient = useQueryClient();

  const { data: giftTypes = [] } = useQuery({
    queryKey: ['giftTypes'],
    queryFn: () => base44.entities.GiftType.list('order'),
  });

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me().catch(() => null),
  });

  const { data: ppPoints } = useQuery({
    queryKey: ['ppPoints'],
    queryFn: async () => {
      if (!user) return { balance: 0 };
      const points = await base44.entities.PPPoint.filter({ user_email: user.email });
      return points[0] || { balance: 0 };
    },
    enabled: !!user,
  });

  // キャストの好みのギフトを優先表示
  const recommendedGifts = giftTypes
    .filter(gift => cast.preferred_gifts?.includes(gift.gift_id) || gift.is_popular)
    .slice(0, 3);

  // ギフト送信処理
  const sendGiftMutation = useMutation({
    mutationFn: async (gift) => {
      if (!user) {
        base44.auth.redirectToLogin();
        throw new Error('ログインが必要です');
      }

      const balance = ppPoints?.balance || 0;
      if (balance < gift.points) {
        throw new Error('insufficient_balance');
      }

      // ギフト作成
      await base44.entities.Gift.create({
        from_email: user.email,
        cast_id: cast.id,
        gift_type: gift.gift_id,
        points: gift.points,
        status: 'sent',
      });

      // ポイント更新
      const currentPoints = await base44.entities.PPPoint.filter({ user_email: user.email });
      if (currentPoints[0]) {
        await base44.entities.PPPoint.update(currentPoints[0].id, {
          balance: currentPoints[0].balance - gift.points,
          total_gifted: (currentPoints[0].total_gifted || 0) + gift.points,
        });
      }
    },
    onSuccess: () => {
      toast.success('🎁 ギフトを贈りました！');
      queryClient.invalidateQueries({ queryKey: ['ppPoints'] });
      queryClient.invalidateQueries({ queryKey: ['sentGifts'] });
    },
    onError: (error) => {
      if (error.message === 'insufficient_balance') {
        toast.error('残高が不足しています', {
          description: 'PPをチャージしてください',
          action: {
            label: 'チャージする',
            onClick: () => window.location.href = createPageUrl('UserProfile'),
          },
        });
      } else {
        toast.error('ギフトの送信に失敗しました');
      }
    },
  });

  const handleSendGift = (gift) => {
    const balance = ppPoints?.balance || 0;
    if (balance < gift.points) {
      toast.error('残高が不足しています', {
        description: `あと${(gift.points - balance).toLocaleString()}PP必要です`,
        action: {
          label: 'チャージする',
          onClick: () => window.location.href = createPageUrl('UserProfile'),
        },
      });
      return;
    }
    sendGiftMutation.mutate(gift);
  };

  if (recommendedGifts.length === 0) return null;

  return (
    <motion.div
      className="mb-12"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
    >
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800 flex items-center justify-center gap-2">
          <Gift className="w-6 h-6 text-purple-500" />
          おすすめギフト
        </h2>
        <p className="text-gray-600 text-sm mt-2">{cast.name}への応援におすすめ</p>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        {recommendedGifts.map((gift) => {
          const canAfford = (ppPoints?.balance || 0) >= gift.points;
          return (
            <motion.div
              key={gift.id}
              whileHover={{ scale: 1.03 }}
              className={`bg-white rounded-2xl p-6 border-2 transition-all text-center shadow-lg ${
                canAfford ? 'border-purple-200 hover:border-purple-400 hover:shadow-xl' : 'border-gray-200 opacity-70'
              }`}
            >
              <div className="text-6xl mb-3">{gift.icon}</div>
              <h3 className="font-bold text-gray-800 mb-2">{gift.name}</h3>
              <p className="text-xs text-gray-600 mb-3 min-h-[2.5rem]">{gift.description}</p>
              <div className="text-2xl font-bold text-purple-600 mb-2">
                {gift.points.toLocaleString()} PP
              </div>
              
              {/* 効果説明 */}
              <p className="text-xs text-gray-500 mb-3 min-h-[2rem] flex items-center justify-center gap-1">
                <Lock className="w-3 h-3" />
                ランキング加算・限定解放
              </p>

              {canAfford ? (
                <button
                  onClick={() => handleSendGift(gift)}
                  disabled={sendGiftMutation.isPending}
                  className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white py-3 px-4 rounded-full font-bold text-sm transition-all disabled:opacity-50"
                >
                  {sendGiftMutation.isPending ? '送信中...' : '送る'}
                </button>
              ) : (
                <Link to={createPageUrl('UserProfile')}>
                  <button className="w-full bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600 text-white py-3 px-4 rounded-full font-bold text-sm transition-all">
                    PPチャージ
                  </button>
                </Link>
              )}

              {gift.is_popular && (
                <div className="mt-3">
                  <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-700 text-xs px-2 py-1 rounded-full font-medium">
                    <Sparkles className="w-3 h-3" />
                    人気
                  </span>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}