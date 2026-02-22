import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { X, Upload } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const categoryOptions = [
  { value: 'today', label: 'きょうのパンダ' },
  { value: 'warm', label: 'ほっとする話' },
  { value: 'favorite', label: '好きなもの' },
  { value: 'beginner', label: 'はじめての方へ' },
];

export default function DiaryForm({ diary, onClose, onSuccess }) {
  const [formData, setFormData] = useState({
    cast_id: diary?.cast_id || '',
    title: diary?.title || '',
    content: diary?.content || '',
    category: diary?.category || 'today',
    image_url: diary?.image_url || '',
    is_published: diary?.is_published || false,
  });
  const [imageFile, setImageFile] = useState(null);

  const { data: casts = [] } = useQuery({
    queryKey: ['casts'],
    queryFn: () => base44.entities.Cast.list(),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Diary.create(data),
    onSuccess,
  });

  const updateMutation = useMutation({
    mutationFn: (data) =>
      base44.entities.Diary.update(diary.id, data),
    onSuccess,
  });

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImageFile(file);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setFormData({ ...formData, image_url: file_url });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.cast_id || !formData.title || !formData.content) {
      alert('必須項目を入力してください');
      return;
    }

    if (diary) {
      updateMutation.mutate(formData);
    } else {
      createMutation.mutate(formData);
    }
  };

  return (
    <motion.div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      onClick={onClose}
    >
      <motion.div
        className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h3 className="text-xl font-bold text-gray-900">
            {diary ? '日記を編集' : '新規日記を追加'}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Cast Selection */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              投稿者（パンダ）*
            </label>
            <Select
              value={formData.cast_id}
              onValueChange={(value) =>
                setFormData({ ...formData, cast_id: value })
              }
            >
              <SelectTrigger className="bg-white border-gray-300">
                <SelectValue placeholder="パンダを選択..." />
              </SelectTrigger>
              <SelectContent>
                {casts.map((cast) => (
                  <SelectItem key={cast.id} value={cast.id}>
                    {cast.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Title */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              タイトル *
            </label>
            <Input
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              placeholder="日記のタイトル（短め）"
              className="bg-white border-gray-300"
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              カテゴリ *
            </label>
            <Select
              value={formData.category}
              onValueChange={(value) =>
                setFormData({ ...formData, category: value })
              }
            >
              <SelectTrigger className="bg-white border-gray-300">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {categoryOptions.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Content */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              本文 *
            </label>
            <Textarea
              value={formData.content}
              onChange={(e) =>
                setFormData({ ...formData, content: e.target.value })
              }
              placeholder="日記の内容（140〜500文字推奨）"
              className="bg-white border-gray-300 h-32"
            />
            <p className="text-xs text-gray-500 mt-1">
              {formData.content.length}文字
            </p>
          </div>

          {/* Image Upload */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              画像（任意）
            </label>
            {formData.image_url && (
              <div className="mb-4 rounded-lg overflow-hidden h-40 relative">
                <img
                  src={formData.image_url}
                  alt="preview"
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() =>
                    setFormData({ ...formData, image_url: '' })
                  }
                  className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-lg hover:bg-red-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
            <label className="flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg hover:border-pink-400 cursor-pointer transition-colors">
              <Upload className="w-5 h-5 text-gray-400" />
              <span className="text-sm text-gray-600">
                {imageFile ? imageFile.name : '画像をアップロード'}
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
            </label>
          </div>

          {/* Publish Status */}
          <div className="flex items-center gap-3 p-4 bg-pink-50 rounded-lg border border-pink-100">
            <input
              type="checkbox"
              id="publish"
              checked={formData.is_published}
              onChange={(e) =>
                setFormData({ ...formData, is_published: e.target.checked })
              }
              className="w-5 h-5 rounded text-pink-600"
            />
            <label htmlFor="publish" className="text-sm font-medium text-gray-700">
              公開する
            </label>
          </div>

          {/* Actions */}
          <div className="flex gap-3 justify-end">
            <Button
              type="button"
              onClick={onClose}
              variant="outline"
              className="border-gray-300"
            >
              キャンセル
            </Button>
            <Button
              type="submit"
              disabled={
                createMutation.isPending || updateMutation.isPending
              }
              className="bg-gradient-to-r from-pink-500 to-pink-600 text-white"
            >
              {createMutation.isPending || updateMutation.isPending
                ? '保存中...'
                : diary
                ? '更新する'
                : '作成する'}
            </Button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}