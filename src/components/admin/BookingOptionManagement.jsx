import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Edit2, Trash2, X, ToggleLeft, ToggleRight, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';

const OPTION_TYPES = {
  nomination: { label: '指名料', color: 'bg-purple-100 text-purple-800' },
  extension: { label: '延長料金', color: 'bg-blue-100 text-blue-800' },
  transportation: { label: '交通費', color: 'bg-green-100 text-green-800' },
  costume: { label: '衣装・コスプレ', color: 'bg-pink-100 text-pink-800' },
  service: { label: 'サービス', color: 'bg-orange-100 text-orange-800' },
  other: { label: 'その他', color: 'bg-gray-100 text-gray-800' },
};

const DEFAULT_FORM = {
  name: '',
  option_type: 'other',
  price: '',
  shop_share: '',
  cast_share: '',
  price_per_unit: '',
  unit_label: '',
  description: '',
  is_active: true,
  is_selectable_by_user: false,
  applicable_plan_ids: [],
  order: 0,
};

export default function BookingOptionManagement() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);
  const [formData, setFormData] = useState(DEFAULT_FORM);
  const queryClient = useQueryClient();

  const { data: options = [], isLoading } = useQuery({
    queryKey: ['booking-options'],
    queryFn: () => base44.entities.BookingOption.list('order'),
  });

  const { data: plans = [] } = useQuery({
    queryKey: ['price-plans'],
    queryFn: () => base44.entities.PricePlan.list('order'),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.BookingOption.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['booking-options'] });
      setDialogOpen(false);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.BookingOption.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['booking-options'] });
      setDialogOpen(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.BookingOption.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['booking-options'] }),
  });

  const toggleActiveMutation = useMutation({
    mutationFn: ({ id, is_active }) => base44.entities.BookingOption.update(id, { is_active }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['booking-options'] }),
  });

  const openCreate = () => {
    setSelectedOption(null);
    setFormData(DEFAULT_FORM);
    setDialogOpen(true);
  };

  const openEdit = (option) => {
    setSelectedOption(option);
    setFormData({ ...option });
    setDialogOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const data = {
      ...formData,
      price: Number(formData.price),
      shop_share: Number(formData.shop_share) || 0,
      cast_share: Number(formData.cast_share) || 0,
      price_per_unit: formData.price_per_unit ? Number(formData.price_per_unit) : undefined,
      order: Number(formData.order) || 0,
    };
    if (selectedOption) {
      updateMutation.mutate({ id: selectedOption.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleDelete = (id) => {
    if (confirm('このオプションを削除しますか？')) {
      deleteMutation.mutate(id);
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-2xl">
                <Settings className="w-6 h-6" />
                オプション管理
              </CardTitle>
              <p className="text-sm text-gray-600 mt-1">プレイ内容に関するオプションを設定します</p>
            </div>
            <Button
              onClick={openCreate}
              className="bg-gradient-to-r from-pink-500 to-pink-600 text-white gap-2"
            >
              <Plus className="w-5 h-5" />
              オプション追加
            </Button>
          </div>
        </CardHeader>
      </Card>

      {isLoading ? (
        <div className="grid gap-4">
          {[...Array(3)].map((_, i) => (
            <Card key={i} className="animate-pulse"><CardContent className="p-6 h-20 bg-gray-100 rounded" /></Card>
          ))}
        </div>
      ) : options.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Settings className="w-16 h-16 mx-auto text-gray-300 mb-4" />
            <p className="text-gray-600">オプションがまだ登録されていません</p>
            <Button onClick={openCreate} className="mt-4 bg-pink-500 text-white">
              <Plus className="w-4 h-4 mr-2" />最初のオプションを追加
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          <AnimatePresence>
            {options.map((option) => {
              const typeInfo = OPTION_TYPES[option.option_type] || OPTION_TYPES.other;
              return (
                <motion.div key={option.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                  <Card className={`transition-all ${!option.is_active ? 'opacity-60' : 'hover:shadow-md'}`}>
                    <CardContent className="p-5">
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-4 flex-1">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-semibold text-lg">{option.name}</h3>
                              <Badge className={typeInfo.color}>{typeInfo.label}</Badge>
                              {option.is_selectable_by_user && (
                                <Badge className="bg-teal-100 text-teal-800">ユーザー選択可</Badge>
                              )}
                              {!option.is_active && <Badge className="bg-gray-100 text-gray-600">無効</Badge>}
                            </div>
                            <div className="flex items-center gap-4 text-sm text-gray-600">
                              <span className="font-bold text-pink-600 text-base">¥{Number(option.price).toLocaleString()}</span>
                              {option.unit_label && <span>/ {option.unit_label}</span>}
                              {option.description && <span className="text-gray-500">{option.description}</span>}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => toggleActiveMutation.mutate({ id: option.id, is_active: !option.is_active })}
                            className={`transition-colors ${option.is_active ? 'text-green-600 hover:text-green-800' : 'text-gray-400 hover:text-gray-600'}`}
                            title={option.is_active ? '無効にする' : '有効にする'}
                          >
                            {option.is_active ? <ToggleRight className="w-8 h-8" /> : <ToggleLeft className="w-8 h-8" />}
                          </button>
                          <Button variant="ghost" size="sm" onClick={() => openEdit(option)} className="text-blue-600 hover:bg-blue-50">
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleDelete(option.id)} className="text-red-600 hover:bg-red-50">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedOption ? 'オプション編集' : 'オプション追加'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 py-2">
            <div>
              <Label>オプション名 *</Label>
              <Input
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="例：指名料"
              />
            </div>
            <div>
              <Label>種別</Label>
              <Select value={formData.option_type} onValueChange={(v) => setFormData({ ...formData, option_type: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(OPTION_TYPES).map(([key, { label }]) => (
                    <SelectItem key={key} value={key}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>料金（円） *</Label>
                <Input
                  required
                  type="number"
                  min="0"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  placeholder="3000"
                />
              </div>
              <div>
                <Label>単位ラベル</Label>
                <Input
                  value={formData.unit_label}
                  onChange={(e) => setFormData({ ...formData, unit_label: e.target.value })}
                  placeholder="例：30分ごと、1回"
                />
              </div>
            </div>

            <div className="border rounded-lg p-4 bg-gray-50 space-y-3">
              <Label className="font-bold">売上内訳</Label>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm">店舗取り分（円）</Label>
                  <Input
                    type="number"
                    min="0"
                    value={formData.shop_share}
                    onChange={(e) => setFormData({ ...formData, shop_share: e.target.value })}
                    placeholder="1000"
                  />
                </div>
                <div>
                  <Label className="text-sm">キャスト取り分（円）</Label>
                  <Input
                    type="number"
                    min="0"
                    value={formData.cast_share}
                    onChange={(e) => setFormData({ ...formData, cast_share: e.target.value })}
                    placeholder="2000"
                  />
                </div>
              </div>
              {formData.price > 0 && (Number(formData.shop_share || 0) + Number(formData.cast_share || 0)) !== Number(formData.price) && (
                <p className="text-xs text-orange-600">
                  ⚠️ 合計: ¥{(Number(formData.shop_share || 0) + Number(formData.cast_share || 0)).toLocaleString()} （料金と一致していません）
                </p>
              )}
            </div>
            <div>
              <Label>説明</Label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={2}
                placeholder="オプションの詳細説明"
              />
            </div>
            <div>
              <Label>表示順</Label>
              <Input
                type="number"
                value={formData.order}
                onChange={(e) => setFormData({ ...formData, order: e.target.value })}
              />
            </div>
            <div className="space-y-3 pt-2 border-t">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.is_active}
                  onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                  className="w-4 h-4 rounded"
                />
                <span className="text-sm font-medium">有効にする</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.is_selectable_by_user}
                  onChange={(e) => setFormData({ ...formData, is_selectable_by_user: e.target.checked })}
                  className="w-4 h-4 rounded"
                />
                <span className="text-sm font-medium">予約時にユーザーが選択できる</span>
              </label>
            </div>
            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>キャンセル</Button>
              <Button type="submit" disabled={isPending} className="bg-pink-500 hover:bg-pink-600 text-white">
                {isPending ? '保存中...' : '保存'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}