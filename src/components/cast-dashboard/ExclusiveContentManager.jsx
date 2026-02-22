import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Plus, Edit2, Trash2, Eye, EyeOff, Image, Video, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { toast } from 'sonner';

export default function ExclusiveContentManager({ castId }) {
  const queryClient = useQueryClient();
  const [isCreating, setIsCreating] = useState(false);
  const [editingContent, setEditingContent] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    content_type: 'text',
    media_url: '',
    required_points: 1000,
    is_active: true,
  });

  // Fetch cast's exclusive content (using behind_the_scenes_media as proxy)
  const { data: cast } = useQuery({
    queryKey: ['cast', castId],
    queryFn: () => base44.entities.Cast.filter({ id: castId }).then(c => c[0]),
  });

  const exclusiveContent = cast?.behind_the_scenes_media || [];

  // Create/Update content
  const saveMutation = useMutation({
    mutationFn: async (data) => {
      const updatedMedia = editingContent
        ? exclusiveContent.map(c => c.url === editingContent.url ? data : c)
        : [...exclusiveContent, data];

      await base44.entities.Cast.update(castId, {
        behind_the_scenes_media: updatedMedia,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cast', castId] });
      toast.success(editingContent ? '更新しました' : '作成しました');
      resetForm();
    },
  });

  // Delete content
  const deleteMutation = useMutation({
    mutationFn: async (contentUrl) => {
      const updated = exclusiveContent.filter(c => c.url !== contentUrl);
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
      content: '',
      content_type: 'text',
      media_url: '',
      required_points: 1000,
      is_active: true,
    });
    setIsCreating(false);
    setEditingContent(null);
  };

  const handleEdit = (content) => {
    setEditingContent(content);
    setFormData({
      title: content.caption || '',
      content: content.caption || '',
      content_type: content.type,
      media_url: content.url,
      required_points: content.required_points || 1000,
      is_active: true,
    });
    setIsCreating(true);
  };

  const handleSave = () => {
    if (!formData.title || !formData.media_url) {
      toast.error('タイトルとメディアURLは必須です');
      return;
    }

    const contentData = {
      type: formData.content_type,
      url: formData.media_url,
      caption: formData.title,
      date: new Date().toISOString().split('T')[0],
      required_points: formData.required_points,
    };

    saveMutation.mutate(contentData);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Lock className="w-6 h-6 text-purple-600" />
          <h2 className="text-2xl font-bold text-gray-800">限定コンテンツ</h2>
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
      <AnimatePresence>
        {isCreating && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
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
                    placeholder="例：舞台裏の様子"
                  />
                </div>

                <div>
                  <Label>コンテンツタイプ</Label>
                  <div className="flex gap-3 mt-2">
                    {[
                      { value: 'photo', icon: Image, label: '写真' },
                      { value: 'video', icon: Video, label: '動画' },
                    ].map((type) => (
                      <button
                        key={type.value}
                        onClick={() => setFormData({ ...formData, content_type: type.value })}
                        className={`flex-1 p-3 rounded-lg border-2 transition-all ${
                          formData.content_type === type.value
                            ? 'border-purple-500 bg-purple-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <type.icon className="w-5 h-5 mx-auto mb-1" />
                        <span className="text-sm font-medium">{type.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <Label>メディアURL</Label>
                  <Input
                    value={formData.media_url}
                    onChange={(e) => setFormData({ ...formData, media_url: e.target.value })}
                    placeholder="https://..."
                  />
                </div>

                <div>
                  <Label>必要ポイント（解放条件）</Label>
                  <Input
                    type="number"
                    value={formData.required_points}
                    onChange={(e) => setFormData({ ...formData, required_points: parseInt(e.target.value) })}
                    placeholder="1000"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    このポイント以上応援したファンに公開されます
                  </p>
                </div>

                <div className="flex gap-3 pt-4">
                  <Button
                    onClick={handleSave}
                    disabled={saveMutation.isPending}
                    className="flex-1"
                  >
                    {saveMutation.isPending ? '保存中...' : '保存'}
                  </Button>
                  <Button
                    onClick={resetForm}
                    variant="outline"
                    className="flex-1"
                  >
                    キャンセル
                  </Button>
                </div>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Content List */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {exclusiveContent.length === 0 ? (
          <Card className="col-span-full p-12 text-center">
            <Lock className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">まだ限定コンテンツがありません</p>
            <p className="text-sm text-gray-400 mt-2">上のボタンから作成しましょう</p>
          </Card>
        ) : (
          exclusiveContent.map((content, idx) => (
            <motion.div
              key={content.url}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.1 }}
            >
              <Card className="overflow-hidden hover:shadow-lg transition-all">
                {/* Preview */}
                <div className="relative h-48 bg-gray-100">
                  {content.type === 'photo' ? (
                    <img src={content.url} alt={content.caption} className="w-full h-full object-cover" />
                  ) : (
                    <div className="flex items-center justify-center h-full bg-gray-200">
                      <Video className="w-12 h-12 text-gray-400" />
                    </div>
                  )}
                  <div className="absolute top-2 right-2 bg-purple-500 text-white px-2 py-1 rounded-full text-xs font-medium">
                    {content.required_points || 1000}pt
                  </div>
                </div>

                {/* Info */}
                <div className="p-4">
                  <h4 className="font-bold text-gray-800 mb-2">{content.caption || '無題'}</h4>
                  <p className="text-xs text-gray-500 mb-3">{content.date}</p>

                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleEdit(content)}
                      className="flex-1"
                    >
                      <Edit2 className="w-4 h-4 mr-1" />
                      編集
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        if (confirm('本当に削除しますか？')) {
                          deleteMutation.mutate(content.url);
                        }
                      }}
                      className="text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}