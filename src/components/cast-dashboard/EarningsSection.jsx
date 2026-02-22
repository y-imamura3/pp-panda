import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card } from '@/components/ui/card';
import { DollarSign, TrendingUp, Calendar } from 'lucide-react';
import { format } from 'date-fns';
import { ja } from 'date-fns/locale';

export default function EarningsSection({ castId }) {
  const { data: bookings = [], isLoading } = useQuery({
    queryKey: ['castEarnings', castId],
    queryFn: async () => {
      const allBookings = await base44.entities.Booking.list();
      return allBookings.filter(b => b.cast_id === castId && b.status === 'completed');
    },
  });

  const { data: plans = [] } = useQuery({
    queryKey: ['price-plans'],
    queryFn: () => base44.entities.PricePlan.list(),
  });

  const { data: options = [] } = useQuery({
    queryKey: ['booking-options'],
    queryFn: () => base44.entities.BookingOption.list(),
  });

  const { data: fees = [] } = useQuery({
    queryKey: ['fee-settings'],
    queryFn: () => base44.entities.FeeSettings.list(),
  });

  const calculateCastEarnings = (booking) => {
    const plan = plans.find(p => p.id === booking.plan_id);
    let castShare = plan?.cast_share || 0;
    
    // 指名料・延長料金・交通費はキャスト売上として加算
    castShare += booking.nomination_fee || 0;
    castShare += booking.extension_fee || 0;
    castShare += booking.transportation_fee || 0;
    
    return castShare;
  };

  const earnings = useMemo(() => {
    const thisMonth = new Date();
    const lastMonth = new Date();
    lastMonth.setMonth(lastMonth.getMonth() - 1);

    const thisMonthStart = new Date(thisMonth.getFullYear(), thisMonth.getMonth(), 1);
    const lastMonthStart = new Date(lastMonth.getFullYear(), lastMonth.getMonth(), 1);
    const lastMonthEnd = new Date(thisMonth.getFullYear(), thisMonth.getMonth(), 0);

    const thisMonthBookings = bookings.filter(b => {
      const date = new Date(b.created_date);
      return date >= thisMonthStart;
    });

    const lastMonthBookings = bookings.filter(b => {
      const date = new Date(b.created_date);
      return date >= lastMonthStart && date <= lastMonthEnd;
    });

    const total = bookings.reduce((sum, b) => sum + calculateCastEarnings(b), 0);
    const thisMonthTotal = thisMonthBookings.reduce((sum, b) => sum + calculateCastEarnings(b), 0);
    const lastMonthTotal = lastMonthBookings.reduce((sum, b) => sum + calculateCastEarnings(b), 0);

    return {
      total,
      thisMonth: thisMonthTotal,
      lastMonth: lastMonthTotal,
      thisMonthCount: thisMonthBookings.length,
      lastMonthCount: lastMonthBookings.length,
    };
  }, [bookings, plans]);

  if (isLoading) {
    return <div className="text-center py-8 text-gray-600">読み込み中...</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <div>
        <h1 className="text-3xl font-bold text-gray-800 mb-2">売上管理</h1>
        <p className="text-gray-600">完了した予約の売上を確認できます</p>
      </div>

      {/* Stats Cards */}
      <div className="grid md:grid-cols-3 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="p-6 bg-gradient-to-br from-pink-400 to-pink-500 border-0 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-pink-100 text-sm mb-1">累計売上</p>
                <p className="text-3xl font-bold">¥{earnings.total.toLocaleString()}</p>
              </div>
              <DollarSign className="w-12 h-12 opacity-20" />
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="p-6 bg-gradient-to-br from-green-400 to-green-500 border-0 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm mb-1">今月の売上</p>
                <p className="text-3xl font-bold">¥{earnings.thisMonth.toLocaleString()}</p>
                <p className="text-xs text-green-100 mt-1">{earnings.thisMonthCount}件</p>
              </div>
              <TrendingUp className="w-12 h-12 opacity-20" />
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="p-6 bg-gradient-to-br from-blue-400 to-blue-500 border-0 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm mb-1">先月の売上</p>
                <p className="text-3xl font-bold">¥{earnings.lastMonth.toLocaleString()}</p>
                <p className="text-xs text-blue-100 mt-1">{earnings.lastMonthCount}件</p>
              </div>
              <Calendar className="w-12 h-12 opacity-20" />
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Transactions */}
      <Card className="p-8 border-pink-100">
        <h2 className="text-xl font-bold text-gray-800 mb-6">売上一覧（キャスト取り分）</h2>
        {bookings.length === 0 ? (
          <p className="text-gray-600 text-center py-8">完了した予約がありません</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-pink-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">顧客名</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">予約日時</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-700">総額</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-700">キャスト売上</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">完了日</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((booking, idx) => {
                  const castEarning = calculateCastEarnings(booking);
                  return (
                    <motion.tr
                      key={booking.id}
                      className="border-b border-gray-200 hover:bg-pink-50 transition-colors"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: idx * 0.05 }}
                    >
                      <td className="py-3 px-4 text-gray-800 font-medium">{booking.customer_name}</td>
                      <td className="py-3 px-4 text-gray-600">
                        {booking.booking_date} {booking.booking_time}
                      </td>
                      <td className="py-3 px-4 text-right text-gray-600">
                        ¥{booking.total_price?.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-pink-600">
                        ¥{castEarning.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-gray-600">
                        {format(new Date(booking.created_date), 'yyyy/M/d', { locale: ja })}
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </motion.div>
  );
}