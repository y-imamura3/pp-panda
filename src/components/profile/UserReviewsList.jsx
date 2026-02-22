import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Star, Calendar, Filter } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';
import { Button } from '@/components/ui/button';
import RatingDisplay from '../cast/RatingDisplay';

export default function UserReviewsList({ userEmail }) {
  const [sortBy, setSortBy] = useState('date');

  const { data: reviews = [], isLoading } = useQuery({
    queryKey: ['user-reviews', userEmail],
    queryFn: () => base44.entities.Review.filter({ user_email: userEmail }),
    enabled: !!userEmail,
  });

  const { data: casts = [] } = useQuery({
    queryKey: ['casts'],
    queryFn: () => base44.entities.Cast.list(),
  });

  const sortedReviews = useMemo(() => {
    const sorted = [...reviews];
    if (sortBy === 'date') {
      return sorted.sort((a, b) => new Date(b.created_date) - new Date(a.created_date));
    }
    if (sortBy === 'rating') {
      return sorted.sort((a, b) => b.rating - a.rating);
    }
    return sorted;
  }, [reviews, sortBy]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="w-12 h-12 border-4 border-pink-200 border-t-pink-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (reviews.length === 0) {
    return (
      <motion.div
        className="bg-white rounded-3xl p-12 text-center shadow-lg"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <Star className="w-16 h-16 text-pink-200 mx-auto mb-4" />
        <h3 className="text-xl font-bold text-gray-800 mb-2">レビューはまだありません</h3>
        <p className="text-gray-600 mb-6">パンダに会った後、レビューを投稿しましょう</p>
        <Link to={createPageUrl('Home') + '#cast'}>
          <Button className="bg-gradient-to-r from-pink-400 to-pink-500">
            パンダを探す
          </Button>
        </Link>
      </motion.div>
    );
  }

  return (
    <div>
      {/* Sort Filter */}
      <div className="mb-6 bg-white rounded-2xl p-4 shadow-md">
        <div className="flex items-center gap-2 mb-3">
          <Filter className="w-5 h-5 text-gray-600" />
          <span className="font-semibold text-gray-700">並び順</span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setSortBy('date')}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
              sortBy === 'date'
                ? 'bg-gradient-to-r from-pink-400 to-pink-500 text-white shadow-md'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            新しい順
          </button>
          <button
            onClick={() => setSortBy('rating')}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
              sortBy === 'rating'
                ? 'bg-gradient-to-r from-pink-400 to-pink-500 text-white shadow-md'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            評価が高い順
          </button>
        </div>
      </div>

      {/* Reviews List */}
      <div className="space-y-4">
        {sortedReviews.map((review, index) => {
          const cast = casts.find(c => c.id === review.cast_id);
          return (
            <motion.div
              key={review.id}
              className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  {cast && cast.is_public !== false ? (
                    <Link 
                      to={`${createPageUrl('CastProfile')}?id=${cast.id}`}
                      className="text-lg font-bold text-gray-800 hover:text-pink-500 transition-colors"
                    >
                      {cast.name}
                    </Link>
                  ) : (
                    <span className="text-lg font-bold text-gray-500">
                      {cast?.name || '不明'}（非公開）
                    </span>
                  )}
                  <div className="flex items-center gap-4 mt-2">
                    <RatingDisplay rating={review.rating} size="sm" />
                    <span className="text-sm text-gray-500 flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {new Date(review.created_date).toLocaleDateString('ja-JP')}
                    </span>
                  </div>
                </div>
              </div>

              {review.review_text && (
                <p className="text-gray-700 leading-relaxed mb-4">{review.review_text}</p>
              )}

              {review.skills && review.skills.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {review.skills.map((skill, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 bg-pink-100 text-pink-700 rounded-full text-xs font-medium"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              )}

              {!review.is_public && (
                <div className="mt-4 text-xs text-gray-500 flex items-center gap-1">
                  🔒 非公開レビュー
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}