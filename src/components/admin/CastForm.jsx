import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

export default function CastForm({ cast, onClose, onSuccess }) {
  const [formData, setFormData] = useState(cast || {
    name: '',
    nickname: '',
    age: '',
    height: '',
    bust: '',
    personality: '',
    message: '',
    photo_url: '',
    status: 'Available',
  });
  const [error, setError] = useState(null);

  const createMutation = useMutation({
    mutationFn: () => base44.entities.Cast.create(formData),
    onSuccess: onSuccess,
    onError: (err) => setError(err.message),
  });

  const updateMutation = useMutation({
    mutationFn: () => base44.entities.Cast.update(cast.id, formData),
    onSuccess: onSuccess,
    onError: (err) => setError(err.message),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setError(null);
    if (cast) {
      updateMutation.mutate();
    } else {
      createMutation.mutate();
    }
  };

  return (
    <motion.div
      className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      onClick={onClose}
    >
      <motion.div
        className="bg-gray-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        initial={{ scale: 0.9 }}
        animate={{ scale: 1 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 bg-gray-700 border-b border-gray-600 px-6 py-4 flex items-center justify-between">
          <h2 className="text-white font-bold text-lg">
            {cast ? 'キャスト編集' : '新規キャスト追加'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="bg-red-500/10 border border-red-500 text-red-400 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-gray-300">名前 *</Label>
              <Input
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="bg-gray-700 border-gray-600 text-white"
              />
            </div>
            <div>
              <Label className="text-gray-300">ニックネーム</Label>
              <Input
                value={formData.nickname}
                onChange={(e) => setFormData({ ...formData, nickname: e.target.value })}
                className="bg-gray-700 border-gray-600 text-white"
              />
            </div>
            <div>
              <Label className="text-gray-300">年齢</Label>
              <Input
                type="number"
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: parseInt(e.target.value) })}
                className="bg-gray-700 border-gray-600 text-white"
              />
            </div>
            <div>
              <Label className="text-gray-300">身長 (cm)</Label>
              <Input
                type="number"
                value={formData.height}
                onChange={(e) => setFormData({ ...formData, height: parseInt(e.target.value) })}
                className="bg-gray-700 border-gray-600 text-white"
              />
            </div>
            <div>
              <Label className="text-gray-300">バスト</Label>
              <Input
                value={formData.bust}
                onChange={(e) => setFormData({ ...formData, bust: e.target.value })}
                className="bg-gray-700 border-gray-600 text-white"
              />
            </div>
            <div>
              <Label className="text-gray-300">ステータス</Label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full bg-gray-700 border border-gray-600 text-white px-3 py-2 rounded-lg"
              >
                <option value="Available">利用可能</option>
                <option value="Busy">忙しい</option>
                <option value="On Break">休憩中</option>
              </select>
            </div>
          </div>

          <div>
            <Label className="text-gray-300">性格・雰囲気</Label>
            <Input
              value={formData.personality}
              onChange={(e) => setFormData({ ...formData, personality: e.target.value })}
              placeholder="例: 優しい、明るい"
              className="bg-gray-700 border-gray-600 text-white"
            />
          </div>

          <div>
            <Label className="text-gray-300">写真URL</Label>
            <Input
              value={formData.photo_url}
              onChange={(e) => setFormData({ ...formData, photo_url: e.target.value })}
              className="bg-gray-700 border-gray-600 text-white"
            />
          </div>

          <div>
            <Label className="text-gray-300">自己紹介</Label>
            <Textarea
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              className="bg-gray-700 border-gray-600 text-white"
              rows={4}
            />
          </div>

          <div>
            <Label className="text-gray-300">バストの質感（例：もちもち弾力系）</Label>
            <Input
              value={formData.bust_texture || ''}
              onChange={(e) => setFormData({ ...formData, bust_texture: e.target.value })}
              className="bg-gray-700 border-gray-600 text-white"
            />
          </div>

          <div>
            <Label className="text-gray-300">一緒に過ごすときの時間感 ⭐️重要</Label>
            <Textarea
              value={formData.time_together || ''}
              onChange={(e) => setFormData({ ...formData, time_together: e.target.value })}
              placeholder="例：最初はゆっくり。お話ししながら距離を縮めて、気づいたら安心して身を預けてる感じ。"
              className="bg-gray-700 border-gray-600 text-white"
              rows={3}
            />
          </div>

          <div>
            <Label className="text-gray-300">こだわり</Label>
            <Textarea
              value={formData.cast_commitment || ''}
              onChange={(e) => setFormData({ ...formData, cast_commitment: e.target.value })}
              placeholder="例：無理に盛り上げない、静かな空間が好き、触れ方はゆっくり派"
              className="bg-gray-700 border-gray-600 text-white"
              rows={3}
            />
          </div>

          <div>
            <Label className="text-gray-300">{formData.nickname}の特徴</Label>
            <Textarea
              value={formData.panda_characteristics || ''}
              onChange={(e) => setFormData({ ...formData, panda_characteristics: e.target.value })}
              placeholder="例：抱きしめられると落ち着く、寒いとくっつく、優しくされると長居する"
              className="bg-gray-700 border-gray-600 text-white"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-gray-300">好きな時間</Label>
              <Input
                value={formData.favorite_time || ''}
                onChange={(e) => setFormData({ ...formData, favorite_time: e.target.value })}
                placeholder="例：ゆっくり話す夜"
                className="bg-gray-700 border-gray-600 text-white"
              />
            </div>
            <div>
              <Label className="text-gray-300">落ち着く瞬間</Label>
              <Input
                value={formData.calming_moment || ''}
                onChange={(e) => setFormData({ ...formData, calming_moment: e.target.value })}
                placeholder="例：手をつないでる時"
                className="bg-gray-700 border-gray-600 text-white"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-6 border-t border-gray-700">
            <Button
              type="button"
              onClick={onClose}
              variant="outline"
              className="flex-1 border-gray-600 text-gray-300"
            >
              キャンセル
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-blue-600 hover:bg-blue-700"
              disabled={createMutation.isPending || updateMutation.isPending}
            >
              {createMutation.isPending || updateMutation.isPending ? '保存中...' : '保存'}
            </Button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}