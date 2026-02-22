import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Star, Award } from 'lucide-react';
import { format } from 'date-fns';
import { ja } from 'date-fns/locale';

export default function TopReviewsSection({ castId, castName }) {
  const { data: reviews = [], isLoading } = useQuery({
    queryKey: ['castTopReviews', castId],
    queryFn: async () => {
      const allReviews = await base44.entities.Review.list();
      return allReviews
        .filter(r => r.cast_id === castId && r.is_public)
        .sort((a, b) => {
          // Featured reviews first, then by rating desc, then by date desc
          if (a.is_featured !== b.is_featured) {
            return (b.is_featured ? 1 : 0) - (a.is_featured ? 1 : 0);
          }
          if (a.rating !== b.rating) {
            return b.rating - a.rating;
          }
          return new Date(b.created_date) - new Date(a.created_date);
        })
        .slice(0, 3);
    },
  });

  if (isLoading || reviews.length === 0) {
    return null;
  }

  return (
    <motion.div
      className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-3xl p-6 md:p-10 border-2 border-yellow-200 mb-12"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
    >
      <div className="flex items-center gap-3 mb-8">
        <Award className="w-7 h-7 text-yellow-500" />
        <h2 className="text-2xl font-bold text-gray-800">⭐ トップレビュー</h2>
      </div>

      <div className="space-y-4">
        {reviews.map((review, idx) => (
          <motion.div
            key={review.id}
            className="bg-white rounded-2xl p-6 border border-yellow-200 hover:shadow-lg transition-all"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
          >
            {review.is_featured && (
              <div className="flex items-center gap-1.5 mb-3">
                <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                <span className="text-xs font-bold text-yellow-700 uppercase">注目レビュー</span>
              </div>
            )}

            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="flex gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < review.rating
                          ? 'text-yellow-400 fill-yellow-400'
                          : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
                <span className="font-bold text-gray-800">{review.rating}.0</span>
              </div>
              <p className="text-xs text-gray-500">
                {format(new Date(review.created_date), 'yyyy年M月d日', { locale: ja })}
              </p>
            </div>

            {/* Aspect Ratings */}
            {(review.punctuality_rating || review.interaction_quality_rating || review.adherence_rating) && (
              <div className="mb-3 p-3 bg-gray-50 rounded-lg border border-gray-200 text-xs space-y-1">
                {review.punctuality_rating && (
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">時間厳守:</span>
                    <div className="flex gap-0.5">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className={`w-3 h-3 ${i < review.punctuality_rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} />
                      ))}
                    </div>
                  </div>
                )}
                {review.interaction_quality_rating && (
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">対応品質:</span>
                    <div className="flex gap-0.5">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className={`w-3 h-3 ${i < review.interaction_quality_rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} />
                      ))}
                    </div>
                  </div>
                )}
                {review.adherence_rating && (
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">要望への対応:</span>
                    <div className="flex gap-0.5">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className={`w-3 h-3 ${i < review.adherence_rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {review.review_text && (
              <p className="text-gray-700 mb-3 leading-relaxed italic">"{review.review_text}"</p>
            )}

            {review.skills?.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-3">
                {review.skills.map((skill) => (
                  <span key={skill} className="bg-pink-100 text-pink-700 px-2.5 py-1 rounded-full text-xs font-medium">
                    {skill}
                  </span>
                ))}
              </div>
            )}

            {review.cast_response && review.response_visibility === 'public' && (
              <div className="mt-4 pt-4 border-t border-gray-200">
                <p className="text-xs font-semibold text-green-700 mb-2">💬 {castName}からのお返事</p>
                <p className="text-sm text-gray-700 italic">{review.cast_response}</p>
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}