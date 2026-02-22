import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Edit2, Save, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

export default function StoreManagement() {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState(null);
  const queryClient = useQueryClient();

  const { data: stores = [], isLoading } = useQuery({
    queryKey: ['admin-stores'],
    queryFn: () => base44.entities.StoreInfo.list(),
  });

  const store = stores[0];

  const updateMutation = useMutation({
    mutationFn: (data) =>
      store
        ? base44.entities.StoreInfo.update(store.id, data)
        : base44.entities.StoreInfo.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-stores'] });
      setIsEditing(false);
    },
  });

  const handleEdit = () => {
    setFormData(store || {
      store_name: '',
      address: '',
      phone: '',
      business_hours: '',
      access: '',
      line_id: '',
    });
    setIsEditing(true);
  };

  const handleSave = () => {
    updateMutation.mutate(formData);
  };

  if (isLoading) {
    return <div className="text-gray-700">読み込み中...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-gray-900 font-bold text-2xl">店舗情報管理</h2>
        {!isEditing && (
          <Button
            onClick={handleEdit}
            className="bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white gap-2 shadow-lg shadow-pink-200"
          >
            <Edit2 className="w-5 h-5" />
            編集
          </Button>
        )}
      </div>

      {!isEditing ? (
        <motion.div
          className="bg-white rounded-xl border border-gray-200 p-8 space-y-6 shadow-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          {store ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <p className="text-gray-600 text-sm mb-1 font-medium">店舗名</p>
                <p className="text-gray-900 text-lg font-semibold">{store.store_name}</p>
              </div>
              <div>
                <p className="text-gray-600 text-sm mb-1 font-medium">電話番号</p>
                <p className="text-gray-900 text-lg font-semibold">{store.phone}</p>
              </div>
              <div className="md:col-span-2">
                <p className="text-gray-600 text-sm mb-1 font-medium">住所</p>
                <p className="text-gray-900 text-lg font-semibold">{store.address}</p>
              </div>
              <div className="md:col-span-2">
                <p className="text-gray-600 text-sm mb-1 font-medium">営業時間</p>
                <p className="text-gray-900 text-lg font-semibold whitespace-pre-line">
                  {store.business_hours}
                </p>
              </div>
              <div className="md:col-span-2">
                <p className="text-gray-600 text-sm mb-1 font-medium">アクセス</p>
                <p className="text-gray-900 text-lg font-semibold whitespace-pre-line">
                  {store.access}
                </p>
              </div>
              <div>
                <p className="text-gray-600 text-sm mb-1 font-medium">LINE ID</p>
                <p className="text-gray-900 text-lg font-semibold">{store.line_id || '未設定'}</p>
              </div>
            </div>
          ) : (
            <p className="text-gray-600 text-center py-8">店舗情報がまだ登録されていません</p>
          )}
        </motion.div>
      ) : (
        <motion.div
          className="bg-white rounded-xl border border-gray-200 p-6 space-y-4 shadow-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <div>
            <Label className="text-gray-700 font-medium">店舗名 *</Label>
            <Input
              required
              value={formData.store_name}
              onChange={(e) => setFormData({ ...formData, store_name: e.target.value })}
              className="bg-white border-gray-300 text-gray-900 focus:border-pink-400 focus:ring-pink-400"
            />
          </div>

          <div>
            <Label className="text-gray-700 font-medium">住所</Label>
            <Input
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className="bg-white border-gray-300 text-gray-900 focus:border-pink-400 focus:ring-pink-400"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-gray-700 font-medium">電話番号</Label>
              <Input
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="bg-white border-gray-300 text-gray-900 focus:border-pink-400 focus:ring-pink-400"
              />
            </div>
            <div>
              <Label className="text-gray-700 font-medium">LINE ID</Label>
              <Input
                value={formData.line_id}
                onChange={(e) => setFormData({ ...formData, line_id: e.target.value })}
                className="bg-white border-gray-300 text-gray-900 focus:border-pink-400 focus:ring-pink-400"
              />
            </div>
          </div>

          <div>
            <Label className="text-gray-700 font-medium">営業時間</Label>
            <Textarea
              value={formData.business_hours}
              onChange={(e) => setFormData({ ...formData, business_hours: e.target.value })}
              className="bg-white border-gray-300 text-gray-900 focus:border-pink-400 focus:ring-pink-400"
              rows={3}
            />
          </div>

          <div>
            <Label className="text-gray-700 font-medium">アクセス</Label>
            <Textarea
              value={formData.access}
              onChange={(e) => setFormData({ ...formData, access: e.target.value })}
              className="bg-white border-gray-300 text-gray-900 focus:border-pink-400 focus:ring-pink-400"
              rows={3}
            />
          </div>

          <div className="flex gap-3 pt-6 border-t border-gray-200">
            <Button
              onClick={() => setIsEditing(false)}
              variant="outline"
              className="flex-1 border-gray-300 text-gray-700 hover:bg-gray-50"
            >
              <X className="w-4 h-4 mr-2" />
              キャンセル
            </Button>
            <Button
              onClick={handleSave}
              className="flex-1 bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 shadow-lg shadow-pink-200"
              disabled={updateMutation.isPending}
            >
              <Save className="w-4 h-4 mr-2" />
              {updateMutation.isPending ? '保存中...' : '保存'}
            </Button>
          </div>
        </motion.div>
      )}
    </div>
  );
}