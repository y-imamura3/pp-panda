import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Plus, Edit2, Trash2, DollarSign, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const feeTypeOptions = [
  { value: 'nomination', label: '指名料', icon: '👤', color: 'bg-purple-100 text-purple-700' },
  { value: 'transportation', label: '交通費', icon: '🚗', color: 'bg-blue-100 text-blue-700' },
  { value: 'extension', label: '延長料金', icon: '⏰', color: 'bg-orange-100 text-orange-700' },
];

export default function FeeSettingsManagement() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingFee, setEditingFee] = useState(null);
  const [formData, setFormData] = useState({
    fee_type: 'nomination',
    fee_name: '',
    amount: 0,
    shop_share: 0,
    cast_share: 0,
    unit: '',
    description: '',
    is_active: true,
    display_order: 0,
    applicable_to_all_plans: true,
    applicable_plan_ids: [],
  });

  const queryClient = useQueryClient();

  const { data: fees = [], isLoading } = useQuery({
    queryKey: ['fee-settings'],
    queryFn: () => base44.entities.FeeSettings.list('display_order'),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.FeeSettings.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fee-settings'] });
      setIsDialogOpen(false);
      resetForm();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.FeeSettings.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fee-settings'] });
      setIsDialogOpen(false);
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.FeeSettings.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fee-settings'] });
    },
  });

  const resetForm = () => {
    setFormData({
      fee_type: 'nomination',
      fee_name: '',
      amount: 0,
      shop_share: 0,
      cast_share: 0,
      unit: '',
      description: '',
      is_active: true,
      display_order: 0,
      applicable_to_all_plans: true,
      applicable_plan_ids: [],
    });
    setEditingFee(null);
  };

  const handleEdit = (fee) => {
    setEditingFee(fee);
    setFormData(fee);
    setIsDialogOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingFee) {
      updateMutation.mutate({ id: editingFee.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleDelete = (id) => {
    if (confirm('この料金設定を削除してもよろしいですか？')) {
      deleteMutation.mutate(id);
    }
  };

  const groupedFees = feeTypeOptions.map(type => ({
    ...type,
    fees: fees.filter(f => f.fee_type === type.value),
  }));

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-pink-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">料金設定マスタ</h2>
          <p className="text-gray-600">指名料・交通費・延長料金の管理</p>
        </div>
        <Button
          onClick={() => {
            resetForm();
            setIsDialogOpen(true);
          }}
          className="bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          新規追加
        </Button>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {groupedFees.map((group) => (
          <Card key={group.value} className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center text-xl ${group.color}`}>
                {group.icon}
              </div>
              <div>
                <h3 className="font-bold text-gray-900">{group.label}</h3>
                <p className="text-xs text-gray-500">{group.fees.length}件</p>
              </div>
            </div>

            <div className="space-y-3">
              {group.fees.length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-4">設定がありません</p>
              ) : (
                group.fees.map((fee) => (
                  <motion.div
                    key={fee.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`border rounded-lg p-4 ${fee.is_active ? 'bg-white' : 'bg-gray-50 opacity-60'}`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h4 className="font-semibold text-gray-900">{fee.fee_name}</h4>
                        {fee.unit && <p className="text-xs text-gray-500">{fee.unit}</p>}
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleEdit(fee)}
                          className="p-1 hover:bg-gray-100 rounded"
                        >
                          <Edit2 className="w-4 h-4 text-gray-600" />
                        </button>
                        <button
                          onClick={() => handleDelete(fee.id)}
                          className="p-1 hover:bg-red-50 rounded"
                        >
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </button>
                      </div>
                    </div>
                    <div className="text-lg font-bold text-pink-600">
                      ¥{fee.amount.toLocaleString()}
                    </div>
                    {fee.description && (
                      <p className="text-xs text-gray-600 mt-2">{fee.description}</p>
                    )}
                    {!fee.is_active && (
                      <div className="mt-2">
                        <span className="text-xs bg-gray-200 text-gray-600 px-2 py-0.5 rounded">無効</span>
                      </div>
                    )}
                  </motion.div>
                ))
              )}
            </div>
          </Card>
        ))}
      </div>

      {/* Form Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingFee ? '料金設定を編集' : '新規料金設定'}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>料金タイプ *</Label>
              <Select
                value={formData.fee_type}
                onValueChange={(value) => setFormData({ ...formData, fee_type: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {feeTypeOptions.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.icon} {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>料金名 *</Label>
              <Input
                value={formData.fee_name}
                onChange={(e) => setFormData({ ...formData, fee_name: e.target.value })}
                placeholder="例：キャスト指名料"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>金額（円） *</Label>
                <Input
                  type="number"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: parseInt(e.target.value) || 0 })}
                  required
                />
              </div>
              <div>
                <Label>単位</Label>
                {formData.fee_type === 'extension' ? (
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      value={formData.unit ? parseInt(formData.unit) : ''}
                      onChange={(e) => setFormData({ ...formData, unit: e.target.value ? `${e.target.value}分` : '' })}
                      placeholder="30"
                      className="flex-1"
                    />
                    <span className="text-gray-700 font-medium">分</span>
                  </div>
                ) : (
                  <Input
                    value={formData.unit}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                    placeholder="例：1回、往復"
                  />
                )}
              </div>
            </div>

            <div className="border rounded-lg p-4 bg-gray-50 space-y-3">
              <Label className="font-bold">売上内訳</Label>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm">店舗取り分（円）</Label>
                  <Input
                    type="number"
                    value={formData.shop_share}
                    onChange={(e) => setFormData({ ...formData, shop_share: parseInt(e.target.value) || 0 })}
                    placeholder="0"
                  />
                </div>
                <div>
                  <Label className="text-sm">キャスト取り分（円）</Label>
                  <Input
                    type="number"
                    value={formData.cast_share}
                    onChange={(e) => setFormData({ ...formData, cast_share: parseInt(e.target.value) || 0 })}
                    placeholder="0"
                  />
                </div>
              </div>
              {formData.amount > 0 && (formData.shop_share + formData.cast_share) !== formData.amount && (
                <p className="text-xs text-orange-600">
                  ⚠️ 合計: ¥{(formData.shop_share + formData.cast_share).toLocaleString()} （金額と一致していません）
                </p>
              )}
            </div>

            <div>
              <Label>説明</Label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="料金の詳細説明"
                rows={3}
              />
            </div>

            <div>
              <Label>表示順</Label>
              <Input
                type="number"
                value={formData.display_order}
                onChange={(e) => setFormData({ ...formData, display_order: parseInt(e.target.value) || 0 })}
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="is_active"
                checked={formData.is_active}
                onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                className="w-4 h-4"
              />
              <Label htmlFor="is_active">有効</Label>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsDialogOpen(false)}
              >
                キャンセル
              </Button>
              <Button
                type="submit"
                className="bg-gradient-to-r from-pink-500 to-pink-600"
                disabled={createMutation.isPending || updateMutation.isPending}
              >
                {editingFee ? '更新' : '作成'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}