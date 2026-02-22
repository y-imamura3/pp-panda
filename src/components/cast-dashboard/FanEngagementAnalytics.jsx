import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { TrendingUp, Heart, Gift, Eye, Users, Calendar, MessageCircle } from 'lucide-react';
import { Card } from '@/components/ui/card';

export default function FanEngagementAnalytics({ castId }) {
  // Fetch various engagement metrics
  const { data: gifts = [] } = useQuery({
    queryKey: ['castGifts', castId],
    queryFn: () => base44.entities.Gift.filter({ cast_id: castId }),
  });

  const { data: favorites = [] } = useQuery({
    queryKey: ['castFavorites', castId],
    queryFn: () => base44.entities.Favorite.filter({ cast_id: castId }),
  });

  const { data: bookings = [] } = useQuery({
    queryKey: ['castBookings', castId],
    queryFn: () => base44.entities.Booking.filter({ cast_id: castId }),
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ['castReviews', castId],
    queryFn: () => base44.entities.Review.filter({ cast_id: castId }),
  });

  const { data: diaries = [] } = useQuery({
    queryKey: ['castDiaries', castId],
    queryFn: () => base44.entities.Diary.filter({ cast_id: castId }),
  });

  // Calculate metrics
  const metrics = React.useMemo(() => {
    // Total gifts and points
    const totalGiftPoints = gifts.reduce((sum, g) => sum + (g.points || 0), 0);
    const uniqueGiftSenders = new Set(gifts.map(g => g.from_email)).size;

    // Recent engagement (last 7 days)
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const recentGifts = gifts.filter(g => new Date(g.created_date) >= weekAgo);
    const recentBookings = bookings.filter(b => new Date(b.created_date) >= weekAgo);

    // Diary engagement
    const totalLikes = diaries.reduce((sum, d) => sum + (d.likes_count || 0), 0);

    // Average rating
    const avgRating = reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0;

    return {
      totalGiftPoints,
      uniqueGiftSenders,
      totalFavorites: favorites.length,
      totalBookings: bookings.length,
      recentGifts: recentGifts.length,
      recentBookings: recentBookings.length,
      totalReviews: reviews.length,
      avgRating: avgRating.toFixed(1),
      totalDiaries: diaries.length,
      totalLikes,
    };
  }, [gifts, favorites, bookings, reviews, diaries]);

  const statCards = [
    { 
      label: '推し登録', 
      value: metrics.totalFavorites, 
      icon: Heart, 
      color: 'from-pink-500 to-rose-500',
      trend: '+12%',
    },
    { 
      label: '応援ポイント', 
      value: `${metrics.totalGiftPoints.toLocaleString()}pt`, 
      icon: Gift, 
      color: 'from-purple-500 to-indigo-500',
      trend: `${metrics.recentGifts}件 (今週)`,
    },
    { 
      label: '応援者', 
      value: metrics.uniqueGiftSenders, 
      icon: Users, 
      color: 'from-amber-500 to-orange-500',
      trend: 'ユニーク',
    },
    { 
      label: '予約数', 
      value: metrics.totalBookings, 
      icon: Calendar, 
      color: 'from-blue-500 to-cyan-500',
      trend: `${metrics.recentBookings}件 (今週)`,
    },
    { 
      label: '平均評価', 
      value: metrics.avgRating, 
      icon: Eye, 
      color: 'from-green-500 to-emerald-500',
      trend: `${metrics.totalReviews}件`,
    },
    { 
      label: '日記いいね', 
      value: metrics.totalLikes, 
      icon: MessageCircle, 
      color: 'from-indigo-500 to-purple-500',
      trend: `${metrics.totalDiaries}投稿`,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 mb-4">
        <TrendingUp className="w-6 h-6 text-purple-600" />
        <h2 className="text-2xl font-bold text-gray-800">ファンエンゲージメント</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="p-6 hover:shadow-lg transition-all">
              <div className="flex items-start justify-between mb-4">
                <div className={`p-3 rounded-xl bg-gradient-to-br ${stat.color} text-white`}>
                  <stat.icon className="w-6 h-6" />
                </div>
                {stat.trend && (
                  <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                    {stat.trend}
                  </span>
                )}
              </div>
              <p className="text-sm text-gray-600 mb-1">{stat.label}</p>
              <p className="text-3xl font-bold text-gray-800">{stat.value}</p>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Top Supporters Section */}
      <Card className="p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
          <Users className="w-5 h-5 text-purple-600" />
          トップサポーター（今月）
        </h3>
        <div className="space-y-3">
          {gifts.length === 0 ? (
            <p className="text-gray-500 text-center py-4">まだ応援がありません</p>
          ) : (
            (() => {
              const grouped = gifts.reduce((acc, g) => {
                if (!acc[g.from_email]) acc[g.from_email] = 0;
                acc[g.from_email] += g.points;
                return acc;
              }, {});
              return Object.entries(grouped)
                .sort(([, a], [, b]) => b - a)
                .slice(0, 5)
                .map(([email, points], idx) => (
                  <div key={email} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-gray-400">#{idx + 1}</span>
                      <span className="text-gray-700">{email.substring(0, 3)}***</span>
                    </div>
                    <span className="font-bold text-purple-600">{points.toLocaleString()}pt</span>
                  </div>
                ));
            })()
          )}
        </div>
      </Card>
    </div>
  );
}