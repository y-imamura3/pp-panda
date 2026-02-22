import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Star, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function ReviewSubmissionForm({ castId, bookingId, onSuccess }) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [punctualityRating, setPunctualityRating] = useState(0);
  const [interactionRating, setInteractionRating] = useState(0);
  const [adherenceRating, setAdherenceRating] = useState(0);
  const [error, setError] = useState(null);

  const handleSubmit = async () => {
    if (!rating || !reviewText.trim()) {
      setError('評価とレビューを入力してください');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const user = await base44.auth.me();
      if (!user) {
        throw new Error('ログインが必要です');
      }

      const reviewData = {
        cast_id: castId,
        rating,
        review_text: reviewText.trim(),
        punctuality_rating: punctualityRating || rating,
        interaction_quality_rating: interactionRating || rating,
        adherence_rating: adherenceRating || rating,
        user_email: user.email,
        is_public: true,
      };

      await base44.entities.Review.create(reviewData);
      
      toast.success('レビューを投稿しました');
      setRating(0);
      setReviewText('');
      setPunctualityRating(0);
      setInteractionRating(0);
      setAdherenceRating(0);
      
      if (onSuccess) onSuccess();
    } catch (err) {
      setError(err.message || 'レビューの投稿に失敗しました');
      toast.error(err.message || 'エラーが発生しました');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="p-6 md:p-8 border-2 border-pink-100">
      <h3 className="text-2xl font-bold text-gray-800 mb-6">レビューを投稿</h3>

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3"
        >
          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
          <p className="text-red-700 text-sm">{error}</p>
        </motion.div>
      )}

      <div className="space-y-8">
        {/* Overall Rating */}
        <div>
          <Label className="block mb-4 font-semibold text-gray-800">総合評価 <span className="text-red-500">*</span></Label>
          <div className="flex gap-3">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                onClick={() => setRating(star)}
                className="focus:outline-none transition-transform hover:scale-110"
              >
                <Star
                  className={`w-8 h-8 transition-all ${
                    star <= (hoverRating || rating)
                      ? 'fill-amber-400 text-amber-400'
                      : 'text-gray-300'
                  }`}
                />
              </button>
            ))}
            {rating > 0 && (
              <span className="ml-3 text-lg font-bold text-amber-600">{rating}/5</span>
            )}
          </div>
        </div>

        {/* Detailed Ratings */}
        <div className="grid md:grid-cols-3 gap-6 p-6 bg-gray-50 rounded-xl">
          {[
            { label: '時間厳守', state: punctualityRating, setState: setPunctualityRating },
            { label: '対応品質', state: interactionRating, setState: setInteractionRating },
            { label: '要望への対応', state: adherenceRating, setState: setAdherenceRating },
          ].map(({ label, state, setState }) => (
            <div key={label}>
              <label className="text-sm font-medium text-gray-700 mb-2 block">{label}</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setState(star)}
                    className="focus:outline-none"
                  >
                    <Star
                      className={`w-6 h-6 transition-all ${
                        star <= state
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-gray-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Review Text */}
        <div>
          <Label className="block mb-2 font-semibold text-gray-800">レビュー <span className="text-red-500">*</span></Label>
          <Textarea
            value={reviewText}
            onChange={(e) => setReviewText(e.target.value)}
            placeholder="この子との時間の思い出、雰囲気、良かったところなど、何でも書いてください..."
            rows={5}
            className="resize-none"
          />
          <p className="text-xs text-gray-500 mt-2">最低50文字以上でお願いします</p>
        </div>

        {/* Submit Button */}
        <Button
          onClick={handleSubmit}
          disabled={isSubmitting || !rating || reviewText.trim().length < 50}
          size="lg"
          className="w-full bg-gradient-to-r from-pink-400 to-pink-500 hover:from-pink-500 hover:to-pink-600 text-white"
        >
          {isSubmitting ? 'レビューを投稿中...' : 'レビューを投稿'}
        </Button>
      </div>
    </Card>
  );
}