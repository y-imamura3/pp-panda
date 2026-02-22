import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useMutation } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { X, Upload, AlertCircle } from 'lucide-react';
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
import DiaryTemplate from './DiaryTemplate';

const categoryOptions = [
  { value: 'today', label: 'きょうのパンダ', emoji: '☀️', hint: '今日のひとこと・短い思い出など' },
  { value: 'warm', label: 'ほっとする話', emoji: '🌟', hint: '心が軽くなる出来事を' },
  { value: 'favorite', label: '好きなもの', emoji: '💖', hint: 'あなたの好きなもの・こと' },
  { value: 'beginner', label: 'はじめての方へ', emoji: '🎋', hint: '不安を消す、あたたかい言葉' },
];

export default function DiaryEditor({ diary, cast, onClose, onSuccess }) {
  const [step, setStep] = useState(diary ? 'edit' : 'template');
  const [selectedTemplate, setSelectedTemplate] = useState(diary?.category || null);
  const [formData, setFormData] = useState({
    cast_id: cast.id,
    title: diary?.title || '',
    content: diary?.content || '',
    category: diary?.category || 'today',
    image_url: diary?.image_url || '',
    is_published: diary?.is_published || false,
  });
  const [imageFile, setImageFile] = useState(null);
  const [charCount, setCharCount] = useState(diary?.content?.length || 0);

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Diary.create(data),
    onSuccess,
  });

  const updateMutation = useMutation({
    mutationFn: (data) => base44.entities.Diary.update(diary.id, data),
    onSuccess,
  });

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImageFile(file);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setFormData({ ...formData, image_url: file_url });
  };

  const handleContentChange = (text) => {
    setFormData({ ...formData, content: text });
    setCharCount(text.length);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title || !formData.content) {
      alert('タイトルと本文を入力してください');
      return;
    }

    if (diary) {
      updateMutation.mutate(formData);
    } else {
      createMutation.mutate(formData);
    }
  };

  const isLoading = createMutation.isPending || updateMutation.isPending;

  if (step === 'template' && !diary) {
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
          <div className="sticky top-0 bg-white border-b border-orange-100 px-6 py-4 flex items-center justify-between">
            <h3 className="text-xl font-bold text-gray-900">
              どんな日記を書きたいですか？
            </h3>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="p-6 space-y-3">
            <p className="text-gray-600 text-sm mb-6">
              今日の気分や想いに合わせて、カテゴリを選んでください
            </p>

            {categoryOptions.map((cat) => (
              <motion.button
                key={cat.value}
                onClick={() => {
                  setFormData({ ...formData, category: cat.value });
                  setSelectedTemplate(cat.value);
                  setStep('edit');
                }}
                className="w-full p-4 border-2 border-orange-100 rounded-xl hover:border-orange-300 hover:bg-orange-50 transition-all duration-300 text-left"
                whileHover={{ scale: 1.02 }}
              >
                <div className="flex items-start gap-4">
                  <span className="text-3xl">{cat.emoji}</span>
                  <div>
                    <h4 className="font-bold text-gray-900">{cat.label}</h4>
                    <p className="text-sm text-gray-600 mt-1">{cat.hint}</p>
                  </div>
                </div>
              </motion.button>
            ))}
          </div>
        </motion.div>
      </motion.div>
    );
  }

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
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-orange-100 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">
              {categoryOptions.find(c => c.value === formData.category)?.emoji}
            </span>
            <h3 className="text-xl font-bold text-gray-900">
              {diary ? '日記を編集' : `${categoryOptions.find(c => c.value === formData.category)?.label} を書く`}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Template Hints */}
          {!diary && (
            <DiaryTemplate category={formData.category} />
          )}

          {/* Title */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              タイトル <span className="text-red-500">*</span>
            </label>
            <Input
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              placeholder="例：今日は、ふわっとした日。"
              className="bg-white border-orange-200 focus:border-orange-400 focus:ring-orange-400"
              maxLength={60}
            />
            <p className="text-xs text-gray-500 mt-1">
              {formData.title.length}/60文字
            </p>
          </div>

          {/* Category (if editing) */}
          {diary && (
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                カテゴリ
              </label>
              <Select
                value={formData.category}
                onValueChange={(value) =>
                  setFormData({ ...formData, category: value })
                }
              >
                <SelectTrigger className="bg-white border-orange-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categoryOptions.map((cat) => (
                    <SelectItem key={cat.value} value={cat.value}>
                      {cat.emoji} {cat.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Content */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              本文 <span className="text-red-500">*</span>
            </label>
            <Textarea
              value={formData.content}
              onChange={(e) => handleContentChange(e.target.value)}
              placeholder="あなたの想いをつぶやくように…（140〜500文字がおすすめ）"
              className="bg-white border-orange-200 focus:border-orange-400 focus:ring-orange-400 h-40"
            />
            <div className="flex items-center justify-between mt-2">
              <p className="text-xs text-gray-500">
                {charCount}/500文字
              </p>
              {charCount < 140 && charCount > 0 && (
                <div className="flex items-center gap-1 text-xs text-orange-600">
                  <AlertCircle className="w-3 h-3" />
                  140文字以上推奨
                </div>
              )}
            </div>
          </div>

          {/* Image Upload */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              画像（任意）
            </label>
            {formData.image_url && (
              <div className="mb-4 rounded-lg overflow-hidden h-40 relative group">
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
                  className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-lg hover:bg-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
            <label className="flex items-center justify-center gap-3 px-4 py-4 border-2 border-dashed border-orange-200 rounded-lg hover:border-orange-400 hover:bg-orange-50/50 cursor-pointer transition-all duration-300">
              <Upload className="w-5 h-5 text-orange-500" />
              <div className="text-center">
                <p className="text-sm font-medium text-gray-700">
                  {imageFile ? imageFile.name : '画像をアップロード'}
                </p>
                <p className="text-xs text-gray-500">PNG, JPG (推奨：500x500px)</p>
              </div>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
            </label>
          </div>

          {/* Publish Toggle */}
          <div className="p-4 bg-gradient-to-r from-orange-50 to-pink-50 rounded-xl border border-orange-100">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="publish"
                checked={formData.is_published}
                onChange={(e) =>
                  setFormData({ ...formData, is_published: e.target.checked })
                }
                className="w-5 h-5 rounded text-orange-500 border-orange-300"
              />
              <label htmlFor="publish" className="flex-1">
                <p className="font-medium text-gray-900">公開する</p>
                <p className="text-xs text-gray-600 mt-0.5">
                  {formData.is_published
                    ? 'トップページとプロフィールに表示されます'
                    : 'チェックを入れるまで下書きとして保存されます'}
                </p>
              </label>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 justify-end pt-4 border-t border-gray-200">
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
              disabled={isLoading}
              className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white gap-2"
            >
              {isLoading ? (
                <>
                  <span className="animate-spin">⏳</span>
                  保存中...
                </>
              ) : diary ? (
                '更新する'
              ) : (
                <>
                  <span>✨</span>
                  つぶやく
                </>
              )}
            </Button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}