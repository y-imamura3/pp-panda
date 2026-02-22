import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Edit, Trash2, GripVertical } from 'lucide-react';
import { toast } from 'sonner';

export default function GachaAreaManagement() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingArea, setEditingArea] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    subtitle: '',
    sort_order: 0,
    is_active: true,
    is_default: false,
    service_notes: '',
    admin_note: '',
  });

  const queryClient = useQueryClient();

  const { data: areas = [], isLoading } = useQuery({
    queryKey: ['gacha-areas'],
    queryFn: () => base44.entities.GachaArea.list('sort_order'),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.GachaArea.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['gacha-areas'] });
      toast.success('エリアを追加しました');
      resetForm();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.GachaArea.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['gacha-areas'] });
      toast.success('エリアを更新しました');
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.GachaArea.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['gacha-areas'] });
      toast.success('エリアを削除しました');
    },
  });

  const resetForm = () => {
    setFormData({
      name: '',
      subtitle: '',
      sort_order: 0,
      is_active: true,
      is_default: false,
      service_notes: '',
      admin_note: '',
    });
    setEditingArea(null);
    setIsDialogOpen(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingArea) {
      updateMutation.mutate({ id: editingArea.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (area) => {
    setEditingArea(area);
    setFormData({
      name: area.name || '',
      subtitle: area.subtitle || '',
      sort_order: area.sort_order || 0,
      is_active: area.is_active ?? true,
      is_default: area.is_default ?? false,
      service_notes: area.service_notes || '',
      admin_note: area.admin_note || '',
    });
    setIsDialogOpen(true);
  };

  const handleToggleActive = (area) => {
    updateMutation.mutate({
      id: area.id,
      data: { ...area, is_active: !area.is_active },
    });
  };

  if (isLoading) {
    return <div className="text-center py-8">読み込み中...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">ガチャエリア管理</h2>
          <p className="text-sm text-gray-600 mt-1">ガチャ画面で表示されるエリアを管理します</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => { resetForm(); setIsDialogOpen(true); }}>
              <Plus className="w-4 h-4 mr-2" />
              新規追加
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingArea ? 'エリア編集' : '新規エリア追加'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label>エリア名 <span className="text-red-500">*</span></Label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="例：新宿、池袋、五反田、おまかせ（最短）"
                  required
                />
              </div>
              <div>
                <Label>補足説明</Label>
                <Input
                  value={formData.subtitle}
                  onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                  placeholder="例：最短で案内、駅近"
                />
              </div>
              <div>
                <Label>表示順 <span className="text-red-500">*</span></Label>
                <Input
                  type="number"
                  value={formData.sort_order}
                  onChange={(e) => setFormData({ ...formData, sort_order: parseInt(e.target.value) })}
                  required
                />
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Switch
                    checked={formData.is_active}
                    onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
                  />
                  <Label>有効</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={formData.is_default}
                    onCheckedChange={(checked) => setFormData({ ...formData, is_default: checked })}
                  />
                  <Label>デフォルト選択</Label>
                </div>
              </div>
              <div>
                <Label>サービス注意事項（ユーザー表示用）</Label>
                <Textarea
                  value={formData.service_notes}
                  onChange={(e) => setFormData({ ...formData, service_notes: e.target.value })}
                  placeholder="例：詳細はお電話でご案内します"
                  rows={2}
                />
              </div>
              <div>
                <Label>管理用メモ（内部用）</Label>
                <Textarea
                  value={formData.admin_note}
                  onChange={(e) => setFormData({ ...formData, admin_note: e.target.value })}
                  placeholder="運用メモ"
                  rows={2}
                />
              </div>
              <div className="flex gap-3">
                <Button type="button" variant="outline" onClick={resetForm} className="flex-1">
                  キャンセル
                </Button>
                <Button type="submit" className="flex-1">
                  {editingArea ? '更新' : '追加'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4">
        {areas.map((area) => (
          <Card key={area.id}>
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <GripVertical className="w-5 h-5 text-gray-400 mt-1" />
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                        {area.name}
                        {area.is_default && (
                          <span className="text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full">
                            デフォルト
                          </span>
                        )}
                      </h3>
                      {area.subtitle && (
                        <p className="text-sm text-gray-600 mt-1">{area.subtitle}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={area.is_active}
                        onCheckedChange={() => handleToggleActive(area)}
                      />
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEdit(area)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          if (confirm('このエリアを削除しますか？')) {
                            deleteMutation.mutate(area.id);
                          }
                        }}
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">表示順:</span>
                      <span className="ml-2 font-medium">{area.sort_order}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">状態:</span>
                      <span className={`ml-2 font-medium ${area.is_active ? 'text-green-600' : 'text-gray-400'}`}>
                        {area.is_active ? '有効' : '無効'}
                      </span>
                    </div>
                  </div>
                  {area.service_notes && (
                    <div className="mt-2 text-sm bg-blue-50 p-2 rounded">
                      <span className="text-gray-600">注意事項:</span> {area.service_notes}
                    </div>
                  )}
                  {area.admin_note && (
                    <div className="mt-2 text-xs text-gray-500 italic">
                      管理メモ: {area.admin_note}
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {areas.length === 0 && (
        <Card>
          <CardContent className="p-8 text-center text-gray-500">
            エリアが登録されていません。「新規追加」から登録してください。
          </CardContent>
        </Card>
      )}
    </div>
  );
}