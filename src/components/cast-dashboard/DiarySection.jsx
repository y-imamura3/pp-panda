import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { BookOpen, Plus, Edit2, Trash2, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import DiaryEditor from './DiaryEditor';

const categoryLabels = {
  today: 'きょうのパンダ',
  warm: 'ほっとする話',
  favorite: '好きなもの',
  beginner: 'はじめての方へ',
};

const categoryEmojis = {
  today: '☀️',
  warm: '🌟',
  favorite: '💖',
  beginner: '🎋',
};

export default function DiarySection({ cast }) {
  const [showEditor, setShowEditor] = useState(false);
  const [selectedDiary, setSelectedDiary] = useState(null);
  const queryClient = useQueryClient();

  const { data: diaries = [] } = useQuery({
    queryKey: ['castDiaries', cast.id],
    queryFn: async () => {
      const all = await base44.entities.Diary.list('-created_date');
      return all.filter(d => d.cast_id === cast.id);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (diaryId) => base44.entities.Diary.delete(diaryId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['castDiaries', cast.id] });
    },
  });

  const togglePublishMutation = useMutation({
    mutationFn: (diary) =>
      base44.entities.Diary.update(diary.id, {
        is_published: !diary.is_published,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['castDiaries', cast.id] });
    },
  });

  const handleDelete = (diaryId) => {
    if (confirm('この日記を削除してもよろしいですか？')) {
      deleteMutation.mutate(diaryId);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-300 to-orange-400 flex items-center justify-center text-white text-lg">
            📖
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-800">パンダ日記</h1>
            <p className="text-gray-600 text-sm">心ほどける、まるい毎日。</p>
          </div>
        </div>
        <Button
          onClick={() => {
            setSelectedDiary(null);
            setShowEditor(true);
          }}
          className="gap-2 bg-gradient-to-r from-orange-400 to-orange-500 hover:from-orange-500 hover:to-orange-600 text-white"
        >
          <Plus className="w-5 h-5" />
          新しい日記を書く
        </Button>
      </div>

      {/* Editor Modal */}
      {showEditor && (
        <DiaryEditor
          diary={selectedDiary}
          cast={cast}
          onClose={() => setShowEditor(false)}
          onSuccess={() => {
            setShowEditor(false);
            queryClient.invalidateQueries({ queryKey: ['castDiaries', cast.id] });
          }}
        />
      )}

      {/* Diaries List */}
      <div className="grid gap-4">
        {diaries.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-16 bg-gradient-to-br from-orange-50 to-pink-50 rounded-2xl border-2 border-dashed border-orange-100"
          >
            <div className="text-4xl mb-3">📝</div>
            <p className="text-gray-600 mb-2">まだ日記がありません</p>
            <p className="text-sm text-gray-500 mb-6">
              心ほどける日々の出来事を、つぶやきのように綴ってみてください
            </p>
            <Button
              onClick={() => setShowEditor(true)}
              className="gap-2 bg-gradient-to-r from-orange-400 to-orange-500"
            >
              <Plus className="w-4 h-4" />
              最初の日記を書く
            </Button>
          </motion.div>
        ) : (
          diaries.map((diary, index) => (
            <motion.div
              key={diary.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="p-6 border-orange-100 hover:shadow-lg transition-all duration-300">
                {/* Top Row */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3 flex-1">
                    <span className="text-2xl">
                      {categoryEmojis[diary.category]}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-lg font-bold text-gray-900 line-clamp-1">
                        {diary.title}
                      </h3>
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(diary.created_date).toLocaleDateString('ja-JP', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 ml-4 flex-shrink-0">
                    <span className="text-xs font-semibold text-gray-600 bg-gray-100 px-2.5 py-1 rounded-full">
                      {categoryLabels[diary.category]}
                    </span>
                  </div>
                </div>

                {/* Content Preview */}
                <p className="text-gray-700 text-sm line-clamp-2 mb-4 leading-relaxed">
                  {diary.content}
                </p>

                {/* Image Preview */}
                {diary.image_url && (
                  <div className="mb-4 rounded-lg overflow-hidden h-32 bg-gray-100">
                    <img
                      src={diary.image_url}
                      alt={diary.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                {/* Stats & Actions */}
                <div className="flex items-center justify-between pt-4 border-t border-orange-50">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1 text-sm text-gray-600">
                      <span>♡</span>
                      <span>ほっとした {diary.likes_count || 0}</span>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-gray-500">
                      {diary.is_published ? (
                        <>
                          <Eye className="w-4 h-4 text-green-500" />
                          <span>公開中</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-4 h-4 text-gray-400" />
                          <span>下書き</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      onClick={() => togglePublishMutation.mutate(diary)}
                      variant="ghost"
                      size="sm"
                      className={diary.is_published ? 'text-green-600' : 'text-gray-400'}
                      title={diary.is_published ? '非公開にする' : '公開する'}
                    >
                      {diary.is_published ? (
                        <Eye className="w-4 h-4" />
                      ) : (
                        <EyeOff className="w-4 h-4" />
                      )}
                    </Button>
                    <Button
                      onClick={() => {
                        setSelectedDiary(diary);
                        setShowEditor(true);
                      }}
                      variant="ghost"
                      size="sm"
                      className="text-blue-600 hover:bg-blue-50"
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button
                      onClick={() => handleDelete(diary.id)}
                      variant="ghost"
                      size="sm"
                      className="text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))
        )}
      </div>
    </motion.div>
  );
}