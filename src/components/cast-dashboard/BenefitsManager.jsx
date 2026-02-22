import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Gift, Plus, Edit2, Trash2, Star, Calendar, MessageCircle, Lock, Percent, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { toast } from 'sonner';

const LEVEL_NAMES = ['新人', 'ファン', '常連', 'サポーター', 'VIP', 'レジェンド', 'マスター', '神推し'];

const BENEFIT_TYPES = [
  { id: 'badge', icon: Trophy, label: '専用バッジ', color: 'from-yellow-400 to-amber-500' },
  { id: 'priority_booking', icon: Calendar, label: '優先予約', color: 'from-blue-400 to-cyan-500' },
  { id: 'qa_session', icon: MessageCircle, label: 'Q&A特典', color: 'from-purple-400 to-pink-500' },
  { id: 'exclusive_content', icon: Lock, label: '限定コンテンツ', color: 'from-pink-400 to-rose-500' },
  { id: 'discount', icon: Percent, label: '割引特典', color: 'from-green-400 to-emerald-500' },
  { id: 'custom', icon: Star, label: 'カスタム特典', color: 'from-indigo-400 to-purple-500' },
];

export default function BenefitsManager({ castId }) {
  const queryClient = useQueryClient();
  const [isCreating, setIsCreating] = useState(false);
  const [editingBenefit, setEditingBenefit] = useState(null);
  const [formData, setFormData] = useState({
    benefit_type: 'badge',
    required_level: 3,
    title: '',
    description: '',
    badge_icon: '⭐',
    badge_color: 'purple',
    discount_percentage: 10,
    content_url: '',
  });

  const { data: benefits = [] } = useQuery({
    queryKey: ['levelBenefits', castId],
    queryFn: () => base44.entities.LevelBenefit.filter({ cast_id: castId }),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.LevelBenefit.create({ ...data, cast_id: castId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['levelBenefits'] });
      toast.success('特典を作成しました');
      resetForm();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.LevelBenefit.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['levelBenefits'] });
      toast.success('特典を更新しました');
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.LevelBenefit.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['levelBenefits'] });
      toast.success('特典を削除しました');
    },
  });

  const resetForm = () => {
    setFormData({
      benefit_type: 'badge',
      required_level: 3,
      title: '',
      description: '',
      badge_icon: '⭐',
      badge_color: 'purple',
      discount_percentage: 10,
      content_url: '',
    });
    setIsCreating(false);
    setEditingBenefit(null);
  };

  const handleSave = () => {
    if (!formData.title) {
      toast.error('タイトルは必須です');
      return;
    }

    if (editingBenefit) {
      updateMutation.mutate({ id: editingBenefit.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const selectedType = BENEFIT_TYPES.find(t => t.id === formData.benefit_type);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Gift className="w-6 h-6 text-purple-600" />
          <h2 className="text-2xl font-bold text-gray-800">レベル特典管理</h2>
        </div>
        <Button
          onClick={() => setIsCreating(!isCreating)}
          className="bg-gradient-to-r from-purple-500 to-pink-500"
        >
          <Plus className="w-4 h-4 mr-2" />
          新規作成
        </Button>
      </div>

      {/* Create/Edit Form */}
      {isCreating && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
        >
          <Card className="p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4">
              {editingBenefit ? '特典を編集' : '新しい特典を作成'}
            </h3>
            <div className="space-y-4">
              <div>
                <Label>特典タイプ</Label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-2">
                  {BENEFIT_TYPES.map((type) => (
                    <button
                      key={type.id}
                      onClick={() => setFormData({ ...formData, benefit_type: type.id })}
                      className={`p-3 rounded-lg border-2 transition-all ${
                        formData.benefit_type === type.id
                          ? 'border-purple-500 bg-purple-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <type.icon className="w-5 h-5 mx-auto mb-1" />
                      <span className="text-xs font-medium">{type.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <Label>必要レベル</Label>
                <select
                  value={formData.required_level}
                  onChange={(e) => setFormData({ ...formData, required_level: parseInt(e.target.value) })}
                  className="w-full p-2 border border-gray-300 rounded-lg"
                >
                  {LEVEL_NAMES.map((name, idx) => (
                    <option key={idx} value={idx + 1}>
                      Lv.{idx + 1} - {name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <Label>タイトル</Label>
                <Input
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="例：VIP専用バッジ"
                />
              </div>

              <div>
                <Label>説明</Label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="特典の詳細を入力..."
                  rows={3}
                />
              </div>

              {/* Type-specific fields */}
              {formData.benefit_type === 'badge' && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>バッジアイコン</Label>
                    <Input
                      value={formData.badge_icon}
                      onChange={(e) => setFormData({ ...formData, badge_icon: e.target.value })}
                      placeholder="⭐"
                    />
                  </div>
                  <div>
                    <Label>バッジカラー</Label>
                    <select
                      value={formData.badge_color}
                      onChange={(e) => setFormData({ ...formData, badge_color: e.target.value })}
                      className="w-full p-2 border border-gray-300 rounded-lg"
                    >
                      <option value="purple">パープル</option>
                      <option value="pink">ピンク</option>
                      <option value="gold">ゴールド</option>
                      <option value="blue">ブルー</option>
                    </select>
                  </div>
                </div>
              )}

              {formData.benefit_type === 'discount' && (
                <div>
                  <Label>割引率（%）</Label>
                  <Input
                    type="number"
                    value={formData.discount_percentage}
                    onChange={(e) => setFormData({ ...formData, discount_percentage: parseInt(e.target.value) })}
                    placeholder="10"
                  />
                </div>
              )}

              {formData.benefit_type === 'exclusive_content' && (
                <div>
                  <Label>コンテンツURL</Label>
                  <Input
                    value={formData.content_url}
                    onChange={(e) => setFormData({ ...formData, content_url: e.target.value })}
                    placeholder="https://..."
                  />
                </div>
              )}

              <div className="flex gap-3 pt-4">
                <Button onClick={handleSave} disabled={createMutation.isPending || updateMutation.isPending} className="flex-1">
                  {createMutation.isPending || updateMutation.isPending ? '保存中...' : '保存'}
                </Button>
                <Button onClick={resetForm} variant="outline" className="flex-1">
                  キャンセル
                </Button>
              </div>
            </div>
          </Card>
        </motion.div>
      )}

      {/* Benefits List */}
      <div className="space-y-4">
        {LEVEL_NAMES.map((levelName, levelIdx) => {
          const levelBenefits = benefits.filter(b => b.required_level === levelIdx + 1);
          if (levelBenefits.length === 0) return null;

          return (
            <Card key={levelIdx} className="p-4">
              <h3 className="font-bold text-gray-800 mb-3">
                Lv.{levelIdx + 1} - {levelName} の特典
              </h3>
              <div className="space-y-2">
                {levelBenefits.map((benefit) => {
                  const type = BENEFIT_TYPES.find(t => t.id === benefit.benefit_type);
                  return (
                    <div key={benefit.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3 flex-1">
                        <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${type?.color} text-white flex items-center justify-center`}>
                          {type && <type.icon className="w-5 h-5" />}
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-gray-800">{benefit.title}</p>
                          <p className="text-xs text-gray-600">{benefit.description}</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setEditingBenefit(benefit);
                            setFormData(benefit);
                            setIsCreating(true);
                          }}
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            if (confirm('削除しますか？')) {
                              deleteMutation.mutate(benefit.id);
                            }
                          }}
                          className="text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          );
        })}

        {benefits.length === 0 && (
          <Card className="p-12 text-center">
            <Gift className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">まだ特典が設定されていません</p>
            <p className="text-sm text-gray-400 mt-2">上のボタンから特典を作成しましょう</p>
          </Card>
        )}
      </div>
    </div>
  );
}