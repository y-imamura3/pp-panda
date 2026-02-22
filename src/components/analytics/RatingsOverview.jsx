import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Star } from 'lucide-react';

export default function RatingsOverview({ reviews }) {
  const ratingStats = useMemo(() => {
    if (reviews.length === 0) {
      return {
        average: 0,
        distribution: [],
        total: 0,
        distribution_data: [
          { rating: '⭐⭐⭐⭐⭐', count: 0 },
          { rating: '⭐⭐⭐⭐', count: 0 },
          { rating: '⭐⭐⭐', count: 0 },
          { rating: '⭐⭐', count: 0 },
          { rating: '⭐', count: 0 },
        ],
      };
    }

    const sum = reviews.reduce((acc, r) => acc + (r.rating || 0), 0);
    const average = (sum / reviews.length).toFixed(1);

    const distribution = {
      5: 0,
      4: 0,
      3: 0,
      2: 0,
      1: 0,
    };

    reviews.forEach(r => {
      distribution[r.rating] = (distribution[r.rating] || 0) + 1;
    });

    const distribution_data = [
      { rating: '⭐⭐⭐⭐⭐', count: distribution[5] },
      { rating: '⭐⭐⭐⭐', count: distribution[4] },
      { rating: '⭐⭐⭐', count: distribution[3] },
      { rating: '⭐⭐', count: distribution[2] },
      { rating: '⭐', count: distribution[1] },
    ];

    return {
      average,
      distribution,
      total: reviews.length,
      distribution_data,
    };
  }, [reviews]);

  return (
    <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-8 border border-gray-700 shadow-xl">
      <div className="flex items-center gap-3 mb-8">
        <Star className="w-6 h-6 text-yellow-400" />
        <h3 className="text-xl font-bold text-white">評価・レビュー</h3>
      </div>

      <div className="space-y-6">
        {/* Average Rating */}
        <div className="bg-black/30 rounded-lg p-6 text-center">
          <p className="text-gray-400 mb-2">平均評価</p>
          <div className="flex items-center justify-center gap-3">
            <span className="text-5xl font-bold text-yellow-400">{ratingStats.average}</span>
            <div className="text-2xl">⭐</div>
          </div>
          <p className="text-gray-400 text-sm mt-2">({ratingStats.total}件のレビュー)</p>
        </div>

        {/* Rating Distribution */}
        {ratingStats.total > 0 && (
          <div>
            <p className="text-gray-400 text-sm mb-4">評価分布</p>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart
                data={ratingStats.distribution_data}
                layout="vertical"
                margin={{ top: 5, right: 30, left: 80, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis type="number" stroke="#9ca3af" />
                <YAxis dataKey="rating" type="category" stroke="#9ca3af" width={75} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                  labelStyle={{ color: '#fff' }}
                />
                <Bar dataKey="count" fill="#fbbf24" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Latest Reviews Preview */}
        {reviews.length > 0 && (
          <div className="pt-4 border-t border-gray-700">
            <p className="text-gray-400 text-sm mb-3">最新レビュー</p>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {reviews
                .sort((a, b) => new Date(b.created_date) - new Date(a.created_date))
                .slice(0, 3)
                .map((review, idx) => (
                  <div key={idx} className="bg-black/20 rounded p-3 text-sm">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-yellow-400">{'⭐'.repeat(review.rating)}</span>
                      <span className="text-gray-500 text-xs">
                        {new Date(review.created_date).toLocaleDateString('ja-JP')}
                      </span>
                    </div>
                    {review.review_text && <p className="text-gray-300 text-xs line-clamp-2">{review.review_text}</p>}
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}