import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Lock, Plus, Edit2, Trash2, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { toast } from 'sonner';

const LEVEL_NAMES = ['新人', 'ファン', '常連', 'サポーター', 'VIP', 'レジェンド', 'マスター', '神推し'];

export default function LevelBasedContentManager({ castId }) {
  const queryClient = useQueryClient();
  const [isCreating, setIsCreating] = useState(false);
  const [editingContent, setEditingContent] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    content_type: 'text',
    content_url: '',
    required_level: 3,
  });

  const { data: cast } = useQuery({
    queryKey: ['cast', castId],
    queryFn: () => base44.entities.Cast.filter({ id: castId }).then(c => c[0]),
  });

  // Use a custom field for level-based content
  const levelContent = cast?.behind_the_scenes_media?.filter(m => m.required_level) || [];

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      const allMedia = cast?.behind_the_scenes_media || [];
      const updated = editingContent
        ? allMedia.map(m => m.url === editingContent.url ? { ...data, required_level: formData.required_level } : m)
        : [...allMedia, { ...data, required_level: formData.required_level, date: new Date().toISOString().split('T')[0] }];

      await base44.entities.Cast.update(castId, {
        behind_the_scenes_media: updated,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cast', castId] });
      toast.success(editingContent ? '更新しました' : '作成しました');
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (contentUrl) => {
      const allMedia = cast?.behind_the_scenes_media || [];
      const updated = allMedia.filter(m => m.url !== contentUrl);
      await base44.entities.Cast.update(castId, {
        behind_the_scenes_media: updated,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cast', castId] });
      toast.success('削除しました');
    },
  });

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      content_type: 'text',
      content_url: '',
      required_level: 3,
    });
    setIsCreating(false);
    setEditingContent(null);
  };

  const handleSave = () => {
    if (!formData.title || !formData.content_url) {
      toast.error('タイトルとURLは必須です');
      return;
    }

    const contentData = {
      type: formData.content_type,
      url: formData.content_url,
      caption: formData.title,
      thumbnail_url: formData.content_type === 'video' ? formData.thumbnail_url : undefined,
    };

    saveMutation.mutate(contentData);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Shield className="w-6 h-6 text-purple-600" />
          <h2 className="text-2xl font-bold text-gray-800">レベル別限定コンテンツ</h2>
        </div>
        <Button
          onClick={() => setIsCreating(!isCreating)}
          className="bg-gradient-to-r from-purple-500 to-pink-500"
        >
          <Plus className="w-4 h-4 mr-2" />
          新規作成
        </Button>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
        <p className="text-sm text-gray-700">
          <strong>レベル別コンテンツ:</strong> ファンのレベルに応じて解放されるコンテンツを作成できます。
          高レベルのファンにだけ特別なメッセージや写真を公開しましょう。
        </p>
      </div>

      {/* Create/Edit Form */}
      {isCreating && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
        >
          <Card className="p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4">
              {editingContent ? 'コンテンツを編集' : '新しいコンテンツを作成'}
            </h3>
            <div className="space-y-4">
              <div>
                <Label>タイトル</Label>
                <Input
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="例：レベル5到達ありがとう！"
                />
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
                <p className="text-xs text-gray-500 mt-1">
                  このレベル以上のファンに公開されます
                </p>
              </div>

              <div>
                <Label>タイプ</Label>
                <div className="flex gap-3 mt-2">
                  <button
                    onClick={() => setFormData({ ...formData, content_type: 'photo' })}
                    className={`flex-1 p-3 rounded-lg border-2 transition-all ${
                      formData.content_type === 'photo'
                        ? 'border-purple-500 bg-purple-50'
                        : 'border-gray-200'
                    }`}
                  >
                    📷 写真
                  </button>
                  <button
                    onClick={() => setFormData({ ...formData, content_type: 'video' })}
                    className={`flex-1 p-3 rounded-lg border-2 transition-all ${
                      formData.content_type === 'video'
                        ? 'border-purple-500 bg-purple-50'
                        : 'border-gray-200'
                    }`}
                  >
                    🎥 動画
                  </button>
                </div>
              </div>

              <div>
                <Label>メディアURL</Label>
                <Input
                  value={formData.content_url}
                  onChange={(e) => setFormData({ ...formData, content_url: e.target.value })}
                  placeholder="https://..."
                />
              </div>

              <div className="flex gap-3 pt-4">
                <Button onClick={handleSave} disabled={saveMutation.isPending} className="flex-1">
                  {saveMutation.isPending ? '保存中...' : '保存'}
                </Button>
                <Button onClick={resetForm} variant="outline" className="flex-1">
                  キャンセル
                </Button>
              </div>
            </div>
          </Card>
        </motion.div>
      )}

      {/* Content List */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {levelContent.length === 0 ? (
          <Card className="col-span-full p-12 text-center">
            <Lock className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">まだレベル別コンテンツがありません</p>
          </Card>
        ) : (
          levelContent.map((content, idx) => (
            <Card key={content.url} className="overflow-hidden">
              <div className="relative h-48 bg-gray-100">
                {content.type === 'photo' ? (
                  <img src={content.url} alt={content.caption} className="w-full h-full object-cover" />
                ) : (
                  <div className="flex items-center justify-center h-full bg-gray-200">
                    🎥
                  </div>
                )}
                <div className="absolute top-2 right-2 bg-purple-500 text-white px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                  <Shield className="w-3 h-3" />
                  Lv.{content.required_level}+
                </div>
              </div>
              <div className="p-4">
                <h4 className="font-bold text-gray-800 mb-2">{content.caption}</h4>
                <p className="text-xs text-gray-500 mb-3">
                  {LEVEL_NAMES[content.required_level - 1]}以上限定
                </p>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setEditingContent(content);
                      setFormData({
                        title: content.caption,
                        content_type: content.type,
                        content_url: content.url,
                        required_level: content.required_level,
                      });
                      setIsCreating(true);
                    }}
                    className="flex-1"
                  >
                    <Edit2 className="w-4 h-4 mr-1" />
                    編集
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      if (confirm('削除しますか？')) {
                        deleteMutation.mutate(content.url);
                      }
                    }}
                    className="text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}