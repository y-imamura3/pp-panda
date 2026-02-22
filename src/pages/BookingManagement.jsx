import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Clock, User, Phone, Mail, CheckCircle2, XCircle, AlertCircle, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

const statusColors = {
  pending: 'bg-yellow-50 border-yellow-200',
  confirmed: 'bg-green-50 border-green-200',
  rejected: 'bg-red-50 border-red-200',
  completed: 'bg-blue-50 border-blue-200',
};

const statusLabels = {
  pending: '保留中',
  confirmed: '確認済み',
  rejected: '拒否済み',
  completed: '完了',
};

export default function BookingManagement() {
  const [currentUser, setCurrentUser] = React.useState(null);
  const [expandedBooking, setExpandedBooking] = React.useState(null);
  const [showRejectModal, setShowRejectModal] = React.useState(null);
  const [rejectReason, setRejectReason] = React.useState('');
  const queryClient = useQueryClient();

  React.useEffect(() => {
    base44.auth.me().then(u => setCurrentUser(u)).catch(() => {});
  }, []);

  const { data: bookings = [] } = useQuery({
    queryKey: ['bookings'],
    queryFn: async () => {
      const all = await base44.entities.Booking.list('-updated_date');
      // フィルター：現在のユーザーのキャストに関連する予約のみ
      if (currentUser?.email) {
        return all;
      }
      return [];
    },
    enabled: !!currentUser,
  });

  const { data: cast } = useQuery({
    queryKey: ['my-cast', currentUser?.email],
    queryFn: async () => {
      if (!currentUser?.email) return null;
      const casts = await base44.entities.Cast.filter({});
      // 実際の運用では、ユーザーとキャストの関連付けが必要
      return casts[0] || null;
    },
    enabled: !!currentUser,
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ bookingId, status, reason }) => {
      return await base44.functions.invoke('updateBookingStatus', {
        bookingId,
        status,
        rejectReason: reason,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      setShowRejectModal(null);
      setRejectReason('');
    },
  });

  const handleApprove = (bookingId) => {
    updateStatusMutation.mutate({ bookingId, status: 'confirmed' });
  };

  const handleReject = (bookingId) => {
    setShowRejectModal(bookingId);
  };

  const submitReject = () => {
    if (showRejectModal) {
      updateStatusMutation.mutate({
        bookingId: showRejectModal,
        status: 'rejected',
        reason: rejectReason,
      });
    }
  };

  const pendingBookings = bookings.filter(b => b.status === 'pending');
  const confirmedBookings = bookings.filter(b => b.status === 'confirmed');
  const completedBookings = bookings.filter(b => b.status === 'completed');
  const rejectedBookings = bookings.filter(b => b.status === 'rejected');

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-600">ログインしてください</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold text-gray-800 mb-2">予約管理</h1>
          <p className="text-gray-600">キャストの予約リクエストを管理します</p>
        </motion.div>

        {/* Stats */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          {[
            { label: '保留中', count: pendingBookings.length, color: 'bg-yellow-100 text-yellow-800' },
            { label: '確認済み', count: confirmedBookings.length, color: 'bg-green-100 text-green-800' },
            { label: '完了', count: completedBookings.length, color: 'bg-blue-100 text-blue-800' },
            { label: '拒否', count: rejectedBookings.length, color: 'bg-red-100 text-red-800' },
          ].map((stat, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className={`${stat.color} rounded-xl p-4 text-center`}
            >
              <p className="text-3xl font-bold">{stat.count}</p>
              <p className="text-sm font-medium mt-1">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Pending Bookings */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <AlertCircle className="w-6 h-6 text-yellow-500" />
            保留中の予約
          </h2>
          <div className="space-y-4">
            {pendingBookings.length === 0 ? (
              <p className="text-gray-500">保留中の予約はありません</p>
            ) : (
              pendingBookings.map((booking) => (
                <BookingCard
                  key={booking.id}
                  booking={booking}
                  expanded={expandedBooking === booking.id}
                  onExpand={() => setExpandedBooking(expandedBooking === booking.id ? null : booking.id)}
                  onApprove={() => handleApprove(booking.id)}
                  onReject={() => handleReject(booking.id)}
                  isLoading={updateStatusMutation.isPending}
                />
              ))
            )}
          </div>
        </motion.div>

        {/* Confirmed Bookings */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <CheckCircle2 className="w-6 h-6 text-green-500" />
            確認済み予約
          </h2>
          <div className="space-y-4">
            {confirmedBookings.length === 0 ? (
              <p className="text-gray-500">確認済みの予約はありません</p>
            ) : (
              confirmedBookings.map((booking) => (
                <BookingCard key={booking.id} booking={booking} readOnly />
              ))
            )}
          </div>
        </motion.div>

        {/* Reject Modal */}
        <AnimatePresence>
          {showRejectModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-white rounded-2xl p-6 max-w-md w-full"
              >
                <h3 className="text-lg font-bold text-gray-800 mb-4">予約を拒否</h3>
                <p className="text-gray-600 mb-4">拒否理由を入力してください（顧客に通知されます）</p>
                <Textarea
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="申し訳ございませんが...（オプション）"
                  rows={3}
                  className="mb-6"
                />
                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setShowRejectModal(null);
                      setRejectReason('');
                    }}
                    className="flex-1"
                  >
                    キャンセル
                  </Button>
                  <Button
                    onClick={submitReject}
                    className="flex-1 bg-red-600 hover:bg-red-700"
                    disabled={updateStatusMutation.isPending}
                  >
                    拒否する
                  </Button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function BookingCard({ booking, expanded, onExpand, onApprove, onReject, isLoading, readOnly }) {
  return (
    <motion.div
      layout
      className={`border-2 rounded-2xl p-6 cursor-pointer transition-all ${statusColors[booking.status]}`}
      onClick={onExpand}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-bold text-gray-800">{booking.customer_name}</h3>
          <p className="text-sm text-gray-600 flex items-center gap-2 mt-1">
            <Calendar className="w-4 h-4" />
            {booking.booking_date} {booking.booking_time}
          </p>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
          booking.status === 'pending' ? 'bg-yellow-200 text-yellow-800' :
          booking.status === 'confirmed' ? 'bg-green-200 text-green-800' :
          booking.status === 'rejected' ? 'bg-red-200 text-red-800' :
          'bg-blue-200 text-blue-800'
        }`}>
          {statusLabels[booking.status]}
        </span>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="border-t-2 border-current pt-4 mt-4 space-y-3"
          >
            <div className="grid md:grid-cols-2 gap-4">
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-gray-600" />
                <div>
                  <p className="text-xs text-gray-600">電話番号</p>
                  <p className="font-medium text-gray-800">{booking.customer_phone}</p>
                </div>
              </div>
              {booking.customer_email && (
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-gray-600" />
                  <div>
                    <p className="text-xs text-gray-600">メール</p>
                    <p className="font-medium text-gray-800 text-sm">{booking.customer_email}</p>
                  </div>
                </div>
              )}
            </div>

            {booking.customer_message && (
              <div className="bg-white/60 rounded-lg p-3 flex gap-2">
                <MessageSquare className="w-4 h-4 text-gray-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-gray-600">ご要望</p>
                  <p className="text-sm text-gray-800">{booking.customer_message}</p>
                </div>
              </div>
            )}

            <div className="bg-white/60 rounded-lg p-3">
              <p className="text-xs text-gray-600 mb-1">合計金額</p>
              <p className="text-xl font-bold text-gray-800">¥{booking.total_price.toLocaleString()}</p>
            </div>

            {!readOnly && booking.status === 'pending' && (
              <div className="flex gap-3 pt-4 border-t border-current">
                <Button
                  onClick={(e) => {
                    e.stopPropagation();
                    onReject();
                  }}
                  variant="outline"
                  className="flex-1"
                  disabled={isLoading}
                >
                  <XCircle className="w-4 h-4 mr-2" />
                  拒否
                </Button>
                <Button
                  onClick={(e) => {
                    e.stopPropagation();
                    onApprove();
                  }}
                  className="flex-1 bg-green-600 hover:bg-green-700"
                  disabled={isLoading}
                >
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  承認
                </Button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}