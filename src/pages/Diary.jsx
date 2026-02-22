import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Heart, ArrowLeft, MessageCircle } from 'lucide-react';
import { createPageUrl } from '../utils';

const categoryLabels = {
  today: 'きょうのパンダ',
  warm: 'ほっとする話',
  favorite: '好きなもの',
  beginner: 'はじめての方へ',
};

const categoryColors = {
  today: 'from-yellow-50 to-yellow-100',
  warm: 'from-rose-50 to-rose-100',
  favorite: 'from-blue-50 to-blue-100',
  beginner: 'from-green-50 to-green-100',
};

export default function DiaryPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const diaryId = searchParams.get('id');
  const [userEmail, setUserEmail] = useState(null);

  useEffect(() => {
    base44.auth.me()
      .then(user => user && setUserEmail(user.email))
      .catch(() => {});
  }, []);

  const { data: diaries = [], refetch: refetchDiaries } = useQuery({
    queryKey: ['diaries'],
    queryFn: () => 
      base44.entities.Diary.list('-created_date', 100).then(all =>
        all.filter(d => d.is_published)
      ),
  });

  const { data: allCasts = [] } = useQuery({
    queryKey: ['casts'],
    queryFn: () => base44.entities.Cast.list(),
  });

  const casts = allCasts.filter(cast => cast.is_public !== false);

  const getCastInfo = (castId) => {
    return casts.find(c => c.id === castId);
  };

  // 詳細表示
  if (diaryId) {
    const diary = diaries.find(d => d.id === diaryId);
    const diaryOwner = allCasts.find(c => c.id === diary?.cast_id);
    
    if (!diary || !diaryOwner || diaryOwner.is_public === false) {
      return (
        <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white flex items-center justify-center">
          <div className="text-center px-4">
            <div className="text-6xl mb-4">🐼</div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">この日記は表示できません</h2>
            <p className="text-gray-600 mb-6">このパンダは現在お休み中です</p>
            <Link 
              to={createPageUrl('Diary')} 
              className="inline-block bg-pink-500 text-white px-6 py-3 rounded-full hover:bg-pink-600 transition-all"
            >
              日記一覧に戻る
            </Link>
          </div>
        </div>
      );
    }

    const cast = getCastInfo(diary.cast_id);
    const isLiked = diary.liked_by?.includes(userEmail);

    const handleLike = async () => {
      if (!userEmail) {
        await base44.auth.redirectToLogin(createPageUrl('Diary', `?id=${diaryId}`));
        return;
      }

      const newLikedBy = isLiked 
        ? (diary.liked_by || []).filter(e => e !== userEmail)
        : [...(diary.liked_by || []), userEmail];

      await base44.entities.Diary.update(diary.id, {
        likes_count: newLikedBy.length,
        liked_by: newLikedBy,
      });

      // Refresh the diary list
      refetchDiaries();
    };

    return (
      <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white pb-16">
        <div className="container mx-auto px-3 md:px-4 py-8">
          <motion.button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 text-pink-600 hover:text-pink-700 font-medium mb-8 group"
            whileHover={{ x: -5 }}
          >
            <ArrowLeft className="w-5 h-5" />
            戻る
          </motion.button>

          <motion.div
            className="max-w-3xl mx-auto"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {/* Category & Date */}
            <div className="flex items-center justify-between mb-6">
              <span className="text-sm font-semibold text-gray-700 bg-white px-4 py-2 rounded-full border border-pink-100">
                {categoryLabels[diary.category]}
              </span>
              <span className="text-sm text-gray-500">
                {new Date(diary.created_date).toLocaleDateString('ja-JP', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </span>
            </div>

            {/* Title */}
            <h1 className="text-3xl md:text-5xl font-bold text-gray-900 mb-8 leading-tight">
              {diary.title}
            </h1>

            {/* Image */}
            {diary.image_url && (
              <div className="mb-8 rounded-2xl overflow-hidden h-96">
                <img
                  src={diary.image_url}
                  alt={diary.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            {/* Content */}
            <div className="bg-white rounded-2xl p-8 md:p-12 border border-gray-200 shadow-lg mb-8">
              <p className="text-gray-800 text-lg md:text-xl leading-relaxed whitespace-pre-wrap">
                {diary.content}
              </p>
            </div>

            {/* Cast Info & Actions */}
            <div className="bg-gradient-to-r from-pink-50 to-rose-50 rounded-2xl p-6 md:p-8 border border-pink-100 mb-8">
              {cast && (
                <>
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-pink-300 to-pink-500 flex items-center justify-center text-white text-2xl font-bold">
                      {cast.name?.[0] || 'P'}
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">
                        {cast.name}
                      </h3>
                      {cast.nickname && (
                        <p className="text-sm text-gray-600">
                          {cast.nickname}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <button
                      onClick={handleLike}
                      className="inline-flex items-center gap-2 px-6 py-3 bg-white border-2 border-pink-200 text-pink-600 hover:text-pink-700 hover:border-pink-400 rounded-full font-medium transition-all duration-300"
                    >
                      <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
                      ほっとした ({diary.likes_count})
                    </button>

                    <Link
                      to={`${createPageUrl('CastProfile')}?id=${diary.cast_id}`}
                      className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-pink-500 to-pink-600 text-white rounded-full font-medium hover:shadow-lg transition-all duration-300"
                    >
                      <span>このパンダに会いにいく</span>
                      <MessageCircle className="w-5 h-5" />
                    </Link>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  // 一覧表示
  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white pb-16">
      <div className="container mx-auto px-3 md:px-4 py-8 md:py-16">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-4 mb-12"
        >
          <Link to={createPageUrl('Home')} className="text-pink-600 hover:text-pink-700">
            <ArrowLeft className="w-6 h-6" />
          </Link>
          <div>
            <h1 className="text-3xl md:text-5xl font-bold text-gray-900">パンダ日記</h1>
            <p className="text-gray-600 text-lg mt-2">心ほどける、まるい毎日。</p>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl">
          {diaries.map((diary, index) => {
            const cast = getCastInfo(diary.cast_id);
            if (!cast) return null;
            return (
              <motion.button
                key={diary.id}
                onClick={() => navigate(`${createPageUrl('Diary')}?id=${diary.id}`)}
                className="bg-white rounded-2xl p-6 border border-gray-200 hover:shadow-lg transition-all duration-300 hover:-translate-y-1 text-left"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.05 }}
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-semibold text-gray-700 bg-pink-50 px-3 py-1 rounded-full">
                    {categoryLabels[diary.category]}
                  </span>
                  <span className="text-xs text-gray-500">
                    {new Date(diary.created_date).toLocaleDateString('ja-JP')}
                  </span>
                </div>

                {diary.image_url && (
                  <div className="mb-4 rounded-lg overflow-hidden h-40">
                    <img
                      src={diary.image_url}
                      alt={diary.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                <h3 className="text-lg font-bold text-gray-900 mb-3 line-clamp-2">
                  {diary.title}
                </h3>

                <p className="text-gray-700 text-sm mb-4 line-clamp-2">
                  {diary.content}
                </p>

                {cast && (
                  <div className="flex items-center gap-2 mb-4 pb-4 border-t border-gray-100">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-pink-300 to-pink-400 flex items-center justify-center text-white text-xs font-bold">
                      {cast.name?.[0]}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-gray-800 truncate">
                        {cast.name}
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-2 text-xs text-pink-600">
                  <Heart className="w-3 h-3 fill-current" />
                  <span>ほっとした {diary.likes_count}</span>
                </div>
              </motion.button>
            );
          })}
        </div>

        {diaries.length === 0 && (
          <div className="text-center py-16">
            <p className="text-gray-600 text-lg mb-4">まだ日記がありません</p>
            <Link to={createPageUrl('Home')} className="text-pink-600 hover:text-pink-700 font-medium">
              トップに戻る
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}