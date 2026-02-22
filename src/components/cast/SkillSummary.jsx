import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

export default function SkillSummary({ castId, castName }) {
  const [skillSummary, setSkillSummary] = useState(null);
  const [loading, setLoading] = useState(false);

  const { data: reviews = [] } = useQuery({
    queryKey: ['reviews', castId],
    queryFn: async () => {
      return await base44.entities.Review.filter({ cast_id: castId });
    },
  });

  useEffect(() => {
    const generateSummary = async () => {
      if (reviews.length === 0) return;

      setLoading(true);
      try {
        const skillsList = reviews
          .filter(r => r.skills && r.skills.length > 0)
          .flatMap(r => r.skills);

        const prompt = `
          ${castName}についてのレビューから抽出されたスキル:
          ${skillsList.join(', ')}

          これらのスキルから、${castName}のサービス品質を簡潔に（50文字以内）日本語で要約してください。
          ポジティブな観点から、おすすめポイントを含めてください。
        `;

        const result = await base44.integrations.Core.InvokeLLM({
          prompt,
        });

        setSkillSummary(result);
      } finally {
        setLoading(false);
      }
    };

    generateSummary();
  }, [reviews, castId, castName]);

  if (reviews.length === 0 || !skillSummary) {
    return null;
  }

  return (
    <motion.div
      className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl p-6 border border-amber-200"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
    >
      <div className="flex items-start gap-3">
        <span className="text-2xl">✨</span>
        <div className="flex-1">
          <h4 className="text-sm font-bold text-amber-900 mb-2">AI推奨ポイント</h4>
          {loading ? (
            <div className="flex items-center gap-2 text-amber-700">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span className="text-sm">分析中...</span>
            </div>
          ) : (
            <p className="text-sm text-amber-800">{skillSummary}</p>
          )}
        </div>
      </div>
    </motion.div>
  );
}