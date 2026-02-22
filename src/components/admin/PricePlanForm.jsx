import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

export default function PricePlanForm({ plan, onClose, onSuccess }) {
  const [formData, setFormData] = useState(plan || {
    plan_name: '',
    duration: '',
    price: '',
    shop_share: '',
    cast_share: '',
    description: '',
    is_popular: false,
    order: 0,
    booking_patterns: [],
  });
  const [error, setError] = useState(null);

  const createMutation = useMutation({
    mutationFn: () => base44.entities.PricePlan.create(formData),
    onSuccess: onSuccess,
    onError: (err) => setError(err.message),
  });

  const updateMutation = useMutation({
    mutationFn: () => base44.entities.PricePlan.update(plan.id, formData),
    onSuccess: onSuccess,
    onError: (err) => setError(err.message),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setError(null);
    if (plan) {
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
        className="bg-gray-800 rounded-lg max-w-lg w-full"
        initial={{ scale: 0.9 }}
        animate={{ scale: 1 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gray-700 border-b border-gray-600 px-6 py-4 flex items-center justify-between">
          <h2 className="text-white font-bold text-lg">
            {plan ? 'プラン編集' : '新規プラン追加'}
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

          <div>
            <Label className="text-gray-300">プラン名 *</Label>
            <Input
              required
              value={formData.plan_name}
              onChange={(e) => setFormData({ ...formData, plan_name: e.target.value })}
              className="bg-gray-700 border-gray-600 text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-gray-300">時間（分） *</Label>
              <Input
                required
                type="number"
                value={formData.duration}
                onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) })}
                className="bg-gray-700 border-gray-600 text-white"
              />
            </div>
            <div>
              <Label className="text-gray-300">価格（円） *</Label>
              <Input
                required
                type="number"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: parseInt(e.target.value) })}
                className="bg-gray-700 border-gray-600 text-white"
              />
            </div>
          </div>

          <div className="border border-gray-600 rounded-lg p-4 space-y-3">
            <Label className="text-gray-300 font-bold">売上内訳</Label>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-gray-400">店舗取り分（円）</Label>
                <Input
                  type="number"
                  value={formData.shop_share}
                  onChange={(e) => setFormData({ ...formData, shop_share: parseInt(e.target.value) || 0 })}
                  className="bg-gray-700 border-gray-600 text-white"
                  placeholder="5000"
                />
              </div>
              <div>
                <Label className="text-gray-400">キャスト取り分（円）</Label>
                <Input
                  type="number"
                  value={formData.cast_share}
                  onChange={(e) => setFormData({ ...formData, cast_share: parseInt(e.target.value) || 0 })}
                  className="bg-gray-700 border-gray-600 text-white"
                  placeholder="10000"
                />
              </div>
            </div>
            {formData.price > 0 && (formData.shop_share + formData.cast_share) !== formData.price && (
              <p className="text-xs text-yellow-400">
                ⚠️ 合計: ¥{(formData.shop_share + formData.cast_share).toLocaleString()} （価格と一致していません）
              </p>
            )}
          </div>

          <div>
            <Label className="text-gray-300">説明</Label>
            <Textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="bg-gray-700 border-gray-600 text-white"
              rows={3}
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="is_popular"
              checked={formData.is_popular}
              onChange={(e) => setFormData({ ...formData, is_popular: e.target.checked })}
              className="w-4 h-4 rounded"
            />
            <Label htmlFor="is_popular" className="text-gray-300 cursor-pointer">
              人気プランとして表示
            </Label>
          </div>

          {/* Booking Patterns */}
          <div className="border-t border-gray-700 pt-4">
            <div className="flex items-center justify-between mb-3">
              <Label className="text-gray-300 font-bold">予約パターン設定</Label>
              <Button
                type="button"
                size="sm"
                onClick={() => setFormData({
                  ...formData,
                  booking_patterns: [
                    ...(formData.booking_patterns || []),
                    { pattern_name: '', frequency: 'weekly', discount_percentage: 0, recommended: false }
                  ]
                })}
                className="bg-green-600 hover:bg-green-700 text-xs"
              >
                + パターン追加
              </Button>
            </div>
            
            <div className="space-y-3 max-h-60 overflow-y-auto">
              {(formData.booking_patterns || []).map((pattern, index) => (
                <div key={index} className="bg-gray-700 p-3 rounded-lg border border-gray-600">
                  <div className="grid grid-cols-2 gap-2 mb-2">
                    <div>
                      <Label className="text-gray-400 text-xs">パターン名</Label>
                      <Input
                        value={pattern.pattern_name}
                        onChange={(e) => {
                          const newPatterns = [...formData.booking_patterns];
                          newPatterns[index].pattern_name = e.target.value;
                          setFormData({ ...formData, booking_patterns: newPatterns });
                        }}
                        placeholder="例：毎週通い"
                        className="bg-gray-600 border-gray-500 text-white text-sm h-8"
                      />
                    </div>
                    <div>
                      <Label className="text-gray-400 text-xs">頻度</Label>
                      <select
                        value={pattern.frequency}
                        onChange={(e) => {
                          const newPatterns = [...formData.booking_patterns];
                          newPatterns[index].frequency = e.target.value;
                          setFormData({ ...formData, booking_patterns: newPatterns });
                        }}
                        className="w-full bg-gray-600 border border-gray-500 text-white text-sm rounded-md h-8 px-2"
                      >
                        <option value="once">1回のみ</option>
                        <option value="weekly">毎週</option>
                        <option value="biweekly">隔週</option>
                        <option value="monthly">毎月</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <Label className="text-gray-400 text-xs">割引率（%）</Label>
                      <Input
                        type="number"
                        value={pattern.discount_percentage}
                        onChange={(e) => {
                          const newPatterns = [...formData.booking_patterns];
                          newPatterns[index].discount_percentage = parseInt(e.target.value) || 0;
                          setFormData({ ...formData, booking_patterns: newPatterns });
                        }}
                        className="bg-gray-600 border-gray-500 text-white text-sm h-8"
                      />
                    </div>
                    <div className="flex items-end gap-2">
                      <label className="flex items-center gap-1 text-xs text-gray-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={pattern.recommended}
                          onChange={(e) => {
                            const newPatterns = [...formData.booking_patterns];
                            newPatterns[index].recommended = e.target.checked;
                            setFormData({ ...formData, booking_patterns: newPatterns });
                          }}
                          className="w-3 h-3 rounded"
                        />
                        おすすめ
                      </label>
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        onClick={() => {
                          const newPatterns = formData.booking_patterns.filter((_, i) => i !== index);
                          setFormData({ ...formData, booking_patterns: newPatterns });
                        }}
                        className="h-8 px-2 text-xs"
                      >
                        削除
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            {(!formData.booking_patterns || formData.booking_patterns.length === 0) && (
              <p className="text-gray-500 text-xs text-center py-4">
                予約パターンが設定されていません。追加ボタンから設定できます。
              </p>
            )}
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