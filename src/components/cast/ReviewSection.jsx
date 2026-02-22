import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Star, MessageSquare, ThumbsUp } from 'lucide-react';

export default function ReviewSection({ castId }) {
  const { data: reviews = [] } = useQuery({
    queryKey: ['reviews', castId],
    queryFn: async () => {
      const allReviews = await base44.entities.Review.filter({
        cast_id: castId,
        is_public: true
      });
      return allReviews.sort((a, b) => new Date(b.created_date) - new Date(a.created_date));
    },
  });

  const avgRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : 0;

  if (reviews.length === 0) {
    return (
      <motion.div
        className="bg-white rounded-3xl p-12 text-center shadow-lg mb-12"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <Star className="w-16 h-16 text-pink-200 mx-auto mb-4" />
        <h3 className="text-xl font-bold text-gray-800 mb-2 italic">まだレビューがありません</h3>
        <p className="text-pink-500">ゆっくり、増えていきます。</p>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="bg-gradient-to-br from-white to-pink-50 rounded-3xl p-6 md:p-10 border border-pink-100 shadow-lg shadow-pink-100/30"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
    >
      <div className="flex items-center gap-2 mb-6">
        <MessageSquare className="w-6 h-6 text-pink-500" />
        <h3 className="text-2xl font-bold text-gray-800">クライアントの声</h3>
      </div>
      
      <div className="bg-white rounded-2xl p-4 md:p-6 mb-8 border border-pink-100/50">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <p className="text-xs text-gray-500 mb-1 uppercase tracking-wider">総合評価</p>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-5 h-5 ${
                      i < Math.round(avgRating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'
                    }`}
                  />
                ))}
              </div>
              <span className="text-3xl font-bold text-gray-800">{avgRating}</span>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-500 mb-1 uppercase tracking-wider">レビュー数</p>
            <p className="text-2xl font-bold text-gray-800">{reviews.length}件</p>
          </div>
        </div>
      </div>

      <div className="space-y-3 md:space-y-4">
        {reviews.map((review, idx) => (
          <motion.div
            key={review.id}
            className="bg-white rounded-2xl p-4 md:p-6 border border-pink-100/40 hover:shadow-md transition-shadow"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: idx * 0.1 }}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm font-semibold text-gray-800">{review.rating}.0</span>
              </div>
              <span className="text-xs text-gray-400 bg-gray-50 px-2 py-1 rounded">
                {new Date(review.created_date).toLocaleDateString('ja-JP')}
              </span>
            </div>
            {review.review_text && (
              <p className="text-gray-700 text-sm leading-relaxed mb-3 italic">{review.review_text}</p>
            )}
            {review.skills && review.skills.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {review.skills.map((skill, i) => (
                  <span key={i} className="bg-gradient-to-r from-pink-100 to-purple-100 text-pink-800 px-2.5 py-1 rounded-full text-xs font-medium border border-pink-200">
                    ✦ {skill}
                  </span>
                ))}
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}