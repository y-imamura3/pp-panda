import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { X, Calendar, Clock, User, DollarSign, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function BookingDetailModal({ booking, onClose }) {
  const { data: casts = [] } = useQuery({
    queryKey: ['casts'],
    queryFn: () => base44.entities.Cast.list(),
  });

  const { data: plans = [] } = useQuery({
    queryKey: ['price-plans'],
    queryFn: () => base44.entities.PricePlan.list(),
  });

  const cast = casts.find(c => c.id === booking.cast_id);
  const plan = plans.find(p => p.id === booking.plan_id);

  // 延長時間を計算
  const { data: feeSettings = [] } = useQuery({
    queryKey: ['fee-settings'],
    queryFn: () => base44.entities.FeeSettings.filter({ is_active: true }),
  });

  const extensionMinutes = React.useMemo(() => {
    if (!booking.extension_fee || booking.extension_fee === 0) return 0;
    const extensionFee = feeSettings.find(
      f => f.fee_type === 'extension' && f.amount === booking.extension_fee
    );
    if (extensionFee?.unit) {
      const match = extensionFee.unit.match(/(\d+)分/);
      if (match) return parseInt(match[1]);
    }
    return 0;
  }, [booking.extension_fee, feeSettings]);

  // 予約終了時間を計算
  const endTime = React.useMemo(() => {
    if (!booking.booking_time || !plan?.duration) return null;
    const [hours, minutes] = booking.booking_time.split(':').map(Number);
    const totalMinutes = hours * 60 + minutes + (plan.duration || 0) + extensionMinutes;
    const endHours = Math.floor(totalMinutes / 60) % 24;
    const endMinutes = totalMinutes % 60;
    return `${String(endHours).padStart(2, '0')}:${String(endMinutes).padStart(2, '0')}`;
  }, [booking.booking_time, plan, extensionMinutes]);

  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-700',
    confirmed: 'bg-blue-100 text-blue-700',
    completed: 'bg-green-100 text-green-700',
    cancelled: 'bg-red-100 text-red-700',
  };

  const statusLabels = {
    pending: '待機中',
    confirmed: '確認済み',
    completed: '完了',
    cancelled: 'キャンセル',
  };

  return (
    <motion.div
      className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      onClick={onClose}
    >
      <motion.div
        className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        initial={{ scale: 0.9 }}
        animate={{ scale: 1 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-6 py-4 flex items-center justify-between sticky top-0 z-10">
          <h2 className="text-white font-bold text-lg">予約詳細</h2>
          <button
            onClick={onClose}
            className="text-white hover:text-blue-100 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Status */}
          <div className="flex items-center justify-between">
            <span className={`px-4 py-2 rounded-full text-sm font-medium ${statusColors[booking.status]}`}>
              {statusLabels[booking.status]}
            </span>
            <span className="text-2xl font-bold text-gray-900">
              ¥{booking.total_price.toLocaleString()}
            </span>
          </div>

          {/* Customer Info */}
          <div className="bg-gradient-to-br from-gray-50 to-blue-50 rounded-lg p-4 border border-gray-200">
            <div className="flex items-center gap-2 mb-3">
              <User className="w-5 h-5 text-blue-600" />
              <h3 className="font-bold text-gray-900">顧客情報</h3>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">お名前:</span>
                <span className="font-medium text-gray-900">{booking.customer_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">電話番号:</span>
                <span className="font-medium text-gray-900">{booking.customer_phone}</span>
              </div>
              {booking.customer_email && (
                <div className="flex justify-between">
                  <span className="text-gray-600">メール:</span>
                  <span className="font-medium text-gray-900">{booking.customer_email}</span>
                </div>
              )}
            </div>
          </div>

          {/* Booking Info */}
          <div className="bg-gradient-to-br from-gray-50 to-purple-50 rounded-lg p-4 border border-gray-200">
            <div className="flex items-center gap-2 mb-3">
              <Calendar className="w-5 h-5 text-purple-600" />
              <h3 className="font-bold text-gray-900">予約情報</h3>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">キャスト:</span>
                <span className="font-medium text-gray-900">{cast?.name || '不明'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">プラン:</span>
                <span className="font-medium text-gray-900">{plan?.plan_name || '不明'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">予約日:</span>
                <span className="font-medium text-gray-900">{booking.booking_date}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">時間:</span>
                <span className="font-medium text-gray-900">
                  {booking.booking_time}{endTime && ` 〜 ${endTime}`}
                </span>
              </div>
              {extensionMinutes > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-600">コース時間:</span>
                  <span className="font-medium text-gray-900">
                    {plan?.duration || 0}分 + 延長{extensionMinutes}分
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Price Breakdown */}
          <div className="bg-gradient-to-br from-gray-50 to-green-50 rounded-lg p-4 border border-gray-200">
            <div className="flex items-center gap-2 mb-3">
              <DollarSign className="w-5 h-5 text-green-600" />
              <h3 className="font-bold text-gray-900">料金内訳</h3>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">プラン料金:</span>
                <span className="font-medium text-gray-900">¥{(plan?.price || 0).toLocaleString()}</span>
              </div>
              {booking.nomination_fee > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-600">指名料:</span>
                  <span className="font-medium text-gray-900">¥{booking.nomination_fee.toLocaleString()}</span>
                </div>
              )}
              {booking.extension_fee > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-600">延長料金:</span>
                  <span className="font-medium text-gray-900">¥{booking.extension_fee.toLocaleString()}</span>
                </div>
              )}
              {booking.transportation_fee > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-600">交通費:</span>
                  <span className="font-medium text-gray-900">¥{booking.transportation_fee.toLocaleString()}</span>
                </div>
              )}
              {booking.discount_amount > 0 && (
                <div className="flex justify-between text-red-600">
                  <span>割引:</span>
                  <span className="font-medium">-¥{booking.discount_amount.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t border-gray-300">
                <span className="font-bold text-gray-900">合計:</span>
                <span className="font-bold text-green-600 text-lg">¥{booking.total_price.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Cancel Reason */}
          {booking.status === 'cancelled' && booking.cancellation_reason && (
            <div className="bg-red-50 rounded-lg p-4 border border-red-200">
              <div className="flex items-center gap-2 mb-2">
                <AlertCircle className="w-5 h-5 text-red-600" />
                <h3 className="font-bold text-red-900">キャンセル理由</h3>
              </div>
              <p className="text-sm text-red-800">{booking.cancellation_reason}</p>
            </div>
          )}

          {/* Customer Message */}
          {booking.customer_message && (
            <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
              <h3 className="font-bold text-gray-900 mb-2">お客様からのメッセージ</h3>
              <p className="text-sm text-gray-700 whitespace-pre-wrap">{booking.customer_message}</p>
            </div>
          )}

          {/* Notes */}
          {booking.notes && (
            <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
              <h3 className="font-bold text-yellow-900 mb-2">管理メモ</h3>
              <p className="text-sm text-yellow-800 whitespace-pre-wrap">{booking.notes}</p>
            </div>
          )}

          {/* Close Button */}
          <div className="pt-4 border-t">
            <Button
              onClick={onClose}
              className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700"
            >
              閉じる
            </Button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}