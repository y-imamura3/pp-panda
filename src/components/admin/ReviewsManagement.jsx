import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Search, Eye, EyeOff, Trash2, Edit, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';

const StarRating = ({ rating, size = 'md' }) => {
  const sizeClass = size === 'sm' ? 'w-4 h-4' : 'w-5 h-5';
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          className={`${sizeClass} ${
            star <= rating ? 'text-amber-400' : 'text-gray-600'
          }`}
        >
          ★
        </span>
      ))}
    </div>
  );
};

export default function ReviewsManagement() {
  const [searchQuery, setSearchQuery] = useState('');
  const [editingReview, setEditingReview] = useState(null);
  const [editForm, setEditForm] = useState({ rating: 5, review_text: '', is_public: true });
  const queryClient = useQueryClient();

  const { data: reviews = [] } = useQuery({
    queryKey: ['admin-reviews'],
    queryFn: () => base44.entities.Review.list('-created_date'),
  });

  const { data: casts = [] } = useQuery({
    queryKey: ['admin-casts'],
    queryFn: () => base44.entities.Cast.list(),
  });

  const toggleVisibilityMutation = useMutation({
    mutationFn: ({ reviewId, isPublic }) =>
      base44.entities.Review.update(reviewId, { is_public: !isPublic }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-reviews'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (reviewId) => base44.entities.Review.delete(reviewId),
    onSuccess: () => {
      toast.success('レビューを削除しました');
      queryClient.invalidateQueries({ queryKey: ['admin-reviews'] });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ reviewId, data }) => base44.entities.Review.update(reviewId, data),
    onSuccess: () => {
      toast.success('レビューを更新しました');
      setEditingReview(null);
      queryClient.invalidateQueries({ queryKey: ['admin-reviews'] });
    },
    onError: () => {
      toast.error('レビューの更新に失敗しました');
    },
  });

  const handleEdit = (review) => {
    setEditingReview(review);
    setEditForm({
      rating: review.rating,
      review_text: review.review_text || '',
      is_public: review.is_public,
    });
  };

  const handleUpdate = () => {
    if (!editForm.review_text.trim()) {
      toast.error('レビュー内容を入力してください');
      return;
    }
    updateMutation.mutate({
      reviewId: editingReview.id,
      data: editForm,
    });
  };

  const filteredReviews = reviews.filter((review) => {
    const cast = casts.find((c) => c.id === review.cast_id);
    return (
      cast?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      review.review_text?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  const getCastName = (castId) => {
    const cast = casts.find((c) => c.id === castId);
    return cast?.name || '不明';
  };

  return (
    <div className="space-y-6">
      {/* Header and Search */}
      <div className="space-y-4">
        <h2 className="text-gray-900 font-bold text-2xl">レビュー管理</h2>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            placeholder="キャスト名またはレビュー内容で検索..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-white border-gray-300 text-gray-900 placeholder-gray-400 focus:border-pink-400 focus:ring-pink-400"
          />
        </div>
      </div>

      {/* Reviews List */}
      <div className="space-y-4">
        {filteredReviews.map((review) => (
          <motion.div
            key={review.id}
            className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-gray-900 font-bold text-lg">
                    {getCastName(review.cast_id)}
                  </h3>
                  <StarRating rating={review.rating} />
                </div>
                <p className="text-gray-600 text-sm">
                  投稿者: {review.user_email || '匿名'}
                </p>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-sm font-medium ${
                  review.is_public
                    ? 'bg-green-100 text-green-700'
                    : 'bg-gray-100 text-gray-700'
                }`}
              >
                {review.is_public ? '公開' : '非公開'}
              </span>
            </div>

            {review.review_text && (
              <p className="text-gray-700 mb-4 leading-relaxed">
                {review.review_text}
              </p>
            )}

            {review.skills && review.skills.length > 0 && (
              <div className="mb-4 flex flex-wrap gap-2">
                {review.skills.map((skill, idx) => (
                  <span
                    key={idx}
                    className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm font-medium"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            )}

            <div className="flex gap-2">
              <Button
                onClick={() => handleEdit(review)}
                variant="ghost"
                size="sm"
                className="text-purple-600 hover:bg-purple-50 gap-1"
              >
                <Edit className="w-4 h-4" />
                編集
              </Button>
              <Button
                onClick={() =>
                  toggleVisibilityMutation.mutate({
                    reviewId: review.id,
                    isPublic: review.is_public,
                  })
                }
                variant="ghost"
                size="sm"
                className="text-blue-600 hover:bg-blue-50 gap-1"
              >
                {review.is_public ? (
                  <>
                    <Eye className="w-4 h-4" />
                    非公開にする
                  </>
                ) : (
                  <>
                    <EyeOff className="w-4 h-4" />
                    公開にする
                  </>
                )}
              </Button>
              <Button
                onClick={() => {
                  if (confirm('このレビューを削除してもよろしいですか？')) {
                    deleteMutation.mutate(review.id);
                  }
                }}
                variant="ghost"
                size="sm"
                className="text-red-600 hover:bg-red-50 gap-1"
              >
                <Trash2 className="w-4 h-4" />
                削除
              </Button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Edit Modal */}
      <Dialog open={!!editingReview} onOpenChange={() => setEditingReview(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>レビューを編集</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                評価
              </label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setEditForm({ ...editForm, rating: star })}
                    className="transition-transform hover:scale-110"
                  >
                    <span
                      className={`text-3xl ${
                        star <= editForm.rating ? 'text-amber-400' : 'text-gray-300'
                      }`}
                    >
                      ★
                    </span>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                レビュー内容
              </label>
              <Textarea
                value={editForm.review_text}
                onChange={(e) => setEditForm({ ...editForm, review_text: e.target.value })}
                rows={5}
                className="resize-none"
              />
            </div>
            <div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editForm.is_public}
                  onChange={(e) => setEditForm({ ...editForm, is_public: e.target.checked })}
                  className="w-4 h-4 text-pink-600 rounded focus:ring-pink-500"
                />
                <span className="text-sm font-medium text-gray-700">公開する</span>
              </label>
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setEditingReview(null)}
              className="flex-1"
            >
              キャンセル
            </Button>
            <Button
              onClick={handleUpdate}
              disabled={updateMutation.isPending}
              className="flex-1 bg-gradient-to-r from-purple-500 to-purple-600"
            >
              {updateMutation.isPending ? '更新中...' : '更新'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}