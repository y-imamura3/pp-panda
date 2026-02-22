import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Star, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';

export default function ReviewForm({ castId, castName, onSuccess }) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [user, setUser] = useState(null);

  const queryClient = useQueryClient();

  React.useEffect(() => {
    base44.auth.me().then(u => setUser(u)).catch(() => {});
  }, []);

  const [punctualityRating, setPunctualityRating] = useState(0);
  const [interactionQualityRating, setInteractionQualityRating] = useState(0);
  const [adherenceRating, setAdherenceRating] = useState(0);

  const skillOptions = [
    '傾聴力',
    '優しさ',
    '明るさ',
    '癒し',
    '会話力',
    '気配り',
    '笑顔',
    '安心感',
    '包容力',
    '心地よさ'
  ];

  const createReviewMutation = useMutation({
    mutationFn: async (reviewData) => {
      return await base44.entities.Review.create(reviewData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews', castId] });
      toast.success('レビューを投稿しました！');
      setRating(0);
      setReviewText('');
      setSelectedSkills([]);
      setPunctualityRating(0);
      setInteractionQualityRating(0);
      setAdherenceRating(0);
      if (onSuccess) onSuccess();
    },
    onError: (error) => {
      toast.error('レビューの投稿に失敗しました: ' + error.message);
    }
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!user) {
      toast.error('レビューを投稿するにはログインが必要です');
      return;
    }

    if (rating === 0) {
      toast.error('評価を選択してください');
      return;
    }

    await createReviewMutation.mutate({
      cast_id: castId,
      rating: rating,
      review_text: reviewText.trim() || undefined,
      punctuality_rating: punctualityRating || undefined,
      interaction_quality_rating: interactionQualityRating || undefined,
      adherence_rating: adherenceRating || undefined,
      skills: selectedSkills.length > 0 ? selectedSkills : undefined,
      user_email: user.email,
      is_public: true,
    });
  };

  const toggleSkill = (skill) => {
    setSelectedSkills(prev => 
      prev.includes(skill) 
        ? prev.filter(s => s !== skill)
        : [...prev, skill]
    );
  };

  if (!user) {
    return (
      <div className="bg-gradient-to-br from-pink-50 to-white rounded-3xl p-8 border border-pink-200 text-center">
        <p className="text-gray-600">レビューを投稿するにはログインが必要です</p>
      </div>
    );
  }

  return (
    <motion.div
      className="bg-gradient-to-br from-white to-pink-50 rounded-3xl p-6 md:p-10 border-2 border-pink-200 shadow-lg shadow-pink-100/30"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
    >
      <div className="flex items-center gap-2 mb-6">
        <Star className="w-6 h-6 text-pink-500 fill-pink-500" />
        <h3 className="text-2xl font-bold text-gray-800">レビューを書く</h3>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Rating */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            {castName}との時間はどうでしたか？
          </label>
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                className="transition-transform hover:scale-110"
              >
                <Star
                  className={`w-10 h-10 transition-colors ${
                    star <= (hoverRating || rating)
                      ? 'text-yellow-400 fill-yellow-400'
                      : 'text-gray-300'
                  }`}
                />
              </button>
            ))}
            {rating > 0 && (
              <span className="ml-3 text-2xl font-bold text-gray-800">{rating}.0</span>
            )}
          </div>
        </div>

        {/* Review Text */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            感想を聞かせてください（任意）
          </label>
          <Textarea
            value={reviewText}
            onChange={(e) => setReviewText(e.target.value)}
            placeholder="どんな時間を過ごしましたか？素敵だったポイントを教えてください..."
            rows={5}
            className="resize-none"
          />
        </div>

        {/* Aspect Ratings */}
        <div className="space-y-4 bg-blue-50 rounded-xl p-4 border border-blue-200">
          <p className="text-sm font-semibold text-gray-700">サービスの詳しい評価（任意）</p>
          
          {[
            { label: '時間厳守', state: punctualityRating, setState: setPunctualityRating },
            { label: '対応品質', state: interactionQualityRating, setState: setInteractionQualityRating },
            { label: '要望への対応', state: adherenceRating, setState: setAdherenceRating },
          ].map(({ label, state, setState }) => (
            <div key={label}>
              <label className="text-xs text-gray-600 mb-1.5 block">{label}</label>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setState(state === star ? 0 : star)}
                    className="transition-transform hover:scale-110"
                  >
                    <Star
                      className={`w-6 h-6 transition-colors ${
                        star <= state
                          ? 'text-yellow-400 fill-yellow-400'
                          : 'text-gray-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Skills */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            特に良かったポイント（複数選択可）
          </label>
          <div className="flex flex-wrap gap-2">
            {skillOptions.map((skill) => (
              <button
                key={skill}
                type="button"
                onClick={() => toggleSkill(skill)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  selectedSkills.includes(skill)
                    ? 'bg-gradient-to-r from-pink-400 to-pink-500 text-white shadow-md'
                    : 'bg-white text-gray-700 border border-pink-200 hover:border-pink-300'
                }`}
              >
                {selectedSkills.includes(skill) && '✓ '}
                {skill}
              </button>
            ))}
          </div>
        </div>

        {/* Submit Button */}
        <Button
          type="submit"
          disabled={rating === 0 || createReviewMutation.isPending}
          className="w-full bg-gradient-to-r from-pink-400 to-pink-500 hover:from-pink-500 hover:to-pink-600 text-white py-6 text-lg font-medium shadow-lg shadow-pink-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {createReviewMutation.isPending ? (
            '投稿中...'
          ) : (
            <>
              <Send className="w-5 h-5 mr-2" />
              レビューを投稿
            </>
          )}
        </Button>
      </form>

      <p className="text-xs text-gray-500 mt-4 text-center">
        投稿されたレビューは公開され、他のユーザーが閲覧できます
      </p>
    </motion.div>
  );
}