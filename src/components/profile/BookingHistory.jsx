import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Clock, User, Filter, RotateCcw, ChevronRight, Star, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';

export default function BookingHistory({ userEmail }) {
  const [statusFilter, setStatusFilter] = useState('all');

  const { data: bookings = [], isLoading } = useQuery({
    queryKey: ['bookings', userEmail],
    queryFn: () => base44.entities.Booking.filter({ customer_email: userEmail }),
    enabled: !!userEmail,
  });

  const { data: casts = [] } = useQuery({
    queryKey: ['casts'],
    queryFn: () => base44.entities.Cast.list(),
  });

  const filteredBookings = useMemo(() => {
    if (statusFilter === 'all') return bookings;
    return bookings.filter(b => b.status === statusFilter);
  }, [bookings, statusFilter]);

  const sortedBookings = [...filteredBookings].sort((a, b) => 
    new Date(b.booking_date) - new Date(a.booking_date)
  );

  const now = new Date();
  const upcomingBookings = sortedBookings.filter(b => new Date(b.booking_date) >= now && b.status !== 'cancelled');
  const pastBookings = sortedBookings.filter(b => new Date(b.booking_date) < now || b.status === 'cancelled');

  const statusColors = {
    request: 'bg-blue-100 text-blue-800 border-blue-200',
    pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    confirmed: 'bg-green-100 text-green-800 border-green-200',
    completed: 'bg-blue-100 text-blue-800 border-blue-200',
    cancelled: 'bg-red-100 text-red-800 border-red-200',
  };

  const statusLabels = {
    request: 'リクエスト',
    pending: '承認待ち',
    confirmed: '確定',
    completed: '完了',
    cancelled: 'キャンセル',
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="w-12 h-12 border-4 border-pink-200 border-t-pink-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div>
      {/* Filter */}
      <div className="mb-4 md:mb-6 bg-white rounded-xl md:rounded-2xl p-3 md:p-4 shadow-md">
        <div className="flex items-center gap-2 mb-2 md:mb-3">
          <Filter className="w-4 h-4 md:w-5 md:h-5 text-gray-600" />
          <span className="font-semibold text-gray-700 text-sm md:text-base">ステータスで絞り込み</span>
        </div>
        <div className="flex flex-wrap gap-1.5 md:gap-2">
          {['all', 'request', 'pending', 'confirmed', 'completed', 'cancelled'].map(status => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3 md:px-4 py-1.5 md:py-2 rounded-full text-xs md:text-sm font-medium transition-all ${
                statusFilter === status
                  ? 'bg-gradient-to-r from-pink-400 to-pink-500 text-white shadow-md'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {status === 'all' ? 'すべて' : statusLabels[status]}
            </button>
          ))}
        </div>
      </div>

      {/* Bookings List */}
      {sortedBookings.length === 0 ? (
        <motion.div
          className="bg-white rounded-2xl md:rounded-3xl p-8 md:p-12 text-center shadow-lg"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <Calendar className="w-12 h-12 md:w-16 md:h-16 text-pink-200 mx-auto mb-3 md:mb-4" />
          <h3 className="text-lg md:text-xl font-bold text-gray-800 mb-2">予約履歴がありません</h3>
          <p className="text-sm md:text-base text-gray-600 mb-4 md:mb-6">パンダに会いに行きましょう</p>
          <Link to={createPageUrl('Booking')}>
            <Button className="bg-gradient-to-r from-pink-400 to-pink-500 text-sm md:text-base">
              予約する
            </Button>
          </Link>
        </motion.div>
      ) : (
        <div className="space-y-6">
          {/* Upcoming Bookings */}
          {upcomingBookings.length > 0 && (
            <div>
              <h3 className="text-lg md:text-xl font-bold text-gray-800 mb-3 flex items-center gap-2">
                <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                これからの予約
              </h3>
              <div className="space-y-3 md:space-y-4">
                {upcomingBookings.map((booking, index) => (
                  <BookingCard 
                    key={booking.id} 
                    booking={booking} 
                    cast={casts.find(c => c.id === booking.cast_id)}
                    index={index}
                    statusColors={statusColors}
                    statusLabels={statusLabels}
                    showRebookButton={true}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Past Bookings */}
          {pastBookings.length > 0 && (
            <div>
              <h3 className="text-lg md:text-xl font-bold text-gray-800 mb-3 flex items-center gap-2">
                <span className="w-2 h-2 bg-gray-400 rounded-full"></span>
                過去の予約
              </h3>
              <div className="space-y-3 md:space-y-4">
                {pastBookings.map((booking, index) => (
                  <BookingCard 
                    key={booking.id} 
                    booking={booking} 
                    cast={casts.find(c => c.id === booking.cast_id)}
                    index={index}
                    statusColors={statusColors}
                    statusLabels={statusLabels}
                    showRebookButton={true}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function BookingCard({ booking, cast, index, statusColors, statusLabels, showRebookButton }) {
  const [isProcessingPayment, setIsProcessingPayment] = React.useState(false);
  const [showReviewModal, setShowReviewModal] = React.useState(false);
  const [rating, setRating] = React.useState(5);
  const [reviewText, setReviewText] = React.useState('');
  const queryClient = useQueryClient();

  const handlePayment = async () => {
    setIsProcessingPayment(true);
    try {
      const { data: plans } = await base44.entities.PricePlan.list();
      const plan = plans.find(p => p.id === booking.plan_id);

      const bookingData = {
        castName: cast?.name,
        castId: booking.cast_id,
        planName: plan?.plan_name,
        duration: plan?.duration,
        bookingDate: booking.booking_date,
        bookingTime: booking.booking_time,
        customerEmail: booking.customer_email,
        customerName: booking.customer_name,
        customerPhone: booking.customer_phone,
        price: booking.total_price,
        bookingId: booking.id,
      };

      const response = await base44.functions.invoke('createCheckoutSession', bookingData);

      if (response.data?.url) {
        window.location.href = response.data.url;
      } else {
        throw new Error('決済ページの作成に失敗しました');
      }
    } catch (error) {
      toast.error('決済処理に失敗しました: ' + error.message);
      console.error('Payment error:', error);
    } finally {
      setIsProcessingPayment(false);
    }
  };

  const submitReviewMutation = useMutation({
    mutationFn: async () => {
      await base44.entities.Review.create({
        cast_id: booking.cast_id,
        rating,
        review_text: reviewText,
        user_email: booking.customer_email,
        is_public: true,
      });
      await base44.entities.Booking.update(booking.id, { has_reviewed: true });
    },
    onSuccess: () => {
      toast.success('評価を投稿しました');
      setShowReviewModal(false);
      setRating(5);
      setReviewText('');
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
    },
    onError: (error) => {
      toast.error('評価の投稿に失敗しました');
      console.error(error);
    },
  });

  const handleSubmitReview = () => {
    if (!reviewText.trim()) {
      toast.error('コメントを入力してください');
      return;
    }
    submitReviewMutation.mutate();
  };

  return (
    <motion.div
      className="bg-white rounded-xl md:rounded-2xl p-4 md:p-6 shadow-lg hover:shadow-xl transition-shadow"
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 md:gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 md:gap-2 mb-2 md:mb-3 flex-wrap">
            <span className={`px-2 md:px-3 py-1 rounded-full text-[10px] md:text-xs font-medium border ${statusColors[booking.status]}`}>
              {statusLabels[booking.status]}
            </span>
            {booking.payment_status === 'succeeded' && (
              <span className="px-2 md:px-3 py-1 rounded-full text-[10px] md:text-xs font-medium border bg-purple-100 text-purple-800 border-purple-200">
                支払い済み
              </span>
            )}
            {booking.status === 'confirmed' && booking.payment_status === 'pending' && (
              <span className="px-2 md:px-3 py-1 rounded-full text-[10px] md:text-xs font-medium border bg-orange-100 text-orange-800 border-orange-200 animate-pulse">
                決済待ち
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 mb-2">
            <User className="w-4 h-4 md:w-5 md:h-5 text-pink-500 flex-shrink-0" />
            <span className="font-bold text-gray-800 text-base md:text-lg truncate">{cast?.name || '不明'}</span>
          </div>
          <div className="flex items-center gap-3 md:gap-4 text-gray-600 text-xs md:text-sm flex-wrap">
            <div className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 md:w-4 md:h-4" />
              {booking.booking_date}
            </div>
            <div className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 md:w-4 md:h-4" />
              {booking.booking_time}
            </div>
          </div>
          <div className="mt-2 text-xl md:text-2xl font-bold text-pink-600">
            ¥{booking.total_price?.toLocaleString() || 0}
          </div>
        </div>
        <div className="flex gap-2 flex-col sm:flex-row w-full md:w-auto">
          {booking.status === 'confirmed' && booking.payment_status === 'pending' && (
            <Button 
              onClick={handlePayment}
              disabled={isProcessingPayment}
              className="w-full md:w-auto bg-gradient-to-r from-green-500 to-green-600 text-white text-sm flex items-center justify-center gap-1"
            >
              {isProcessingPayment ? '処理中...' : '決済する'}
            </Button>
          )}
          {booking.status === 'completed' && !booking.has_reviewed && (
            <Button 
              onClick={() => setShowReviewModal(true)}
              className="w-full md:w-auto bg-gradient-to-r from-yellow-400 to-yellow-500 text-white text-sm flex items-center justify-center gap-1"
            >
              <Star className="w-3.5 h-3.5" />
              評価する
            </Button>
          )}
          {booking.status === 'completed' && booking.has_reviewed && (
            <div className="px-3 py-2 rounded-lg bg-gray-100 text-gray-600 text-xs font-medium flex items-center justify-center gap-1">
              <Star className="w-3.5 h-3.5" />
              評価済み
            </div>
          )}
          {cast && cast.is_public !== false && showRebookButton && (
            <Link 
              to={`${createPageUrl('Booking')}?cast=${cast.id}`}
              className="flex-1 md:flex-none"
            >
              <Button className="w-full md:w-auto bg-gradient-to-r from-pink-400 to-pink-500 text-white text-sm flex items-center justify-center gap-1">
                <RotateCcw className="w-3.5 h-3.5" />
                再度予約
              </Button>
            </Link>
          )}
          {cast && cast.is_public !== false && (
            <Link to={`${createPageUrl('CastProfile')}?id=${cast.id}`} className="flex-1 md:flex-none">
              <Button variant="outline" className="w-full md:w-auto text-sm flex items-center justify-center gap-1">
                詳細
                <ChevronRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          )}
          {cast && cast.is_public === false && (
            <div className="px-3 py-2 text-xs text-gray-500">
              現在非公開
            </div>
          )}
        </div>
      </div>

      {/* Review Modal */}
      <Dialog open={showReviewModal} onOpenChange={setShowReviewModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Star className="w-5 h-5 text-yellow-500" />
              {cast?.name}さんの評価
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                評価
              </label>
              <div className="flex gap-2 justify-center">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setRating(star)}
                    className="transition-transform hover:scale-110"
                  >
                    <Star
                      className={`w-10 h-10 ${
                        star <= rating
                          ? 'fill-yellow-400 text-yellow-400'
                          : 'text-gray-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                コメント
              </label>
              <Textarea
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="素敵な時間をありがとうございました！"
                rows={4}
                className="resize-none"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setShowReviewModal(false)}
              className="flex-1"
            >
              キャンセル
            </Button>
            <Button
              onClick={handleSubmitReview}
              disabled={submitReviewMutation.isPending}
              className="flex-1 bg-gradient-to-r from-yellow-400 to-yellow-500"
            >
              {submitReviewMutation.isPending ? '送信中...' : '評価を投稿'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}