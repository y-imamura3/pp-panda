import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { Card } from '@/components/ui/card';
import { Star, ThumbsUp, MessageSquare } from 'lucide-react';
import RatingBadge from './RatingBadge';
import { format } from 'date-fns';
import { ja } from 'date-fns/locale';

export default function ReviewsList({ castId, limit = null }) {
  const [expandedReviews, setExpandedReviews] = useState({});

  const { data: reviews = [], isLoading } = useQuery({
    queryKey: ['cast-reviews', castId],
    queryFn: async () => {
      const allReviews = await base44.entities.Review.filter({ cast_id: castId });
      const publicReviews = allReviews
        .filter(r => r.is_public)
        .sort((a, b) => new Date(b.created_date) - new Date(a.created_date));
      
      return limit ? publicReviews.slice(0, limit) : publicReviews;
    },
  });

  const avgRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : 0;

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-24 bg-gray-200 rounded-lg animate-pulse" />
        ))}
      </div>
    );
  }

  if (reviews.length === 0) {
    return (
      <Card className="p-8 text-center">
        <MessageSquare className="w-12 h-12 text-gray-300 mx-auto mb-4" />
        <p className="text-gray-600">レビューはまだありません</p>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Rating Summary */}
      <Card className="p-6 bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-gray-800">評価サマリー</h3>
          <div className="flex items-center gap-2">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`w-5 h-5 ${
                  i < Math.round(avgRating)
                    ? 'fill-amber-400 text-amber-400'
                    : 'text-gray-300'
                }`}
              />
            ))}
          </div>
        </div>
        <p className="text-3xl font-bold text-amber-600">{avgRating}</p>
        <p className="text-sm text-gray-600 mt-1">{reviews.length}件のレビュー</p>
      </Card>

      {/* Reviews List */}
      <AnimatePresence>
        {reviews.map((review, index) => (
          <motion.div
            key={review.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <Card className="p-6 hover:shadow-md transition-shadow">
              <div className="mb-4">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-semibold text-gray-800">
                      {review.user_email?.split('@')[0] || '匿名ユーザー'}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {review.created_date && format(
                        new Date(review.created_date),
                        'yyyy年M月d日',
                        { locale: ja }
                      )}
                    </p>
                  </div>
                  <RatingBadge rating={review.rating} showCount={false} size="md" />
                </div>
              </div>

              {/* Rating Details */}
              {(review.punctuality_rating || review.interaction_quality_rating || review.adherence_rating) && (
                <div className="grid grid-cols-3 gap-3 mb-4 p-3 bg-gray-50 rounded-lg text-sm">
                  {review.punctuality_rating && (
                    <div>
                      <p className="text-gray-600 mb-1">時間厳守</p>
                      <div className="flex gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3 h-3 ${
                              i < review.punctuality_rating
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-gray-300'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                  {review.interaction_quality_rating && (
                    <div>
                      <p className="text-gray-600 mb-1">対応品質</p>
                      <div className="flex gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3 h-3 ${
                              i < review.interaction_quality_rating
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-gray-300'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                  {review.adherence_rating && (
                    <div>
                      <p className="text-gray-600 mb-1">要望への対応</p>
                      <div className="flex gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3 h-3 ${
                              i < review.adherence_rating
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-gray-300'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Review Text */}
              <p className="text-gray-700 leading-relaxed mb-4">
                {expandedReviews[review.id] 
                  ? review.review_text
                  : review.review_text.length > 200
                  ? review.review_text.substring(0, 200) + '...'
                  : review.review_text
                }
              </p>

              {review.review_text.length > 200 && (
                <button
                  onClick={() => setExpandedReviews(prev => ({
                    ...prev,
                    [review.id]: !prev[review.id]
                  }))}
                  className="text-pink-600 hover:text-pink-700 text-sm font-medium"
                >
                  {expandedReviews[review.id] ? '収納' : 'もっと見る'}
                </button>
              )}

              {/* Cast Response */}
              {review.cast_response && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <div className="flex items-center gap-2 mb-2">
                    <MessageSquare className="w-4 h-4 text-pink-500" />
                    <p className="font-semibold text-sm text-pink-600">パンダからのお返事</p>
                  </div>
                  <p className="text-sm text-gray-700 bg-pink-50 p-3 rounded-lg">
                    {review.cast_response}
                  </p>
                </div>
              )}
            </Card>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}