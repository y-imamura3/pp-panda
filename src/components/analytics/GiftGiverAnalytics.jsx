import React, { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Gift, TrendingUp, Heart, Calendar, Sparkles, Award } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export default function GiftGiverAnalytics({ userEmail }) {
  const { data: gifts, isLoading } = useQuery({
    queryKey: ['userGifts', userEmail],
    queryFn: () => base44.entities.Gift.filter({ from_email: userEmail }),
  });

  const { data: casts } = useQuery({
    queryKey: ['casts'],
    queryFn: () => base44.entities.Cast.list(),
  });

  const { data: giftTypes } = useQuery({
    queryKey: ['giftTypes'],
    queryFn: () => base44.entities.GiftType.list(),
  });

  const analytics = useMemo(() => {
    if (!gifts || !casts || !giftTypes) return null;

    const totalPoints = gifts.reduce((sum, g) => sum + (g.points || 0), 0);
    const totalGifts = gifts.length;

    // Most frequent gift types
    const giftTypeCounts = {};
    gifts.forEach(g => {
      giftTypeCounts[g.gift_type] = (giftTypeCounts[g.gift_type] || 0) + 1;
    });

    const topGiftTypes = Object.entries(giftTypeCounts)
      .map(([type, count]) => {
        const giftInfo = giftTypes.find(gt => gt.gift_id === type);
        return {
          type,
          count,
          name: giftInfo?.name || type,
          icon: giftInfo?.icon || '🎁',
          totalPoints: gifts.filter(g => g.gift_type === type).reduce((sum, g) => sum + g.points, 0),
        };
      })
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    // Most supported casts
    const castCounts = {};
    gifts.forEach(g => {
      castCounts[g.cast_id] = (castCounts[g.cast_id] || 0) + 1;
    });

    const topCasts = Object.entries(castCounts)
      .map(([castId, count]) => {
        const cast = casts.find(c => c.id === castId);
        return {
          castId,
          count,
          name: cast?.name || '不明',
          totalPoints: gifts.filter(g => g.cast_id === castId).reduce((sum, g) => sum + g.points, 0),
        };
      })
      .sort((a, b) => b.totalPoints - a.totalPoints)
      .slice(0, 5);

    // Monthly trends (last 6 months)
    const monthlyData = {};
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      monthlyData[key] = { points: 0, count: 0 };
    }

    gifts.forEach(g => {
      const date = new Date(g.created_date);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      if (monthlyData[key]) {
        monthlyData[key].points += g.points || 0;
        monthlyData[key].count += 1;
      }
    });

    const monthlyTrend = Object.entries(monthlyData).map(([month, data]) => ({
      month,
      ...data,
    }));

    // Recent activity (last 10 gifts)
    const recentGifts = [...gifts]
      .sort((a, b) => new Date(b.created_date) - new Date(a.created_date))
      .slice(0, 10)
      .map(g => {
        const cast = casts.find(c => c.id === g.cast_id);
        const giftInfo = giftTypes.find(gt => gt.gift_id === g.gift_type);
        return {
          ...g,
          castName: cast?.name || '不明',
          giftName: giftInfo?.name || g.gift_type,
          giftIcon: giftInfo?.icon || '🎁',
        };
      });

    return {
      totalPoints,
      totalGifts,
      topGiftTypes,
      topCasts,
      monthlyTrend,
      recentGifts,
    };
  }, [gifts, casts, giftTypes]);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!analytics) return null;

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid md:grid-cols-3 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="p-6 bg-gradient-to-br from-pink-50 to-white border-pink-200">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-3 rounded-full bg-pink-100">
                <Gift className="w-6 h-6 text-pink-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">贈ったギフト</p>
                <p className="text-3xl font-bold text-gray-800">{analytics.totalGifts}</p>
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="p-6 bg-gradient-to-br from-purple-50 to-white border-purple-200">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-3 rounded-full bg-purple-100">
                <Sparkles className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">使ったPP</p>
                <p className="text-3xl font-bold text-gray-800">{analytics.totalPoints.toLocaleString()}</p>
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="p-6 bg-gradient-to-br from-amber-50 to-white border-amber-200">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-3 rounded-full bg-amber-100">
                <Heart className="w-6 h-6 text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">応援中のパンダ</p>
                <p className="text-3xl font-bold text-gray-800">{analytics.topCasts.length}</p>
              </div>
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Top Gift Types */}
      <Card className="p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-pink-500" />
          よく贈るギフト
        </h3>
        <div className="space-y-3">
          {analytics.topGiftTypes.map((gift, idx) => (
            <motion.div
              key={gift.type}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-pink-50 to-white border border-pink-100"
            >
              <div className="flex items-center gap-3">
                <span className="text-3xl">{gift.icon}</span>
                <div>
                  <p className="font-semibold text-gray-800">{gift.name}</p>
                  <p className="text-sm text-gray-600">{gift.count}回贈りました</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold text-pink-600">{gift.totalPoints.toLocaleString()} PP</p>
              </div>
            </motion.div>
          ))}
        </div>
      </Card>

      {/* Top Supported Casts */}
      <Card className="p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
          <Award className="w-5 h-5 text-purple-500" />
          応援ランキング
        </h3>
        <div className="space-y-3">
          {analytics.topCasts.map((cast, idx) => (
            <motion.div
              key={cast.castId}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-purple-50 to-white border border-purple-100"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-200 to-purple-200 flex items-center justify-center font-bold text-gray-700">
                  {idx + 1}
                </div>
                <div>
                  <p className="font-semibold text-gray-800">{cast.name}</p>
                  <p className="text-sm text-gray-600">{cast.count}回の応援</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold text-purple-600">{cast.totalPoints.toLocaleString()} PP</p>
              </div>
            </motion.div>
          ))}
        </div>
      </Card>

      {/* Monthly Trend */}
      <Card className="p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-blue-500" />
          月別の応援活動
        </h3>
        <div className="space-y-2">
          {analytics.monthlyTrend.map((month) => {
            const maxPoints = Math.max(...analytics.monthlyTrend.map(m => m.points));
            const percentage = maxPoints > 0 ? (month.points / maxPoints) * 100 : 0;
            
            return (
              <div key={month.month} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="font-medium text-gray-700">{month.month}</span>
                  <span className="text-gray-600">{month.count}回 • {month.points.toLocaleString()} PP</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                    className="h-full bg-gradient-to-r from-pink-400 to-purple-500 rounded-full"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}