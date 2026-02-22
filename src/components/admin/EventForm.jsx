import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card } from '@/components/ui/card';
import { ArrowLeft, Save } from 'lucide-react';
import { toast } from 'sonner';

export default function EventForm({ event, casts, onClose }) {
  const [formData, setFormData] = useState(event || {
    title: '',
    description: '',
    event_type: 'live_stream',
    event_date: '',
    duration_minutes: 60,
    cast_ids: [],
    max_participants: null,
    points_required: 0,
    stream_url: '',
    location: '',
    status: 'upcoming',
    thumbnail_url: '',
    is_featured: false,
    tags: [],
  });

  const queryClient = useQueryClient();

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (event?.id) {
        return await base44.entities.Event.update(event.id, data);
      } else {
        return await base44.entities.Event.create(data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      toast.success(event ? 'イベントを更新しました' : 'イベントを作成しました');
      onClose();
    },
    onError: (error) => {
      toast.error('保存に失敗しました');
      console.error(error);
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    saveMutation.mutate(formData);
  };

  const toggleCast = (castId) => {
    setFormData(prev => ({
      ...prev,
      cast_ids: prev.cast_ids?.includes(castId)
        ? prev.cast_ids.filter(id => id !== castId)
        : [...(prev.cast_ids || []), castId]
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex items-center gap-4 mb-6">
        <Button type="button" variant="outline" onClick={onClose}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          戻る
        </Button>
        <h2 className="text-2xl font-bold">
          {event ? 'イベント編集' : '新規イベント作成'}
        </h2>
      </div>

      <Card className="p-6 space-y-6">
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <Label>イベントタイトル *</Label>
            <Input
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
            />
          </div>

          <div>
            <Label>イベントタイプ</Label>
            <Select
              value={formData.event_type}
              onValueChange={(value) => setFormData({ ...formData, event_type: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="live_stream">ライブ配信</SelectItem>
                <SelectItem value="meet_greet">交流会</SelectItem>
                <SelectItem value="special_event">特別イベント</SelectItem>
                <SelectItem value="workshop">ワークショップ</SelectItem>
                <SelectItem value="party">パーティー</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>開催日時 *</Label>
            <Input
              type="datetime-local"
              value={formData.event_date ? new Date(formData.event_date).toISOString().slice(0, 16) : ''}
              onChange={(e) => setFormData({ ...formData, event_date: e.target.value })}
              required
            />
          </div>

          <div>
            <Label>時間（分）</Label>
            <Input
              type="number"
              value={formData.duration_minutes}
              onChange={(e) => setFormData({ ...formData, duration_minutes: parseInt(e.target.value) })}
            />
          </div>

          <div>
            <Label>最大参加者数</Label>
            <Input
              type="number"
              value={formData.max_participants || ''}
              onChange={(e) => setFormData({ ...formData, max_participants: e.target.value ? parseInt(e.target.value) : null })}
              placeholder="無制限の場合は空欄"
            />
          </div>

          <div>
            <Label>必要ポイント</Label>
            <Input
              type="number"
              value={formData.points_required}
              onChange={(e) => setFormData({ ...formData, points_required: parseInt(e.target.value) })}
            />
          </div>

          <div>
            <Label>ステータス</Label>
            <Select
              value={formData.status}
              onValueChange={(value) => setFormData({ ...formData, status: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="upcoming">開催予定</SelectItem>
                <SelectItem value="live">配信中</SelectItem>
                <SelectItem value="completed">終了</SelectItem>
                <SelectItem value="cancelled">キャンセル</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>サムネイルURL</Label>
            <Input
              value={formData.thumbnail_url || ''}
              onChange={(e) => setFormData({ ...formData, thumbnail_url: e.target.value })}
              placeholder="https://..."
            />
          </div>
        </div>

        <div>
          <Label>説明</Label>
          <Textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            rows={4}
          />
        </div>

        <div>
          <Label>配信URL（ライブ配信の場合）</Label>
          <Input
            value={formData.stream_url || ''}
            onChange={(e) => setFormData({ ...formData, stream_url: e.target.value })}
            placeholder="https://..."
          />
        </div>

        <div>
          <Label>開催場所（オフラインの場合）</Label>
          <Input
            value={formData.location || ''}
            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
          />
        </div>

        <div>
          <div className="flex items-center gap-2 mb-3">
            <input
              type="checkbox"
              checked={formData.is_featured}
              onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
              className="w-4 h-4"
            />
            <Label>注目イベントとして表示</Label>
          </div>
        </div>

        <div>
          <Label className="mb-3 block">出演キャスト</Label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {casts.map((cast) => (
              <button
                key={cast.id}
                type="button"
                onClick={() => toggleCast(cast.id)}
                className={`p-3 rounded-lg border-2 transition-all text-left ${
                  formData.cast_ids?.includes(cast.id)
                    ? 'border-blue-400 bg-blue-50'
                    : 'border-gray-200 hover:border-blue-300'
                }`}
              >
                <p className="font-medium text-sm">{cast.name}</p>
                {cast.personality && (
                  <p className="text-xs text-gray-600 truncate">{cast.personality}</p>
                )}
              </button>
            ))}
          </div>
        </div>

        <div>
          <Label>タグ（カンマ区切り）</Label>
          <Input
            value={formData.tags?.join(', ') || ''}
            onChange={(e) => setFormData({ 
              ...formData, 
              tags: e.target.value.split(',').map(t => t.trim()).filter(Boolean)
            })}
            placeholder="例: 配信, 交流会, 特別企画"
          />
          <p className="text-xs text-gray-500 mt-1">タグをカンマで区切って入力してください</p>
        </div>
      </Card>

      <div className="flex gap-3">
        <Button type="button" variant="outline" onClick={onClose}>
          キャンセル
        </Button>
        <Button type="submit" disabled={saveMutation.isPending}>
          <Save className="w-4 h-4 mr-2" />
          {saveMutation.isPending ? '保存中...' : '保存'}
        </Button>
      </div>
    </form>
  );
}