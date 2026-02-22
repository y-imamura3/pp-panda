import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Search, Download, RefreshCw, DollarSign, Calendar, TrendingUp } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function PaymentsManagement() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [refundAmount, setRefundAmount] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [activeTab, setActiveTab] = useState('bookings');
  const queryClient = useQueryClient();

  const { data: payments = [] } = useQuery({
    queryKey: ['admin-payments'],
    queryFn: () => base44.entities.Payment.list('-created_date'),
  });

  const { data: bookings = [] } = useQuery({
    queryKey: ['admin-bookings'],
    queryFn: () => base44.entities.Booking.list(),
  });

  const { data: casts = [] } = useQuery({
    queryKey: ['casts'],
    queryFn: () => base44.entities.Cast.list(),
  });

  const { data: plans = [] } = useQuery({
    queryKey: ['price-plans'],
    queryFn: () => base44.entities.PricePlan.list(),
  });

  const { data: ppTransactions = [] } = useQuery({
    queryKey: ['pp-transactions'],
    queryFn: () => base44.entities.PPPointTransaction.filter({ transaction_type: 'charge' }, '-created_date'),
  });

  const refundMutation = useMutation({
    mutationFn: (data) => base44.functions.invoke('processRefund', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-payments'] });
      queryClient.invalidateQueries({ queryKey: ['admin-bookings'] });
      setSelectedPayment(null);
      setRefundAmount('');
    },
  });

  const stats = useMemo(() => {
    let filteredPayments = payments.filter((p) => p.status === 'succeeded');
    
    // 日付フィルター適用
    if (startDate || endDate) {
      filteredPayments = filteredPayments.filter((p) => {
        if (!p.paid_at) return false;
        const paymentDate = new Date(p.paid_at);
        if (startDate && paymentDate < new Date(startDate)) return false;
        if (endDate && paymentDate > new Date(endDate + 'T23:59:59')) return false;
        return true;
      });
    }

    const total = filteredPayments.reduce((sum, p) => sum + p.amount, 0);
    
    // キャスト別・店舗別売上を計算
    let shopRevenue = 0;
    let castRevenue = 0;
    
    filteredPayments.forEach((payment) => {
      const booking = bookings.find((b) => b.id === payment.booking_id);
      if (booking) {
        const plan = plans.find((p) => p.id === booking.plan_id);
        if (plan) {
          shopRevenue += plan.shop_share || 0;
          castRevenue += plan.cast_share || 0;
        }
        // 追加料金（指名料、延長料、交通費）はキャスト取り分
        castRevenue += (booking.nomination_fee || 0) + (booking.extension_fee || 0) + (booking.transportation_fee || 0);
      }
    });

    const refunded = payments.filter((p) => p.refund_status === 'full');

    return {
      totalRevenue: total,
      shopRevenue,
      castRevenue,
      successCount: filteredPayments.length,
      refundedCount: refunded.length,
      pendingCount: payments.filter((p) => p.status === 'pending').length,
    };
  }, [payments, bookings, plans, startDate, endDate]);

  const filteredPayments = payments.filter((payment) => {
    const booking = bookings.find((b) => b.id === payment.booking_id);
    const matchesSearch =
      payment.customer_email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      booking?.customer_name?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === 'all' || payment.status === filterStatus;
    
    // 日付フィルター
    if (startDate || endDate) {
      if (!payment.paid_at) return false;
      const paymentDate = new Date(payment.paid_at);
      if (startDate && paymentDate < new Date(startDate)) return false;
      if (endDate && paymentDate > new Date(endDate + 'T23:59:59')) return false;
    }
    
    return matchesSearch && matchesStatus;
  });

  const filteredPPTransactions = ppTransactions.filter((transaction) => {
    const matchesSearch = transaction.user_email?.toLowerCase().includes(searchQuery.toLowerCase());
    
    // 日付フィルター
    if (startDate || endDate) {
      if (!transaction.created_date) return false;
      const transactionDate = new Date(transaction.created_date);
      if (startDate && transactionDate < new Date(startDate)) return false;
      if (endDate && transactionDate > new Date(endDate + 'T23:59:59')) return false;
    }
    
    return matchesSearch;
  });

  const { data: bookingOptions = [] } = useQuery({
    queryKey: ['booking-options'],
    queryFn: () => base44.entities.BookingOption.list(),
  });

  const { data: feeSettings = [] } = useQuery({
    queryKey: ['fee-settings'],
    queryFn: () => base44.entities.FeeSettings.list(),
  });

  // 完了ステータスの予約のみを対象に売上を計算
  const completedBookings = useMemo(() => {
    return bookings.filter(b => b.status === 'completed');
  }, [bookings]);

  // キャスト別売上詳細
  const castRevenueDetails = useMemo(() => {
    const details = {};
    
    completedBookings.forEach((booking) => {
      // 日付フィルター
      if (startDate || endDate) {
        if (!booking.booking_date) return;
        const bookingDate = new Date(booking.booking_date);
        if (startDate && bookingDate < new Date(startDate)) return;
        if (endDate && bookingDate > new Date(endDate + 'T23:59:59')) return;
      }

      if (booking.cast_id) {
        const cast = casts.find((c) => c.id === booking.cast_id);
        const plan = plans.find((p) => p.id === booking.plan_id);
        
        if (!details[booking.cast_id]) {
          details[booking.cast_id] = {
            castName: cast?.name || '不明',
            totalRevenue: 0,
            bookingCount: 0,
          };
        }
        
        // プランのキャスト取り分
        let castShare = plan?.cast_share || 0;
        
        // 追加料金（指名料、延長料、交通費）のキャスト取り分
        castShare += (booking.nomination_fee || 0);
        castShare += (booking.extension_fee || 0);
        castShare += (booking.transportation_fee || 0);
        
        details[booking.cast_id].totalRevenue += castShare;
        details[booking.cast_id].bookingCount += 1;
      }
    });
    
    return Object.values(details).sort((a, b) => b.totalRevenue - a.totalRevenue);
  }, [completedBookings, casts, plans, startDate, endDate]);

  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-700',
    succeeded: 'bg-green-100 text-green-700',
    failed: 'bg-red-100 text-red-700',
    refunded: 'bg-gray-100 text-gray-700',
    partially_refunded: 'bg-orange-100 text-orange-700',
  };

  const statusLabels = {
    pending: '待機中',
    succeeded: '成功',
    failed: '失敗',
    refunded: '全額払い戻し',
    partially_refunded: '一部払い戻し',
  };

  const handleRefund = async () => {
    if (!selectedPayment) return;
    const booking = bookings.find((b) => b.id === selectedPayment.booking_id);
    const amount = refundAmount ? parseFloat(refundAmount) : booking?.total_price;

    refundMutation.mutate({
      bookingId: selectedPayment.booking_id,
      amount,
      reason: 'admin_requested',
    });
  };

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <motion.div
          className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-6 border border-green-200 shadow-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <p className="text-green-700 text-sm mb-1 font-medium">売上合計</p>
          <p className="text-3xl font-bold text-green-600">¥{stats.totalRevenue.toLocaleString()}</p>
        </motion.div>

        <motion.div
          className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-6 border border-purple-200 shadow-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          <p className="text-purple-700 text-sm mb-1 font-medium">店舗売上</p>
          <p className="text-3xl font-bold text-purple-600">¥{stats.shopRevenue.toLocaleString()}</p>
        </motion.div>

        <motion.div
          className="bg-gradient-to-br from-pink-50 to-rose-50 rounded-xl p-6 border border-pink-200 shadow-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <p className="text-pink-700 text-sm mb-1 font-medium">キャスト売上</p>
          <p className="text-3xl font-bold text-pink-600">¥{stats.castRevenue.toLocaleString()}</p>
        </motion.div>

        <motion.div
          className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-200 shadow-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <p className="text-blue-700 text-sm mb-1 font-medium">成功した支払い</p>
          <p className="text-3xl font-bold text-blue-600">{stats.successCount}</p>
        </motion.div>

        <motion.div
          className="bg-gradient-to-br from-gray-50 to-slate-50 rounded-xl p-6 border border-gray-200 shadow-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <p className="text-gray-700 text-sm mb-1 font-medium">払い戻し済み</p>
          <p className="text-3xl font-bold text-gray-600">{stats.refundedCount}</p>
        </motion.div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            placeholder="メール・顧客名で検索..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-white border-gray-300 text-gray-900 placeholder-gray-400 focus:border-pink-400 focus:ring-pink-400"
          />
        </div>
        <div className="relative">
          <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            type="date"
            placeholder="開始日"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="pl-10 bg-white border-gray-300 text-gray-900 focus:border-pink-400 focus:ring-pink-400"
          />
        </div>
        <div className="relative">
          <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            type="date"
            placeholder="終了日"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="pl-10 bg-white border-gray-300 text-gray-900 focus:border-pink-400 focus:ring-pink-400"
          />
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="bg-white border border-gray-300 text-gray-900 px-4 py-2 rounded-lg focus:border-pink-400 focus:ring-pink-400"
        >
          <option value="all">すべてのステータス</option>
          <option value="pending">待機中</option>
          <option value="succeeded">成功</option>
          <option value="failed">失敗</option>
          <option value="refunded">払い戻し済み</option>
        </select>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="bg-gray-100">
          <TabsTrigger value="bookings">予約売上</TabsTrigger>
          <TabsTrigger value="pp-charge">PPポイントチャージ</TabsTrigger>
          <TabsTrigger value="cast-revenue">キャスト別売上</TabsTrigger>
        </TabsList>

        {/* 予約売上タブ */}
        <TabsContent value="bookings">
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full">
            <thead className="bg-gradient-to-r from-gray-50 to-green-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-gray-700 font-semibold">顧客情報</th>
                <th className="px-6 py-3 text-left text-gray-700 font-semibold">金額</th>
                <th className="px-6 py-3 text-left text-gray-700 font-semibold">店舗売上</th>
                <th className="px-6 py-3 text-left text-gray-700 font-semibold">キャスト売上</th>
                <th className="px-6 py-3 text-left text-gray-700 font-semibold">ステータス</th>
                <th className="px-6 py-3 text-left text-gray-700 font-semibold">支払い方法</th>
                <th className="px-6 py-3 text-left text-gray-700 font-semibold">支払日</th>
                <th className="px-6 py-3 text-right text-gray-700 font-semibold">アクション</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredPayments.map((payment) => {
                const booking = bookings.find((b) => b.id === payment.booking_id);
                const plan = plans.find((p) => p.id === booking?.plan_id);
                
                // 店舗売上とキャスト売上を計算
                let shopRevenue = plan?.shop_share || 0;
                let castRevenue = plan?.cast_share || 0;
                
                // 追加料金はキャスト売上に追加
                castRevenue += (booking?.nomination_fee || 0) + (booking?.extension_fee || 0) + (booking?.transportation_fee || 0);
                
                return (
                  <motion.tr
                    key={payment.id}
                    className="hover:bg-green-50/50 transition-colors"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    <td className="px-6 py-4">
                      <div>
                        <p className="text-gray-900 font-medium">{booking?.customer_name}</p>
                        <p className="text-gray-600 text-sm">{payment.customer_email}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-gray-900 font-bold">¥{payment.amount.toLocaleString()}</p>
                      {payment.refund_amount && (
                        <p className="text-red-600 text-sm">
                          払戻: ¥{payment.refund_amount.toLocaleString()}
                        </p>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-purple-600 font-semibold">¥{shopRevenue.toLocaleString()}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-pink-600 font-semibold">¥{castRevenue.toLocaleString()}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[payment.status]}`}>
                        {statusLabels[payment.status]}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-700">{payment.payment_method}</td>
                    <td className="px-6 py-4 text-gray-700 text-sm">
                      {payment.paid_at ? new Date(payment.paid_at).toLocaleDateString('ja-JP') : '-'}
                    </td>
                    <td className="px-6 py-4 text-right flex gap-2 justify-end">
                      {payment.status === 'succeeded' && payment.refund_status === 'none' && (
                        <Button
                          onClick={() => setSelectedPayment(payment)}
                          variant="ghost"
                          size="sm"
                          className="text-blue-600 hover:bg-blue-50 gap-1"
                        >
                          <RefreshCw className="w-4 h-4" />
                          払い戻し
                        </Button>
                      )}
                      {payment.receipt_url && (
                        <Button
                          onClick={() => window.open(payment.receipt_url, '_blank')}
                          variant="ghost"
                          size="sm"
                          className="text-green-600 hover:bg-green-50 gap-1"
                        >
                          <Download className="w-4 h-4" />
                          レシート
                        </Button>
                      )}
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
        </TabsContent>

        {/* PPポイントチャージタブ */}
        <TabsContent value="pp-charge">
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
            <div className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 border-b border-gray-200">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-purple-600" />
                <h3 className="font-bold text-gray-900">PPポイントチャージ履歴</h3>
                <span className="ml-auto text-2xl font-bold text-purple-600">
                  ¥{filteredPPTransactions.reduce((sum, t) => sum + (t.amount * 100), 0).toLocaleString()}
                </span>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-gray-50 to-purple-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-gray-700 font-semibold">ユーザー</th>
                    <th className="px-6 py-3 text-left text-gray-700 font-semibold">ポイント数</th>
                    <th className="px-6 py-3 text-left text-gray-700 font-semibold">金額</th>
                    <th className="px-6 py-3 text-left text-gray-700 font-semibold">支払い方法</th>
                    <th className="px-6 py-3 text-left text-gray-700 font-semibold">チャージ日時</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredPPTransactions.map((transaction) => (
                    <motion.tr
                      key={transaction.id}
                      className="hover:bg-purple-50/50 transition-colors"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                    >
                      <td className="px-6 py-4">
                        <p className="text-gray-900 font-medium">{transaction.user_email}</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-purple-600 font-bold">{transaction.amount} PP</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-gray-900 font-bold">¥{(transaction.amount * 100).toLocaleString()}</p>
                      </td>
                      <td className="px-6 py-4 text-gray-700">{transaction.payment_method || 'Stripe'}</td>
                      <td className="px-6 py-4 text-gray-700 text-sm">
                        {new Date(transaction.created_date).toLocaleString('ja-JP')}
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>

        {/* キャスト別売上タブ */}
        <TabsContent value="cast-revenue">
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
            <div className="p-4 bg-gradient-to-r from-pink-50 to-rose-50 border-b border-gray-200">
              <div className="flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-pink-600" />
                <h3 className="font-bold text-gray-900">キャスト別売上詳細</h3>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-gray-50 to-pink-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-gray-700 font-semibold">キャスト名</th>
                    <th className="px-6 py-3 text-left text-gray-700 font-semibold">予約件数</th>
                    <th className="px-6 py-3 text-left text-gray-700 font-semibold">売上合計</th>
                    <th className="px-6 py-3 text-left text-gray-700 font-semibold">平均単価</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {castRevenueDetails.map((detail, index) => (
                    <motion.tr
                      key={index}
                      className="hover:bg-pink-50/50 transition-colors"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                    >
                      <td className="px-6 py-4">
                        <p className="text-gray-900 font-medium">{detail.castName}</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-gray-700">{detail.bookingCount}件</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-pink-600 font-bold text-lg">¥{detail.totalRevenue.toLocaleString()}</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-gray-700">¥{Math.round(detail.totalRevenue / detail.bookingCount).toLocaleString()}</p>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {/* Refund Modal */}
      {selectedPayment && (
        <motion.div
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={() => setSelectedPayment(null)}
        >
          <motion.div
            className="bg-white rounded-xl max-w-sm w-full p-6 border border-gray-200 shadow-xl"
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 mb-4">
              <DollarSign className="w-6 h-6 text-blue-600" />
              <h3 className="text-lg font-bold text-gray-900">払い戻し処理</h3>
            </div>

            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-4 mb-4 border border-blue-100">
              <p className="text-blue-700 text-sm mb-1 font-medium">払い戻し対象金額</p>
              <p className="text-2xl font-bold text-blue-600">
                ¥{bookings.find((b) => b.id === selectedPayment.booking_id)?.total_price.toLocaleString() || 0}
              </p>
            </div>

            <div className="mb-4">
              <label className="text-gray-700 text-sm mb-2 block font-medium">
                払い戻し金額（オプション、空白で全額）
              </label>
              <Input
                type="number"
                value={refundAmount}
                onChange={(e) => setRefundAmount(e.target.value)}
                placeholder="¥0"
                className="bg-white border-gray-300 text-gray-900 focus:border-blue-400 focus:ring-blue-400"
              />
            </div>

            <div className="flex gap-3">
              <Button
                onClick={() => setSelectedPayment(null)}
                variant="outline"
                className="flex-1 border-gray-300 text-gray-700 hover:bg-gray-50"
              >
                キャンセル
              </Button>
              <Button
                onClick={handleRefund}
                className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 shadow-lg shadow-blue-200"
                disabled={refundMutation.isPending}
              >
                {refundMutation.isPending ? '処理中...' : '払い戻しする'}
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}