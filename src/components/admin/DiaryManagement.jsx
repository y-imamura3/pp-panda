import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Plus, Edit2, Trash2, Search, Eye, EyeOff } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import DiaryForm from './DiaryForm';

const categoryLabels = {
  today: 'きょうのパンダ',
  warm: 'ほっとする話',
  favorite: '好きなもの',
  beginner: 'はじめての方へ',
};

export default function DiaryManagement() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDiary, setSelectedDiary] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const queryClient = useQueryClient();

  const { data: diaries = [] } = useQuery({
    queryKey: ['admin-diaries'],
    queryFn: () => base44.entities.Diary.list('-created_date'),
  });

  const { data: casts = [] } = useQuery({
    queryKey: ['casts'],
    queryFn: () => base44.entities.Cast.list(),
  });

  const deleteMutation = useMutation({
    mutationFn: (diaryId) => base44.entities.Diary.delete(diaryId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-diaries'] });
    },
  });

  const togglePublishMutation = useMutation({
    mutationFn: (diary) =>
      base44.entities.Diary.update(diary.id, {
        is_published: !diary.is_published,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-diaries'] });
    },
  });

  const filteredDiaries = diaries.filter(diary =>
    diary.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    casts.find(c => c.id === diary.cast_id)?.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getCastName = (castId) => {
    return casts.find(c => c.id === castId)?.name || 'Unknown';
  };

  const handleDelete = (diaryId) => {
    if (confirm('この日記を削除してもよろしいですか？')) {
      deleteMutation.mutate(diaryId);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <h2 className="text-gray-900 font-bold text-2xl">パンダ日記管理</h2>
        <Button
          onClick={() => {
            setSelectedDiary(null);
            setShowForm(true);
          }}
          className="bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white gap-2 shadow-lg shadow-pink-200"
        >
          <Plus className="w-5 h-5" />
          新規日記追加
        </Button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
        <Input
          placeholder="日記タイトルまたはキャスト名で検索..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10 bg-white border-gray-300 text-gray-900 placeholder-gray-400 focus:border-pink-400 focus:ring-pink-400"
        />
      </div>

      {/* Form Modal */}
      {showForm && (
        <DiaryForm
          diary={selectedDiary}
          onClose={() => setShowForm(false)}
          onSuccess={() => {
            setShowForm(false);
            queryClient.invalidateQueries({ queryKey: ['admin-diaries'] });
          }}
        />
      )}

      {/* Diaries Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-gray-50 to-pink-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-gray-700 font-semibold">タイトル</th>
                <th className="px-6 py-3 text-left text-gray-700 font-semibold">投稿者</th>
                <th className="px-6 py-3 text-left text-gray-700 font-semibold">カテゴリ</th>
                <th className="px-6 py-3 text-left text-gray-700 font-semibold">いいね</th>
                <th className="px-6 py-3 text-center text-gray-700 font-semibold">公開</th>
                <th className="px-6 py-3 text-right text-gray-700 font-semibold">アクション</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredDiaries.map((diary) => (
                <motion.tr
                  key={diary.id}
                  className="hover:bg-pink-50/50 transition-colors"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <td className="px-6 py-4">
                    <p className="text-gray-900 font-medium line-clamp-1">{diary.title}</p>
                    <p className="text-gray-500 text-sm line-clamp-1">
                      {diary.content.substring(0, 60)}...
                    </p>
                  </td>
                  <td className="px-6 py-4 text-gray-700 text-sm">
                    {getCastName(diary.cast_id)}
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-700">
                      {categoryLabels[diary.category]}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-700">
                    ♡ {diary.likes_count || 0}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <Button
                      onClick={() => togglePublishMutation.mutate(diary)}
                      variant="ghost"
                      size="sm"
                      className={diary.is_published ? 'text-green-600' : 'text-gray-400'}
                    >
                      {diary.is_published ? (
                        <Eye className="w-4 h-4" />
                      ) : (
                        <EyeOff className="w-4 h-4" />
                      )}
                    </Button>
                  </td>
                  <td className="px-6 py-4 text-right flex gap-2 justify-end">
                    <Button
                      onClick={() => {
                        setSelectedDiary(diary);
                        setShowForm(true);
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
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {filteredDiaries.length === 0 && (
        <div className="text-center py-12 bg-gray-50 rounded-xl border border-gray-200">
          <p className="text-gray-600">日記がまだありません</p>
        </div>
      )}
    </div>
  );
}