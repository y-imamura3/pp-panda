import React from 'react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Heart, ArrowRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '../../utils';

const categoryLabels = {
  today: 'きょうのパンダ',
  warm: 'ほっとする話',
  favorite: '好きなもの',
  beginner: 'はじめての方へ',
};

const categoryColors = {
  today: 'bg-yellow-50 border-yellow-100',
  warm: 'bg-rose-50 border-rose-100',
  favorite: 'bg-blue-50 border-blue-100',
  beginner: 'bg-green-50 border-green-100',
};

export default function DiarySection() {
  const navigate = useNavigate();
  
  const { data: diaries = [] } = useQuery({
    queryKey: ['diaries-home'],
    queryFn: async () => {
      const all = await base44.entities.Diary.list('-created_date', 100);
      return all.filter(d => d.is_published).slice(0, 6);
    },
  });

  const { data: casts = [] } = useQuery({
    queryKey: ['casts'],
    queryFn: () => base44.entities.Cast.list(),
  });

  const getCastInfo = (castId) => {
    return casts.find(c => c.id === castId);
  };

  if (diaries.length === 0) return null;

  return (
    <section id="diary" className="py-16 md:py-24 bg-gradient-to-b from-white to-pink-50/30">
      <div className="container mx-auto px-3 md:px-4">
        <motion.div 
          className="text-center mb-12 md:mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2 className="text-2xl md:text-5xl font-bold text-gray-900 mb-2">
            パンダ日記
          </h2>
          <p className="text-gray-600 text-base md:text-lg font-light">
            心ほどける、まるい毎日。
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 max-w-6xl mx-auto">
          {diaries.map((diary, index) => {
            const cast = getCastInfo(diary.cast_id);
            return (
              <motion.button
                key={diary.id}
                onClick={() => navigate(`${createPageUrl('Diary')}?id=${diary.id}`)}
                className="bg-white rounded-2xl p-6 border border-gray-200 hover:shadow-lg transition-all duration-300 hover:-translate-y-1 text-left"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                {/* Category Tag */}
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs md:text-sm font-semibold text-gray-700 bg-pink-50 px-3 py-1 rounded-full">
                    {categoryLabels[diary.category]}
                  </span>
                  <span className="text-xs text-gray-500">
                    {new Date(diary.created_date).toLocaleDateString('ja-JP')}
                  </span>
                </div>

                {/* Image */}
                {diary.image_url && (
                  <div className="mb-4 rounded-lg overflow-hidden h-40">
                    <img 
                      src={diary.image_url} 
                      alt={diary.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                {/* Title */}
                <h3 className="text-lg font-bold text-gray-900 mb-3 line-clamp-2">
                  {diary.title}
                </h3>

                {/* Preview */}
                <p className="text-gray-700 text-sm mb-4 line-clamp-2 leading-relaxed">
                  {diary.content}
                </p>

                {/* Cast Info */}
                {cast && (
                  <div className="flex items-center gap-2 mb-4 pb-4 border-t border-gray-100">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-pink-300 to-pink-400 flex items-center justify-center text-white text-xs font-bold">
                      {cast.name?.[0] || 'P'}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-gray-800 truncate">
                        {cast.name}
                      </p>
                    </div>
                  </div>
                )}

                {/* Likes */}
                <div className="flex items-center gap-2 text-xs text-pink-600">
                  <Heart className="w-3 h-3 fill-current" />
                  <span>ほっとした {diary.likes_count}</span>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* View All Link */}
        <motion.div 
          className="text-center mt-8 md:mt-12"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
        >
          <Link 
            to={createPageUrl('Diary')}
            className="inline-flex items-center gap-2 px-6 py-3 bg-white border-2 border-pink-200 text-pink-600 hover:text-pink-700 hover:border-pink-400 rounded-full font-medium transition-all duration-300 hover:shadow-lg"
          >
            すべての日記を見る
            <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}