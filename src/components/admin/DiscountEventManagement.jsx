import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Edit, Trash2, Tag, Calendar, TrendingDown, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';

export default function DiscountEventManagement() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const queryClient = useQueryClient();

  const { data: events = [], isLoading } = useQuery({
    queryKey: ['discountEvents'],
    queryFn: () => base44.entities.DiscountEvent.list('-priority'),
  });

  const { data: plans = [] } = useQuery({
    queryKey: ['pricePlans'],
    queryFn: () => base44.entities.PricePlan.list(),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.DiscountEvent.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['discountEvents']);
      toast.success('割引イベントを削除しました');
    },
  });

  const handleEdit = (event) => {
    setEditingEvent(event);
    setIsFormOpen(true);
  };

  const handleDelete = (id) => {
    if (confirm('この割引イベントを削除しますか？')) {
      deleteMutation.mutate(id);
    }
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingEvent(null);
  };

  const getDiscountTypeLabel = (type) => {
    switch (type) {
      case 'fixed': return '定額';
      case 'percentage': return 'パーセント';
      case 'pp_points': return 'PP付与';
      default: return type;
    }
  };

  const getTargetUsersLabel = (target) => {
    switch (target) {
      case 'all': return '全員';
      case 'first_time': return '初回';
      case 'repeat': return 'リピーター';
      case 'gacha_only': return 'ガチャ予約';
      case 'favorite_cast': return 'お気に入り登録者';
      default: return target;
    }
  };

  if (isLoading) {
    return <div className="p-8 text-center">読み込み中...</div>;
  }

  return (
    <div className="p-6">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <Tag className="w-7 h-7 text-pink-500" />
            割引イベント管理
          </h2>
          <p className="text-sm text-gray-600 mt-1">予約時に適用される割引を管理します</p>
        </div>
        <Button
          onClick={() => setIsFormOpen(true)}
          className="bg-gradient-to-r from-pink-400 to-pink-500 hover:from-pink-500 hover:to-pink-600"
        >
          <Plus className="w-4 h-4 mr-2" />
          新規作成
        </Button>
      </div>

      {events.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <TrendingDown className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">まだ割引イベントがありません</p>
            <p className="text-sm text-gray-400 mt-2">「新規作成」から最初の割引を作成しましょう</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {events.map((event) => (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card className={event.is_active ? 'border-pink-200' : 'border-gray-200 opacity-60'}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <CardTitle className="flex items-center gap-3">
                        <span>{event.event_name}</span>
                        {!event.is_active && (
                          <span className="text-xs bg-gray-200 text-gray-600 px-2 py-1 rounded">無効</span>
                        )}
                        {event.is_active && (
                          <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">有効</span>
                        )}
                      </CardTitle>
                      <div className="mt-2 flex flex-wrap gap-2">
                        <span className="text-xs bg-pink-100 text-pink-700 px-2 py-1 rounded">
                          {getDiscountTypeLabel(event.discount_type)}
                          {event.discount_type === 'percentage' ? ` ${event.discount_value}%` : ` ¥${event.discount_value.toLocaleString()}`}
                        </span>
                        <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                          {getTargetUsersLabel(event.target_users)}
                        </span>
                        {event.priority > 0 && (
                          <span className="text-xs bg-amber-100 text-amber-700 px-2 py-1 rounded">
                            優先度: {event.priority}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(event)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(event.id)}
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {event.user_display_text && (
                    <p className="text-sm text-gray-700 mb-3 bg-pink-50 p-3 rounded-lg">
                      💬 {event.user_display_text}
                    </p>
                  )}
                  <div className="grid md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-600">
                        <Calendar className="w-4 h-4 inline mr-1" />
                        期間: {new Date(event.period.start_date).toLocaleDateString()} 〜 {new Date(event.period.end_date).toLocaleDateString()}
                      </p>
                      {event.max_discount_amount && (
                        <p className="text-gray-600 mt-1">上限: ¥{event.max_discount_amount.toLocaleString()}</p>
                      )}
                    </div>
                    <div>
                      <p className="text-gray-600">
                        併用: {event.allow_combination ? '可' : '不可'}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {isFormOpen && (
          <DiscountEventForm
            event={editingEvent}
            plans={plans}
            onClose={handleCloseForm}
            onSuccess={() => {
              queryClient.invalidateQueries(['discountEvents']);
              handleCloseForm();
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function DiscountEventForm({ event, plans, onClose, onSuccess }) {
  const [formData, setFormData] = useState(event || {
    event_name: '',
    discount_type: 'percentage',
    discount_value: 0,
    target_users: 'all',
    conditions: {},
    period: {
      start_date: new Date().toISOString().slice(0, 16),
      end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16),
    },
    allow_combination: false,
    max_discount_amount: null,
    user_display_text: '',
    is_active: true,
    priority: 0,
  });

  const mutation = useMutation({
    mutationFn: (data) => {
      if (event?.id) {
        return base44.entities.DiscountEvent.update(event.id, data);
      }
      return base44.entities.DiscountEvent.create(data);
    },
    onSuccess: () => {
      toast.success(event ? '割引イベントを更新しました' : '割引イベントを作成しました');
      onSuccess();
    },
    onError: (error) => {
      toast.error('エラーが発生しました: ' + error.message);
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    mutation.mutate(formData);
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="bg-white rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
        initial={{ scale: 0.9 }}
        animate={{ scale: 1 }}
        exit={{ scale: 0.9 }}
      >
        <form onSubmit={handleSubmit}>
          <div className="sticky top-0 bg-gradient-to-r from-pink-400 to-pink-500 text-white p-6 flex justify-between items-center rounded-t-3xl">
            <h2 className="text-2xl font-bold">
              {event ? '割引イベント編集' : '新規割引イベント'}
            </h2>
            <button type="button" onClick={onClose} className="hover:bg-white/20 p-2 rounded-lg">
              ✕
            </button>
          </div>

          <div className="p-6 space-y-6">
            {/* 基本情報 */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">基本情報</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>イベント名 *</Label>
                  <Input
                    value={formData.event_name}
                    onChange={(e) => setFormData({ ...formData, event_name: e.target.value })}
                    placeholder="例：アーリーバード割引"
                    required
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label>割引タイプ *</Label>
                    <Select
                      value={formData.discount_type}
                      onValueChange={(value) => setFormData({ ...formData, discount_type: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="fixed">定額（円）</SelectItem>
                        <SelectItem value="percentage">パーセント（%）</SelectItem>
                        <SelectItem value="pp_points">PP付与</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>
                      {formData.discount_type === 'percentage' ? '割引率（%）*' : '割引額（円）*'}
                    </Label>
                    <Input
                      type="number"
                      value={formData.discount_value}
                      onChange={(e) => setFormData({ ...formData, discount_value: Number(e.target.value) })}
                      placeholder={formData.discount_type === 'percentage' ? '10' : '2000'}
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label>対象ユーザー</Label>
                  <Select
                    value={formData.target_users}
                    onValueChange={(value) => setFormData({ ...formData, target_users: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">全員</SelectItem>
                      <SelectItem value="first_time">初回のみ</SelectItem>
                      <SelectItem value="repeat">リピーターのみ</SelectItem>
                      <SelectItem value="gacha_only">ガチャ予約のみ</SelectItem>
                      <SelectItem value="favorite_cast">お気に入り登録者のみ</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>ユーザー向け表示文言</Label>
                  <Textarea
                    value={formData.user_display_text}
                    onChange={(e) => setFormData({ ...formData, user_display_text: e.target.value })}
                    placeholder="例：早朝予約でお得！朝8時までのご予約で10%OFF"
                    rows={3}
                  />
                  <p className="text-xs text-gray-500 mt-1">予約画面でユーザーに表示される説明文</p>
                </div>
              </CardContent>
            </Card>

            {/* 適用期間 */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">適用期間</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label>開始日時 *</Label>
                    <Input
                      type="datetime-local"
                      value={formData.period?.start_date?.slice(0, 16)}
                      onChange={(e) => setFormData({
                        ...formData,
                        period: { ...formData.period, start_date: e.target.value }
                      })}
                      required
                    />
                  </div>
                  <div>
                    <Label>終了日時 *</Label>
                    <Input
                      type="datetime-local"
                      value={formData.period?.end_date?.slice(0, 16)}
                      onChange={(e) => setFormData({
                        ...formData,
                        period: { ...formData.period, end_date: e.target.value }
                      })}
                      required
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 詳細条件 */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">詳細条件（任意）</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>事前予約必須（時間）</Label>
                  <Input
                    type="number"
                    value={formData.conditions?.advance_booking_hours || ''}
                    onChange={(e) => setFormData({
                      ...formData,
                      conditions: { ...formData.conditions, advance_booking_hours: Number(e.target.value) || null }
                    })}
                    placeholder="例：24（前日まで）"
                  />
                  <p className="text-xs text-gray-500 mt-1">指定時間前までの予約が必要（例：24で前日まで）</p>
                </div>

                <div>
                  <Label>最小コース時間（分）</Label>
                  <Input
                    type="number"
                    value={formData.conditions?.minimum_duration || ''}
                    onChange={(e) => setFormData({
                      ...formData,
                      conditions: { ...formData.conditions, minimum_duration: Number(e.target.value) || null }
                    })}
                    placeholder="例：90"
                  />
                </div>

                <div>
                  <Label>最大割引額（円）</Label>
                  <Input
                    type="number"
                    value={formData.max_discount_amount || ''}
                    onChange={(e) => setFormData({ ...formData, max_discount_amount: Number(e.target.value) || null })}
                    placeholder="例：5000"
                  />
                  <p className="text-xs text-gray-500 mt-1">％割引の場合の上限金額</p>
                </div>
              </CardContent>
            </Card>

            {/* その他設定 */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">その他設定</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>他の割引との併用</Label>
                    <p className="text-xs text-gray-500">複数の割引を同時適用可能にする</p>
                  </div>
                  <Switch
                    checked={formData.allow_combination}
                    onCheckedChange={(checked) => setFormData({ ...formData, allow_combination: checked })}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>有効/無効</Label>
                    <p className="text-xs text-gray-500">即座に適用を開始/停止</p>
                  </div>
                  <Switch
                    checked={formData.is_active}
                    onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
                  />
                </div>

                <div>
                  <Label>優先順位</Label>
                  <Input
                    type="number"
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: Number(e.target.value) })}
                    placeholder="0"
                  />
                  <p className="text-xs text-gray-500 mt-1">数値が大きいほど優先（複数適用時）</p>
                </div>
              </CardContent>
            </Card>

            {/* 注意事項 */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex gap-3">
              <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-800">
                <p className="font-semibold mb-1">運用のヒント</p>
                <ul className="space-y-1 text-xs">
                  <li>• 併用不可を推奨（複雑化防止）</li>
                  <li>• ％割引には必ず上限額を設定</li>
                  <li>• ユーザー向け文言は丁寧に記載</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="sticky bottom-0 bg-white border-t p-6 rounded-b-3xl">
            <div className="flex gap-3">
              <Button type="button" variant="outline" onClick={onClose} className="flex-1">
                キャンセル
              </Button>
              <Button
                type="submit"
                disabled={mutation.isPending}
                className="flex-1 bg-gradient-to-r from-pink-400 to-pink-500"
              >
                {mutation.isPending ? '保存中...' : event ? '更新する' : '作成する'}
              </Button>
            </div>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}