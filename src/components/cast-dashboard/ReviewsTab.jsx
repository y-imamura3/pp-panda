import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Star, MessageSquare, Check, X } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { ja } from 'date-fns/locale';

export default function ReviewsTab({ castId }) {
  const [respondingId, setRespondingId] = useState(null);
  const [responseText, setResponseText] = useState('');
  const [responseVisibility, setResponseVisibility] = useState('public');
  const queryClient = useQueryClient();

  const { data: reviews = [], isLoading } = useQuery({
    queryKey: ['castAllReviews', castId],
    queryFn: async () => {
      const allReviews = await base44.entities.Review.list();
      return allReviews
        .filter(r => r.cast_id === castId)
        .sort((a, b) => new Date(b.created_date) - new Date(a.created_date));
    },
  });

  const responseCreateMutation = useMutation({
    mutationFn: ({ reviewId, data }) => base44.entities.Review.update(reviewId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['castAllReviews'] });
      toast.success('返信を投稿しました');
      setRespondingId(null);
      setResponseText('');
      setResponseVisibility('public');
    },
    onError: () => toast.error('返信の投稿に失敗しました'),
  });

  const featureMutation = useMutation({
    mutationFn: ({ reviewId, isFeatured }) => 
      base44.entities.Review.update(reviewId, { is_featured: isFeatured }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['castAllReviews'] });
      toast.success('トップレビューを更新しました');
    },
  });

  const handleSubmitResponse = (reviewId) => {
    if (!responseText.trim()) {
      toast.error('返信を入力してください');
      return;
    }

    responseCreateMutation.mutate({
      reviewId,
      data: {
        cast_response: responseText,
        response_visibility: responseVisibility,
      },
    });
  };

  const stats = useMemo(() => {
    const ratings = reviews.map(r => r.rating);
    const avgRating = ratings.length > 0 
      ? (ratings.reduce((a, b) => a + b) / ratings.length).toFixed(2)
      : 0;

    return {
      total: reviews.length,
      avgRating,
      responded: reviews.filter(r => r.cast_response).length,
      featured: reviews.filter(r => r.is_featured).length,
    };
  }, [reviews]);

  if (isLoading) {
    return <div className="text-center py-8 text-gray-600">読み込み中...</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <div>
        <h1 className="text-3xl font-bold text-gray-800 mb-2">レビュー管理</h1>
        <p className="text-gray-600">顧客からのレビューを確認・返信できます</p>
      </div>

      {/* Stats */}
      <div className="grid md:grid-cols-4 gap-4">
        {[
          { label: '総レビュー数', value: stats.total, color: 'from-blue-400 to-blue-500' },
          { label: '平均評価', value: `${stats.avgRating}⭐`, color: 'from-yellow-400 to-yellow-500' },
          { label: '返信済み', value: stats.responded, color: 'from-green-400 to-green-500' },
          { label: 'トップレビュー', value: stats.featured, color: 'from-purple-400 to-purple-500' },
        ].map((stat) => (
          <Card key={stat.label} className={`p-6 border-0 bg-gradient-to-br ${stat.color} text-white`}>
            <p className="text-sm opacity-90 mb-1">{stat.label}</p>
            <p className="text-3xl font-bold">{stat.value}</p>
          </Card>
        ))}
      </div>

      {/* Reviews List */}
      <div className="space-y-4">
        {reviews.length === 0 ? (
          <Card className="p-12 text-center border-pink-100">
            <Star className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600">レビューがまだありません</p>
          </Card>
        ) : (
          reviews.map((review, idx) => (
            <motion.div
              key={review.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
            >
              <Card className={`p-6 border-pink-100 hover:shadow-md transition-all ${
                review.is_featured ? 'border-2 border-yellow-400 bg-yellow-50' : ''
              }`}>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="flex">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`w-4 h-4 ${
                              star <= review.rating
                                ? 'text-yellow-400 fill-yellow-400'
                                : 'text-gray-300'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="font-bold text-gray-800">{review.rating}.0</span>
                    </div>
                    <p className="text-xs text-gray-600">
                      {review.user_email} • {format(new Date(review.created_date), 'yyyy/M/d HH:mm', { locale: ja })}
                    </p>
                  </div>
                  <Button
                    onClick={() => featureMutation.mutate({
                      reviewId: review.id,
                      isFeatured: !review.is_featured
                    })}
                    variant={review.is_featured ? 'default' : 'outline'}
                    size="sm"
                    className="gap-1"
                  >
                    ⭐ {review.is_featured ? 'トップ中' : 'トップに'}
                  </Button>
                </div>

                {/* Aspect Ratings */}
                {(review.punctuality_rating || review.interaction_quality_rating || review.adherence_rating) && (
                  <div className="mb-4 p-3 bg-gray-50 rounded-lg border border-gray-200 text-sm space-y-1">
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

                {/* Review Text */}
                {review.review_text && (
                  <p className="text-gray-700 mb-3 leading-relaxed">{review.review_text}</p>
                )}

                {/* Skills */}
                {review.skills?.length > 0 && (
                  <div className="mb-3 flex flex-wrap gap-1">
                    {review.skills.map((skill) => (
                      <span key={skill} className="bg-pink-100 text-pink-700 px-2 py-1 rounded text-xs font-medium">
                        {skill}
                      </span>
                    ))}
                  </div>
                )}

                {/* Cast Response */}
                {review.cast_response ? (
                  <div className={`mt-4 p-4 rounded-lg border-l-4 ${
                    review.response_visibility === 'public'
                      ? 'bg-green-50 border-green-400'
                      : 'bg-gray-50 border-gray-400'
                  }`}>
                    <p className="text-xs font-semibold text-gray-600 mb-1">
                      あなたの返信 {review.response_visibility === 'public' ? '（公開）' : '（非公開）'}
                    </p>
                    <p className="text-gray-700 text-sm">{review.cast_response}</p>
                  </div>
                ) : (
                  <div className="mt-4">
                    {respondingId === review.id ? (
                      <motion.div
                        className="space-y-3 p-4 bg-blue-50 rounded-lg border border-blue-200"
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                      >
                        <Textarea
                          value={responseText}
                          onChange={(e) => setResponseText(e.target.value)}
                          placeholder="顧客への返信を入力してください..."
                          rows={3}
                          className="bg-white"
                        />
                        <div className="flex gap-2 items-center">
                          <div className="flex-1 flex gap-2">
                            <label className="flex items-center gap-2 text-xs text-gray-600">
                              <input
                                type="radio"
                                checked={responseVisibility === 'public'}
                                onChange={() => setResponseVisibility('public')}
                                className="w-3 h-3"
                              />
                              公開返信
                            </label>
                            <label className="flex items-center gap-2 text-xs text-gray-600">
                              <input
                                type="radio"
                                checked={responseVisibility === 'private'}
                                onChange={() => setResponseVisibility('private')}
                                className="w-3 h-3"
                              />
                              非公開返信
                            </label>
                          </div>
                          <Button
                            onClick={() => handleSubmitResponse(review.id)}
                            disabled={responseCreateMutation.isPending}
                            size="sm"
                            className="bg-green-600 hover:bg-green-700"
                          >
                            <Check className="w-4 h-4 mr-1" />
                            送信
                          </Button>
                          <Button
                            onClick={() => {
                              setRespondingId(null);
                              setResponseText('');
                            }}
                            variant="outline"
                            size="sm"
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      </motion.div>
                    ) : (
                      <Button
                        onClick={() => setRespondingId(review.id)}
                        variant="outline"
                        size="sm"
                        className="gap-1 text-pink-600 border-pink-300 hover:bg-pink-50"
                      >
                        <MessageSquare className="w-4 h-4" />
                        返信する
                      </Button>
                    )}
                  </div>
                )}
              </Card>
            </motion.div>
          ))
        )}
      </div>
    </motion.div>
  );
}