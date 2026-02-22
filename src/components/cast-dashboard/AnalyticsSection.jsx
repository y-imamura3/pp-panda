import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card } from '@/components/ui/card';
import { Star, Users, TrendingUp, Calendar, Award } from 'lucide-react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function AnalyticsSection({ castId }) {
  const { data: bookings = [], isLoading: bookingsLoading } = useQuery({
    queryKey: ['castAnalyticsBookings', castId],
    queryFn: async () => {
      const allBookings = await base44.entities.Booking.list();
      return allBookings.filter(b => b.cast_id === castId);
    },
  });

  const { data: reviews = [], isLoading: reviewsLoading } = useQuery({
    queryKey: ['castAnalyticsReviews', castId],
    queryFn: async () => {
      const allReviews = await base44.entities.Review.list();
      return allReviews.filter(r => r.cast_id === castId);
    },
  });

  const analytics = useMemo(() => {
    // Calculate stats
    const totalBookings = bookings.length;
    const completedBookings = bookings.filter(b => b.status === 'completed').length;
    const totalRevenue = bookings
      .filter(b => b.status === 'completed')
      .reduce((sum, b) => sum + (b.total_price || 0), 0);
    
    // Reviews
    const avgRating = reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + (r.rating || 0), 0) / reviews.length).toFixed(1)
      : 0;

    // Monthly data for chart
    const monthlyData = {};
    const monthlyRevenue = {};
    
    bookings.forEach(b => {
      const date = new Date(b.created_date);
      const month = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      monthlyData[month] = (monthlyData[month] || 0) + 1;
      if (b.status === 'completed') {
        monthlyRevenue[month] = (monthlyRevenue[month] || 0) + (b.total_price || 0);
      }
    });

    const chartData = Object.entries(monthlyData)
      .sort()
      .slice(-6)
      .map(([month, count]) => ({
        month: month.split('-')[1],
        bookings: count,
        revenue: monthlyRevenue[month] || 0,
      }));

    return {
      totalBookings,
      completedBookings,
      totalRevenue,
      avgRating,
      reviewCount: reviews.length,
      conversionRate: totalBookings > 0 ? ((completedBookings / totalBookings) * 100).toFixed(0) : 0,
      chartData,
    };
  }, [bookings, reviews]);

  if (bookingsLoading || reviewsLoading) {
    return <div className="text-center py-8 text-gray-600">読み込み中...</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <div>
        <h1 className="text-3xl font-bold text-gray-800 mb-2">パフォーマンス分析</h1>
        <p className="text-gray-600">あなたのキャストとしての活動データを確認できます</p>
      </div>

      {/* KPI Cards */}
      <div className="grid md:grid-cols-3 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="p-6 bg-gradient-to-br from-blue-400 to-blue-500 border-0 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm mb-1">総予約数</p>
                <p className="text-3xl font-bold">{analytics.totalBookings}</p>
                <p className="text-xs text-blue-100 mt-1">完了: {analytics.completedBookings}件</p>
              </div>
              <Calendar className="w-12 h-12 opacity-20" />
            </div>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="p-6 bg-gradient-to-br from-yellow-400 to-yellow-500 border-0 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-yellow-100 text-sm mb-1">平均評価</p>
                <div className="flex items-center gap-2">
                  <p className="text-3xl font-bold">{analytics.avgRating}</p>
                  <Star className="w-6 h-6 fill-white" />
                </div>
                <p className="text-xs text-yellow-100 mt-1">{analytics.reviewCount}件のレビュー</p>
              </div>
              <Award className="w-12 h-12 opacity-20" />
            </div>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="p-6 bg-gradient-to-br from-green-400 to-green-500 border-0 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm mb-1">完了率</p>
                <p className="text-3xl font-bold">{analytics.conversionRate}%</p>
                <p className="text-xs text-green-100 mt-1">売上: ¥{analytics.totalRevenue.toLocaleString()}</p>
              </div>
              <TrendingUp className="w-12 h-12 opacity-20" />
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Charts */}
      {analytics.chartData.length > 0 && (
        <>
          <Card className="p-8 border-pink-100">
            <h2 className="text-xl font-bold text-gray-800 mb-6">月別予約数</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={analytics.chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="bookings" fill="#ec4899" />
              </BarChart>
            </ResponsiveContainer>
          </Card>

          <Card className="p-8 border-pink-100">
            <h2 className="text-xl font-bold text-gray-800 mb-6">月別売上推移</h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={analytics.chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value) => `¥${value.toLocaleString()}`} />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="#ec4899"
                  strokeWidth={2}
                  dot={{ fill: '#ec4899', r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </>
      )}

      {/* Insights */}
      <Card className="p-6 border-blue-200 bg-blue-50">
        <h3 className="font-bold text-blue-900 mb-3">💡 インサイト</h3>
        <ul className="space-y-2 text-sm text-blue-800">
          {analytics.avgRating >= 4.5 && (
            <li>✓ 高い評価を獲得しています。この調子で頑張りましょう！</li>
          )}
          {analytics.conversionRate >= 80 && (
            <li>✓ 優れた完了率です。顧客満足度が高いことが伝わります。</li>
          )}
          {analytics.totalBookings === 0 && (
            <li>→ 最初の予約を目指して、プロフィールを充実させましょう。</li>
          )}
        </ul>
      </Card>
    </motion.div>
  );
}