import React, { useState, useEffect, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { BarChart3, TrendingUp, Users, Heart, LogOut, ChevronLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import BookingHistoryChart from '../components/analytics/BookingHistoryChart';
import RatingsOverview from '../components/analytics/RatingsOverview';
import FavoritesStats from '../components/analytics/FavoritesStats';
import EarningsCard from '../components/analytics/EarningsCard';
import KeyMetrics from '../components/analytics/KeyMetrics';

export default function CastAnalytics() {
  const [user, setUser] = useState(null);
  const [castInfo, setCastInfo] = useState(null);

  useEffect(() => {
    base44.auth.me().then(u => {
      setUser(u);
      base44.auth.redirectToLogin();
    }).catch(() => {
      base44.auth.redirectToLogin();
    });
  }, []);

  const { data: bookings = [] } = useQuery({
    queryKey: ['cast-bookings', castInfo?.id],
    queryFn: () => base44.entities.Booking.filter({ cast_id: castInfo?.id }),
    enabled: !!castInfo?.id,
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ['cast-reviews', castInfo?.id],
    queryFn: () => base44.entities.Review.filter({ cast_id: castInfo?.id }),
    enabled: !!castInfo?.id,
  });

  const { data: favorites = [] } = useQuery({
    queryKey: ['cast-favorites', castInfo?.id],
    queryFn: () => base44.entities.Favorite.filter({ cast_id: castInfo?.id }),
    enabled: !!castInfo?.id,
  });

  const { data: payments = [] } = useQuery({
    queryKey: ['cast-payments', castInfo?.id],
    queryFn: async () => {
      if (!castInfo?.id) return [];
      const allBookings = await base44.entities.Booking.filter({ cast_id: castInfo?.id });
      const bookingIds = allBookings.map(b => b.id);
      if (bookingIds.length === 0) return [];
      const allPayments = await base44.entities.Payment.list();
      return allPayments.filter(p => bookingIds.includes(p.booking_id));
    },
    enabled: !!castInfo?.id,
  });

  // Fetch current user's cast info
  useEffect(() => {
    if (!user?.email) return;
    base44.entities.Cast.list().then(casts => {
      // In a real scenario, cast would have owner_email field
      // For now, we'll assume the first cast or allow selection
      if (casts.length > 0) {
        setCastInfo(casts[0]);
      }
    });
  }, [user]);

  const metrics = useMemo(() => {
    const totalEarnings = payments
      .filter(p => p.status === 'succeeded')
      .reduce((sum, p) => sum + (p.amount || 0), 0);

    const completedBookings = bookings.filter(b => b.status === 'completed').length;
    const averageRating = reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + (r.rating || 0), 0) / reviews.length).toFixed(1)
      : 0;

    return {
      totalEarnings,
      completedBookings,
      totalBookings: bookings.length,
      averageRating,
      totalFavorites: favorites.length,
      totalReviews: reviews.length,
    };
  }, [bookings, reviews, favorites, payments]);

  if (!castInfo) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-900 to-black flex items-center justify-center">
        <div className="text-center">
          <p className="text-white text-lg mb-4">読み込み中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-800 to-black">
      {/* Header */}
      <div className="bg-black/50 border-b border-gray-700 sticky top-0 z-10 backdrop-blur-md">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link
                to={createPageUrl('Home')}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </Link>
              <div>
                <h1 className="text-white font-bold text-xl">{castInfo.name} - アナリティクス</h1>
                <p className="text-gray-400 text-sm">{castInfo.nickname}</p>
              </div>
            </div>
            <button
              onClick={() => base44.auth.logout()}
              className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-7xl mx-auto">
          {/* Key Metrics */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="mb-12"
          >
            <KeyMetrics metrics={metrics} />
          </motion.div>

          {/* Main Charts Grid */}
          <div className="grid lg:grid-cols-2 gap-8 mb-12">
            {/* Booking History */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.1 }}
            >
              <BookingHistoryChart bookings={bookings} />
            </motion.div>

            {/* Earnings */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.2 }}
            >
              <EarningsCard payments={payments} />
            </motion.div>
          </div>

          {/* Secondary Stats */}
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Ratings */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.3 }}
            >
              <RatingsOverview reviews={reviews} />
            </motion.div>

            {/* Favorites */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.4 }}
            >
              <FavoritesStats favorites={favorites} />
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}