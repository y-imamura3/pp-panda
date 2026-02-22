import React, { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { DollarSign, TrendingUp, Gift, Clock, MapPin } from 'lucide-react';
import { Card } from '@/components/ui/card';

const REVENUE_CONFIG = {
  shop_share_60: 5000,
  shop_share_90plus: 6000,
};

const calculateRevenue = (booking, plan) => {
  if (!booking || !plan) return { shop: 0, cast: 0, breakdown: [] };

  const basePrice = plan.price;
  const isLong = plan.duration >= 90;
  const shopShare = isLong ? REVENUE_CONFIG.shop_share_90plus : REVENUE_CONFIG.shop_share_60;
  let castShare = basePrice - shopShare;
  const breakdown = [];

  // 指名料（全額キャスト）
  if (booking.nomination_fee) {
    castShare += booking.nomination_fee;
    breakdown.push({ 
      label: '指名料', 
      amount: booking.nomination_fee, 
      cast_share: booking.nomination_fee 
    });
  }

  // 延長料金（全額キャスト）
  if (booking.extension_fee) {
    castShare += booking.extension_fee;
    breakdown.push({ 
      label: '延長料金', 
      amount: booking.extension_fee, 
      cast_share: booking.extension_fee 
    });
  }

  // 交通費（全額キャスト）
  if (booking.transportation_fee) {
    castShare += booking.transportation_fee;
    breakdown.push({ 
      label: '交通費', 
      amount: booking.transportation_fee, 
      cast_share: booking.transportation_fee 
    });
  }

  return { shop: shopShare, cast: castShare, breakdown };
};

export default function RevenueManagement({ castId }) {
  const { data: bookings = [] } = useQuery({
    queryKey: ['castBookings', castId],
    queryFn: () => base44.entities.Booking.filter({ cast_id: castId }),
    enabled: !!castId,
  });

  const { data: plans = [] } = useQuery({
    queryKey: ['pricePlans'],
    queryFn: () => base44.entities.PricePlan.list(),
  });

  const stats = useMemo(() => {
    const completedBookings = bookings.filter(b => b.status === 'completed');
    
    const revenue = completedBookings.reduce((acc, booking) => {
      const plan = plans.find(p => p.id === booking.plan_id);
      const calc = calculateRevenue(booking, plan);
      return {
        totalShop: acc.totalShop + calc.shop,
        totalCast: acc.totalCast + calc.cast,
        count: acc.count + 1,
      };
    }, { totalShop: 0, totalCast: 0, count: 0 });

    return revenue;
  }, [bookings, plans]);

  const revenueBreakdown = useMemo(() => {
    return bookings.slice(0, 10).map(booking => {
      const plan = plans.find(p => p.id === booking.plan_id);
      const calc = calculateRevenue(booking, plan);
      return {
        id: booking.id,
        date: booking.created_date,
        plan_name: plan?.plan_name || 'プラン',
        duration: plan?.duration || 0,
        base_price: plan?.price || 0,
        shop_share: calc.shop,
        cast_share: calc.cast,
        breakdown: calc.breakdown,
      };
    });
  }, [bookings, plans]);

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid md:grid-cols-3 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl p-6 border border-pink-100 shadow-lg"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="p-3 bg-gradient-to-br from-green-100 to-emerald-100 rounded-lg">
              <TrendingUp className="w-5 h-5 text-green-600" />
            </div>
            <h3 className="font-semibold text-gray-800">キャスト取り分</h3>
          </div>
          <p className="text-3xl font-bold text-green-600">¥{stats.totalCast.toLocaleString()}</p>
          <p className="text-xs text-gray-600 mt-1">{stats.count}件の予約</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl p-6 border border-pink-100 shadow-lg"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="p-3 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-lg">
              <DollarSign className="w-5 h-5 text-blue-600" />
            </div>
            <h3 className="font-semibold text-gray-800">店舗取り分</h3>
          </div>
          <p className="text-3xl font-bold text-blue-600">¥{stats.totalShop.toLocaleString()}</p>
          <p className="text-xs text-gray-600 mt-1">配分計</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl p-6 border border-pink-100 shadow-lg"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="p-3 bg-gradient-to-br from-purple-100 to-pink-100 rounded-lg">
              <DollarSign className="w-5 h-5 text-purple-600" />
            </div>
            <h3 className="font-semibold text-gray-800">合計売上</h3>
          </div>
          <p className="text-3xl font-bold text-purple-600">¥{(stats.totalShop + stats.totalCast).toLocaleString()}</p>
          <p className="text-xs text-gray-600 mt-1">全額</p>
        </motion.div>
      </div>

      {/* Revenue Distribution Rules */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl p-6 md:p-8 border border-amber-200"
      >
        <h2 className="text-xl font-bold text-gray-900 mb-6">売上配分ルール</h2>
        
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {/* Base Revenue Share */}
          <div className="space-y-4">
            <h3 className="font-semibold text-gray-800 flex items-center gap-2">
              <Clock className="w-5 h-5 text-orange-600" />
              コース料金の配分
            </h3>
            <div className="bg-white rounded-lg p-4 border border-amber-100">
              <div className="flex justify-between mb-2">
                <span className="text-gray-700">60分コース</span>
                <span className="font-bold text-gray-900">店 ¥5,000 / キャスト 残り</span>
              </div>
              <p className="text-xs text-gray-500">例: 16,000円 → 店¥5,000 / キャスト¥11,000</p>
            </div>
            <div className="bg-white rounded-lg p-4 border border-amber-100">
              <div className="flex justify-between mb-2">
                <span className="text-gray-700">90分以上</span>
                <span className="font-bold text-gray-900">店 ¥6,000 / キャスト 残り</span>
              </div>
              <p className="text-xs text-gray-500">例: 22,000円 → 店¥6,000 / キャスト¥16,000</p>
            </div>
          </div>

          {/* 100% Cast Share */}
          <div className="space-y-4">
            <h3 className="font-semibold text-gray-800 flex items-center gap-2">
              <Gift className="w-5 h-5 text-pink-600" />
              全額キャストバック
            </h3>
            <div className="space-y-3">
              <div className="bg-white rounded-lg p-4 border border-amber-100">
                <p className="text-sm font-semibold text-gray-900 mb-1">📌 指名料</p>
                <p className="text-xs text-gray-600">写真指名(¥1,000) / 本指名(¥2,000) → 100%キャスト</p>
              </div>
              <div className="bg-white rounded-lg p-4 border border-amber-100">
                <p className="text-sm font-semibold text-gray-900 mb-1">⏱️ 延長料金</p>
                <p className="text-xs text-gray-600">30分(¥7,000) / 60分(¥14,000) → 100%キャスト</p>
              </div>
              <div className="bg-white rounded-lg p-4 border border-amber-100">
                <p className="text-sm font-semibold text-gray-900 mb-1">🚗 交通費</p>
                <p className="text-xs text-gray-600">A(¥0) / B(¥1,000) / C(¥2,000) / D(¥3,000) → 100%キャスト</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-4 border border-amber-100">
          <p className="text-center font-semibold text-green-600">
            指名料・延長・交通費は全部あなたのもの 💚<br />
            <span className="text-xs text-gray-600 font-normal">がんばった分が、そのまま自分の収入になります。</span>
          </p>
        </div>
      </motion.div>

      {/* Recent Bookings */}
      {revenueBreakdown.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl p-6 md:p-8 border border-pink-100 shadow-lg"
        >
          <h2 className="text-xl font-bold text-gray-900 mb-6">最近の予約と配分</h2>
          
          <div className="space-y-4">
            {revenueBreakdown.map((booking, idx) => (
              <motion.div
                key={booking.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="bg-gradient-to-r from-gray-50 to-white rounded-lg p-4 border border-gray-100"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">{booking.plan_name}</p>
                    <p className="text-xs text-gray-600 mt-1">
                      {new Date(booking.date).toLocaleDateString('ja-JP')} / {booking.duration}分
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-bold text-green-600">キャスト: ¥{booking.cast_share.toLocaleString()}</p>
                    <p className="text-xs text-gray-600">店: ¥{booking.shop_share.toLocaleString()}</p>
                  </div>
                </div>

                <div className="bg-white rounded-lg p-3 text-xs space-y-1">
                  <div className="flex justify-between text-gray-700">
                    <span>コース料金</span>
                    <span>¥{booking.base_price.toLocaleString()}</span>
                  </div>
                  {booking.breakdown.map((item, i) => (
                    <div key={i} className="flex justify-between text-green-600 font-semibold">
                      <span>  + {item.label}</span>
                      <span>¥{item.amount.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}