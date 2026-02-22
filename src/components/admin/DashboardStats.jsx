import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Users, Calendar, TrendingUp, Star } from 'lucide-react';

export default function DashboardStats() {
  const { data: casts = [] } = useQuery({
    queryKey: ['admin-casts'],
    queryFn: () => base44.entities.Cast.list(),
  });

  const { data: bookings = [] } = useQuery({
    queryKey: ['admin-bookings'],
    queryFn: () => base44.entities.Booking.list(),
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ['admin-reviews'],
    queryFn: () => base44.entities.Review.list(),
  });

  const stats = [
    {
      label: 'キャスト数',
      value: casts.length,
      icon: Users,
      color: 'blue',
    },
    {
      label: '予約数',
      value: bookings.length,
      icon: Calendar,
      color: 'green',
    },
    {
      label: '売上合計',
      value: `¥${bookings.reduce((sum, b) => sum + (b.total_price || 0), 0).toLocaleString()}`,
      icon: TrendingUp,
      color: 'purple',
    },
    {
      label: '平均評価',
      value: reviews.length > 0 
        ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
        : '0.0',
      icon: Star,
      color: 'amber',
    },
  ];

  const colorClasses = {
    blue: 'bg-gradient-to-br from-blue-50 to-blue-100 text-blue-600',
    green: 'bg-gradient-to-br from-green-50 to-green-100 text-green-600',
    purple: 'bg-gradient-to-br from-purple-50 to-purple-100 text-purple-600',
    amber: 'bg-gradient-to-br from-amber-50 to-amber-100 text-amber-600',
  };

  const bookingsByStatus = {
    pending: bookings.filter(b => b.status === 'pending').length,
    confirmed: bookings.filter(b => b.status === 'confirmed').length,
    completed: bookings.filter(b => b.status === 'completed').length,
    cancelled: bookings.filter(b => b.status === 'cancelled').length,
  };

  return (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm hover:shadow-md transition-shadow"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm mb-1">{stat.label}</p>
                  <p className="text-2xl md:text-3xl font-bold text-gray-900">{stat.value}</p>
                </div>
                <div className={`${colorClasses[stat.color]} p-3 rounded-xl shadow-sm`}>
                  <Icon className="w-6 h-6" />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Booking Status Breakdown */}
      <motion.div
        className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <h2 className="text-gray-900 font-bold text-lg mb-6">予約ステータス</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-gradient-to-br from-yellow-50 to-amber-50 rounded-xl p-4 text-center border border-yellow-100">
            <p className="text-yellow-700 text-sm mb-2 font-medium">待機中</p>
            <p className="text-2xl font-bold text-yellow-600">{bookingsByStatus.pending}</p>
          </div>
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-4 text-center border border-blue-100">
            <p className="text-blue-700 text-sm mb-2 font-medium">確認済み</p>
            <p className="text-2xl font-bold text-blue-600">{bookingsByStatus.confirmed}</p>
          </div>
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 text-center border border-green-100">
            <p className="text-green-700 text-sm mb-2 font-medium">完了</p>
            <p className="text-2xl font-bold text-green-600">{bookingsByStatus.completed}</p>
          </div>
          <div className="bg-gradient-to-br from-red-50 to-rose-50 rounded-xl p-4 text-center border border-red-100">
            <p className="text-red-700 text-sm mb-2 font-medium">キャンセル</p>
            <p className="text-2xl font-bold text-red-600">{bookingsByStatus.cancelled}</p>
          </div>
        </div>
      </motion.div>

      {/* Recent Bookings */}
      <motion.div
        className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <h2 className="text-gray-900 font-bold text-lg mb-4">最新の予約</h2>
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {bookings.slice(-10).reverse().map((booking) => (
            <div key={booking.id} className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-white rounded-xl border border-gray-100 hover:shadow-sm transition-shadow">
              <div>
                <p className="text-gray-900 font-medium">{booking.customer_name}</p>
                <p className="text-gray-600 text-sm">{booking.booking_date} {booking.booking_time}</p>
              </div>
              <div className="text-right">
                <p className="text-gray-900 font-bold">¥{booking.total_price.toLocaleString()}</p>
                <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                  booking.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                  booking.status === 'confirmed' ? 'bg-blue-100 text-blue-700' :
                  booking.status === 'completed' ? 'bg-green-100 text-green-700' :
                  'bg-red-100 text-red-700'
                }`}>
                  {booking.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}