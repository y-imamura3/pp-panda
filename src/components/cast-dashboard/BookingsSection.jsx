import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar, Clock, User, MessageSquare, Check, XCircle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { ja } from 'date-fns/locale';

export default function BookingsSection({ castId }) {
  const [statusFilter, setStatusFilter] = useState('all');
  const queryClient = useQueryClient();

  const { data: bookings = [], isLoading } = useQuery({
    queryKey: ['castBookings', castId],
    queryFn: async () => {
      const allBookings = await base44.entities.Booking.list();
      return allBookings.filter(b => b.cast_id === castId).sort((a, b) =>
        new Date(b.booking_date) - new Date(a.booking_date)
      );
    },
  });

  const { data: plans = [] } = useQuery({
    queryKey: ['plans'],
    queryFn: () => base44.entities.PricePlan.list(),
  });

  const updateBookingMutation = useMutation({
    mutationFn: ({ bookingId, data }) => base44.entities.Booking.update(bookingId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['castBookings'] });
      toast.success('予約を更新しました');
    },
  });

  const filteredBookings = useMemo(() => {
    if (statusFilter === 'all') return bookings;
    return bookings.filter(b => b.status === statusFilter);
  }, [bookings, statusFilter]);

  const stats = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return {
      upcoming: bookings.filter(b => new Date(b.booking_date) >= today && b.status !== 'cancelled').length,
      completed: bookings.filter(b => b.status === 'completed').length,
      pending: bookings.filter(b => b.status === 'pending').length,
      total: bookings.length,
    };
  }, [bookings]);

  if (isLoading) {
    return <div className="text-center py-8 text-gray-600">読み込み中...</div>;
  }

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      confirmed: 'bg-green-100 text-green-800 border-green-200',
      completed: 'bg-blue-100 text-blue-800 border-blue-200',
      cancelled: 'bg-red-100 text-red-800 border-red-200',
    };
    return colors[status] || colors.pending;
  };

  const getStatusLabel = (status) => {
    const labels = { pending: '待機中', confirmed: '確定', completed: '完了', cancelled: 'キャンセル' };
    return labels[status] || status;
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">予約管理</h1>
          <p className="text-gray-600">顧客からの予約リクエストをここで管理できます</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-500">今月の予約</p>
          <p className="text-3xl font-bold text-pink-600">{stats.total}</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid md:grid-cols-4 gap-4">
        {[
          { label: '総予約数', value: stats.total, color: 'from-blue-400 to-blue-500' },
          { label: '待機中', value: stats.pending, color: 'from-yellow-400 to-yellow-500' },
          { label: '予定あり', value: stats.upcoming, color: 'from-green-400 to-green-500' },
          { label: '完了', value: stats.completed, color: 'from-purple-400 to-purple-500' },
        ].map((stat) => (
          <Card key={stat.label} className={`p-6 border-0 bg-gradient-to-br ${stat.color} text-white`}>
            <p className="text-sm opacity-90 mb-1">{stat.label}</p>
            <p className="text-3xl font-bold">{stat.value}</p>
          </Card>
        ))}
      </div>

      {/* Filter */}
      <div className="flex gap-2">
        {['all', 'pending', 'confirmed', 'completed'].map((status) => (
          <button
            key={status}
            onClick={() => setStatusFilter(status)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              statusFilter === status
                ? 'bg-gradient-to-r from-pink-400 to-pink-500 text-white'
                : 'bg-white text-gray-700 border border-gray-200 hover:border-pink-300'
            }`}
          >
            {status === 'all' ? 'すべて' : getStatusLabel(status)}
          </button>
        ))}
      </div>

      {/* Bookings List */}
      <div className="space-y-4">
        {filteredBookings.length === 0 ? (
          <Card className="p-12 text-center border-pink-100">
            <p className="text-gray-600">予約がありません</p>
          </Card>
        ) : (
          filteredBookings.map((booking, idx) => {
            const plan = plans.find(p => p.id === booking.plan_id);
            const bookingDate = new Date(booking.booking_date);

            return (
              <motion.div
                key={booking.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
              >
                <Card className="p-6 border-pink-100 hover:shadow-md transition-all">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-bold text-lg text-gray-800">{booking.customer_name}</h3>
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(booking.status)}`}>
                              {getStatusLabel(booking.status)}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600">{booking.customer_email || booking.customer_phone}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-pink-600">¥{booking.total_price.toLocaleString()}</p>
                      <p className="text-xs text-gray-500 mt-1">{plan?.plan_name}</p>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-3 gap-4 py-4 border-t border-b border-pink-100 my-4">
                    <div className="flex items-center gap-3">
                      <Calendar className="w-4 h-4 text-pink-500" />
                      <div>
                        <p className="text-xs text-gray-500">予約日時</p>
                        <p className="font-semibold text-gray-800">
                          {format(bookingDate, 'MM/dd HH:mm', { locale: ja })}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Clock className="w-4 h-4 text-pink-500" />
                      <div>
                        <p className="text-xs text-gray-500">コース</p>
                        <p className="font-semibold text-gray-800">{plan?.duration}分</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <User className="w-4 h-4 text-pink-500" />
                      <div>
                        <p className="text-xs text-gray-500">電話番号</p>
                        <p className="font-semibold text-gray-800 text-sm">{booking.customer_phone}</p>
                      </div>
                    </div>
                  </div>

                  {booking.customer_message && (
                    <div className="mb-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                      <p className="text-xs text-blue-600 font-semibold mb-1">顧客からのメッセージ</p>
                      <p className="text-sm text-gray-700">{booking.customer_message}</p>
                    </div>
                  )}

                  <div className="flex gap-2">
                    {booking.status === 'pending' && (
                      <>
                        <Button
                          onClick={() => updateBookingMutation.mutate({
                            bookingId: booking.id,
                            data: { status: 'confirmed' }
                          })}
                          disabled={updateBookingMutation.isPending}
                          className="flex-1 gap-2 bg-green-600 hover:bg-green-700"
                        >
                          <Check className="w-4 h-4" />
                          確定
                        </Button>
                        <Button
                          onClick={() => updateBookingMutation.mutate({
                            bookingId: booking.id,
                            data: { status: 'cancelled' }
                          })}
                          disabled={updateBookingMutation.isPending}
                          variant="outline"
                          className="flex-1 gap-2 border-red-300 text-red-600 hover:bg-red-50"
                        >
                          <XCircle className="w-4 h-4" />
                          キャンセル
                        </Button>
                      </>
                    )}
                    {booking.status === 'confirmed' && (
                      <Button
                        onClick={() => updateBookingMutation.mutate({
                          bookingId: booking.id,
                          data: { status: 'completed' }
                        })}
                        disabled={updateBookingMutation.isPending}
                        className="w-full gap-2 bg-blue-600 hover:bg-blue-700"
                      >
                        <Check className="w-4 h-4" />
                        完了
                      </Button>
                    )}
                  </div>
                </Card>
              </motion.div>
            );
          })
        )}
      </div>
    </motion.div>
  );
}