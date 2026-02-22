import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Search, Edit2, Plus, Eye } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import BookingForm from './BookingForm';
import BookingDetailModal from './BookingDetailModal';

export default function BookingsManagement() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingBooking, setEditingBooking] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const queryClient = useQueryClient();

  const { data: bookings = [] } = useQuery({
    queryKey: ['admin-bookings'],
    queryFn: () => base44.entities.Booking.list('-created_date'),
  });

  const statusUpdateMutation = useMutation({
    mutationFn: async ({ bookingId, status }) => {
      // 予約ステータスを更新
      await base44.entities.Booking.update(bookingId, { status });
      
      // ステータスが「完了」になった場合、支払い・売上を計上
      if (status === 'completed') {
        const booking = bookings.find(b => b.id === bookingId);
        if (booking) {
          // 既存のPaymentレコードを検索
          const existingPayments = await base44.entities.Payment.filter({ booking_id: bookingId });
          
          if (existingPayments.length > 0) {
            // 既存のPaymentを更新
            await base44.entities.Payment.update(existingPayments[0].id, {
              status: 'succeeded',
              paid_at: new Date().toISOString(),
            });
          } else {
            // 新規Paymentレコードを作成
            await base44.entities.Payment.create({
              booking_id: bookingId,
              amount: booking.total_price,
              currency: 'jpy',
              status: 'succeeded',
              payment_method: 'cash',
              customer_email: booking.customer_email,
              paid_at: new Date().toISOString(),
            });
          }
        }
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-bookings'] });
    },
  });

  const filteredBookings = bookings.filter((booking) => {
    const matchesSearch =
      booking.customer_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      booking.customer_email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      booking.customer_phone?.includes(searchQuery);
    const matchesStatus = filterStatus === 'all' || booking.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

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
    <div className="space-y-6">
      {/* Header and Filters */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-gray-900 font-bold text-2xl">予約管理</h2>
          <Button
            onClick={() => {
              setEditingBooking(null);
              setShowForm(true);
            }}
            className="bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700"
          >
            <Plus className="w-5 h-5 mr-2" />
            新規予約登録
          </Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              placeholder="顧客名・メール・電話番号で検索..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-white border-gray-300 text-gray-900 placeholder-gray-400 focus:border-pink-400 focus:ring-pink-400"
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-white border border-gray-300 text-gray-900 px-4 py-2 rounded-lg focus:border-pink-400 focus:ring-pink-400"
          >
            <option value="all">すべてのステータス</option>
            <option value="pending">待機中</option>
            <option value="confirmed">確認済み</option>
            <option value="completed">完了</option>
            <option value="cancelled">キャンセル</option>
          </select>
        </div>
      </div>

      {/* Bookings Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-gray-50 to-blue-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-gray-700 font-semibold">顧客情報</th>
                <th className="px-6 py-3 text-left text-gray-700 font-semibold">日時</th>
                <th className="px-6 py-3 text-left text-gray-700 font-semibold">金額</th>
                <th className="px-6 py-3 text-left text-gray-700 font-semibold">ステータス</th>
                <th className="px-6 py-3 text-right text-gray-700 font-semibold">アクション</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredBookings.map((booking) => (
                <motion.tr
                  key={booking.id}
                  className="hover:bg-blue-50/50 transition-colors"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <td className="px-6 py-4">
                    <div>
                      <p className="text-gray-900 font-medium">{booking.customer_name}</p>
                      <p className="text-gray-600 text-sm">{booking.customer_email}</p>
                      <p className="text-gray-600 text-sm">{booking.customer_phone}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-700">
                    <p className="font-medium">{booking.booking_date}</p>
                    <p className="text-sm text-gray-600">{booking.booking_time}</p>
                  </td>
                  <td className="px-6 py-4 text-gray-900 font-bold">
                    ¥{booking.total_price.toLocaleString()}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[booking.status]}`}>
                      {statusLabels[booking.status]}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex gap-2 justify-end items-center">
                      {(booking.status === 'completed' || booking.status === 'cancelled') && (
                        <Button
                          onClick={() => {
                            setSelectedBooking(booking);
                            setShowDetailModal(true);
                          }}
                          variant="ghost"
                          size="sm"
                          className="text-green-600 hover:bg-green-50"
                          title="詳細"
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                      )}
                      {booking.status !== 'completed' && (
                        <Button
                          onClick={() => {
                            setEditingBooking(booking);
                            setShowForm(true);
                          }}
                          variant="ghost"
                          size="sm"
                          className="text-blue-600 hover:bg-blue-50"
                          title="編集"
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                      )}
                      <select
                        value={booking.status}
                        onChange={(e) =>
                          statusUpdateMutation.mutate({
                            bookingId: booking.id,
                            status: e.target.value,
                          })
                        }
                        className="bg-white border border-gray-300 text-gray-700 text-sm px-3 py-1.5 rounded-lg focus:border-blue-400 focus:ring-blue-400"
                      >
                        <option value="pending">待機中</option>
                        <option value="confirmed">確認済み</option>
                        <option value="completed">完了</option>
                        <option value="cancelled">キャンセル</option>
                      </select>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Booking Form Modal */}
      {showForm && (
        <BookingForm
          booking={editingBooking}
          onClose={() => {
            setShowForm(false);
            setEditingBooking(null);
          }}
          onSuccess={() => {
            queryClient.invalidateQueries({ queryKey: ['admin-bookings'] });
            setShowForm(false);
            setEditingBooking(null);
          }}
        />
      )}

      {/* Booking Detail Modal */}
      {showDetailModal && selectedBooking && (
        <BookingDetailModal
          booking={selectedBooking}
          onClose={() => {
            setShowDetailModal(false);
            setSelectedBooking(null);
          }}
        />
      )}
    </div>
  );
}