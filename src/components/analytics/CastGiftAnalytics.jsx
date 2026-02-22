import React, { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Gift, TrendingUp, Users, Award, Heart, Calendar, Crown } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export default function CastGiftAnalytics({ castId }) {
  const { data: gifts, isLoading } = useQuery({
    queryKey: ['castGifts', castId],
    queryFn: () => base44.entities.Gift.filter({ cast_id: castId }),
  });

  const { data: giftTypes } = useQuery({
    queryKey: ['giftTypes'],
    queryFn: () => base44.entities.GiftType.list(),
  });

  const analytics = useMemo(() => {
    if (!gifts || !giftTypes) return null;

    const totalPoints = gifts.reduce((sum, g) => sum + (g.points || 0), 0);
    const totalGifts = gifts.length;
    const uniqueSupporters = new Set(gifts.map(g => g.from_email)).size;

    // Most popular gift types received
    const giftTypeCounts = {};
    gifts.forEach(g => {
      giftTypeCounts[g.gift_type] = (giftTypeCounts[g.gift_type] || 0) + 1;
    });

    const popularGifts = Object.entries(giftTypeCounts)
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

    // Top supporters
    const supporterCounts = {};
    gifts.forEach(g => {
      if (!supporterCounts[g.from_email]) {
        supporterCounts[g.from_email] = { count: 0, points: 0 };
      }
      supporterCounts[g.from_email].count += 1;
      supporterCounts[g.from_email].points += g.points || 0;
    });

    const topSupporters = Object.entries(supporterCounts)
      .map(([email, data]) => ({
        email: email.split('@')[0] + '***', // Anonymize
        ...data,
      }))
      .sort((a, b) => b.points - a.points)
      .slice(0, 10);

    // Monthly trends (last 6 months)
    const monthlyData = {};
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      monthlyData[key] = { points: 0, count: 0, supporters: new Set() };
    }

    gifts.forEach(g => {
      const date = new Date(g.created_date);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      if (monthlyData[key]) {
        monthlyData[key].points += g.points || 0;
        monthlyData[key].count += 1;
        monthlyData[key].supporters.add(g.from_email);
      }
    });

    const monthlyTrend = Object.entries(monthlyData).map(([month, data]) => ({
      month,
      points: data.points,
      count: data.count,
      supporters: data.supporters.size,
    }));

    // Recent gifts
    const recentGifts = [...gifts]
      .sort((a, b) => new Date(b.created_date) - new Date(a.created_date))
      .slice(0, 10)
      .map(g => {
        const giftInfo = giftTypes.find(gt => gt.gift_id === g.gift_type);
        return {
          ...g,
          from_email: g.from_email.split('@')[0] + '***',
          giftName: giftInfo?.name || g.gift_type,
          giftIcon: giftInfo?.icon || '🎁',
        };
      });

    // Engagement rate (gifts with messages)
    const giftsWithMessages = gifts.filter(g => g.message && g.message.trim().length > 0).length;
    const engagementRate = totalGifts > 0 ? Math.round((giftsWithMessages / totalGifts) * 100) : 0;

    // Average gift value
    const avgGiftValue = totalGifts > 0 ? Math.round(totalPoints / totalGifts) : 0;

    return {
      totalPoints,
      totalGifts,
      uniqueSupporters,
      popularGifts,
      topSupporters,
      monthlyTrend,
      recentGifts,
      engagementRate,
      avgGiftValue,
    };
  }, [gifts, giftTypes]);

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
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="p-6 bg-gradient-to-br from-pink-50 to-white border-pink-200">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-full bg-pink-100">
                <Gift className="w-6 h-6 text-pink-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">受け取ったギフト</p>
                <p className="text-3xl font-bold text-gray-800">{analytics.totalGifts}</p>
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="p-6 bg-gradient-to-br from-purple-50 to-white border-purple-200">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-full bg-purple-100">
                <Heart className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">総ポイント</p>
                <p className="text-3xl font-bold text-gray-800">{analytics.totalPoints.toLocaleString()}</p>
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="p-6 bg-gradient-to-br from-blue-50 to-white border-blue-200">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-full bg-blue-100">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">応援してくれた人</p>
                <p className="text-3xl font-bold text-gray-800">{analytics.uniqueSupporters}</p>
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="p-6 bg-gradient-to-br from-amber-50 to-white border-amber-200">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-full bg-amber-100">
                <TrendingUp className="w-6 h-6 text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">平均ギフト価値</p>
                <p className="text-3xl font-bold text-gray-800">{analytics.avgGiftValue}</p>
              </div>
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Engagement Stats */}
      <div className="grid md:grid-cols-2 gap-4">
        <Card className="p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">メッセージ付きギフト率</h3>
          <div className="relative pt-1">
            <div className="flex mb-2 items-center justify-between">
              <div>
                <span className="text-4xl font-bold text-pink-600">{analytics.engagementRate}%</span>
              </div>
              <div className="text-right">
                <span className="text-sm text-gray-600">高いほど良好な関係性</span>
              </div>
            </div>
            <div className="overflow-hidden h-3 text-xs flex rounded-full bg-pink-100">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${analytics.engagementRate}%` }}
                transition={{ duration: 1, delay: 0.3 }}
                className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-gradient-to-r from-pink-400 to-pink-500"
              />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">今月の応援状況</h3>
          <div className="space-y-2">
            {analytics.monthlyTrend.slice(-1).map(month => (
              <div key={month.month}>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-gray-600">{month.month}</span>
                  <span className="font-bold text-purple-600">{month.points.toLocaleString()} pt</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="bg-blue-50 rounded p-2">
                    <p className="text-gray-600">ギフト数</p>
                    <p className="font-bold text-blue-600">{month.count}個</p>
                  </div>
                  <div className="bg-green-50 rounded p-2">
                    <p className="text-gray-600">応援者</p>
                    <p className="font-bold text-green-600">{month.supporters}人</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Popular Gifts */}
      <Card className="p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
          <Award className="w-5 h-5 text-pink-500" />
          人気のギフト
        </h3>
        <div className="space-y-3">
          {analytics.popularGifts.map((gift, idx) => (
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
                  <p className="text-sm text-gray-600">{gift.count}回もらいました</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold text-pink-600">{gift.totalPoints.toLocaleString()} pt</p>
              </div>
            </motion.div>
          ))}
        </div>
      </Card>

      {/* Top Supporters */}
      <Card className="p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
          <Crown className="w-5 h-5 text-amber-500" />
          トップサポーター
        </h3>
        <div className="space-y-2">
          {analytics.topSupporters.map((supporter, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="flex items-center justify-between p-3 rounded-xl bg-gradient-to-r from-amber-50 to-white border border-amber-100"
            >
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                  idx === 0 ? 'bg-yellow-400 text-yellow-900' :
                  idx === 1 ? 'bg-gray-300 text-gray-700' :
                  idx === 2 ? 'bg-amber-600 text-white' :
                  'bg-gray-100 text-gray-600'
                }`}>
                  {idx + 1}
                </div>
                <div>
                  <p className="font-medium text-gray-800">{supporter.email}</p>
                  <p className="text-xs text-gray-600">{supporter.count}回の応援</p>
                </div>
              </div>
              <p className="font-bold text-amber-600">{supporter.points.toLocaleString()} pt</p>
            </motion.div>
          ))}
        </div>
      </Card>

      {/* Monthly Trend Chart */}
      <Card className="p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-blue-500" />
          月別トレンド
        </h3>
        <div className="space-y-3">
          {analytics.monthlyTrend.map((month) => {
            const maxPoints = Math.max(...analytics.monthlyTrend.map(m => m.points));
            const percentage = maxPoints > 0 ? (month.points / maxPoints) * 100 : 0;
            
            return (
              <div key={month.month} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="font-medium text-gray-700">{month.month}</span>
                  <div className="flex gap-4 text-gray-600">
                    <span>{month.count}個</span>
                    <span>{month.supporters}人</span>
                    <span className="font-semibold">{month.points.toLocaleString()} pt</span>
                  </div>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                    className="h-full bg-gradient-to-r from-purple-400 to-pink-500 rounded-full"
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