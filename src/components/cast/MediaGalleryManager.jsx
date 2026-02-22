import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Upload, Image as ImageIcon, Video } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

export default function MediaGalleryManager({ currentMedia = [], onChange }) {
  const [mediaList, setMediaList] = useState(currentMedia);
  const [showForm, setShowForm] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);
  const [formData, setFormData] = useState({
    url: '',
    caption: '',
  });

  const handleAdd = () => {
    if (!formData.url.trim()) {
      alert('URLを入力してください');
      return;
    }

    if (editingIndex !== null) {
      const updated = [...mediaList];
      updated[editingIndex] = formData;
      setMediaList(updated);
      setEditingIndex(null);
    } else {
      setMediaList([...mediaList, formData]);
    }

    setFormData({ url: '', caption: '' });
    setShowForm(false);
    onChange([...mediaList, formData]);
  };

  const handleEdit = (index) => {
    setFormData(mediaList[index]);
    setEditingIndex(index);
    setShowForm(true);
  };

  const handleDelete = (index) => {
    const updated = mediaList.filter((_, i) => i !== index);
    setMediaList(updated);
    onChange(updated);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label className="text-gray-700 font-medium">ギャラリー写真 &amp; 動画</Label>
        <Button
          type="button"
          onClick={() => {
            setFormData({ url: '', caption: '' });
            setEditingIndex(null);
            setShowForm(!showForm);
          }}
          size="sm"
          variant="outline"
          className="gap-2"
        >
          <Plus className="w-4 h-4" />
          メディア追加
        </Button>
      </div>

      {/* Add/Edit Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-4 space-y-3"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <div>
              <Label className="text-sm font-medium text-gray-700">メディアURL</Label>
              <Input
                placeholder="写真またはYouTube/Vimeoの動画URL"
                value={formData.url}
                onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                className="border-blue-300 text-sm"
              />
              <p className="text-xs text-gray-500 mt-1">
                画像ファイルのURL、またはYouTube/Vimeoの動画リンク
              </p>
            </div>

            <div>
              <Label className="text-sm font-medium text-gray-700">説明（任意）</Label>
              <Textarea
                placeholder="このメディアについての説明"
                value={formData.caption}
                onChange={(e) => setFormData({ ...formData, caption: e.target.value })}
                rows={2}
                className="border-blue-300 text-sm"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <Button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingIndex(null);
                }}
                variant="outline"
                size="sm"
                className="flex-1"
              >
                キャンセル
              </Button>
              <Button
                type="button"
                onClick={handleAdd}
                size="sm"
                className="flex-1 bg-blue-600 hover:bg-blue-700"
              >
                {editingIndex !== null ? '更新' : '追加'}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Media Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {mediaList.map((media, index) => {
          const isVideo = media.url.includes('youtube.com') || media.url.includes('vimeo.com');
          return (
            <motion.div
              key={index}
              className="relative group rounded-lg overflow-hidden border-2 border-gray-200 hover:border-blue-400 transition-all"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              {/* Thumbnail */}
              <div className="aspect-square bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center relative overflow-hidden">
                {isVideo ? (
                  <>
                    <Video className="w-8 h-8 text-gray-400 z-10" />
                    {media.url.includes('youtube.com') && (
                      <img
                        src={`https://img.youtube.com/vi/${new URL(media.url).searchParams.get('v')}/default.jpg`}
                        alt="thumbnail"
                        className="absolute inset-0 w-full h-full object-cover -z-10"
                        onError={() => {}}
                      />
                    )}
                  </>
                ) : (
                  <img
                    src={media.url}
                    alt={media.caption || 'gallery'}
                    className="w-full h-full object-cover"
                    onError={() => {}}
                  />
                )}
              </div>

              {/* Overlay */}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition-all flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
                <Button
                  type="button"
                  onClick={() => handleEdit(index)}
                  size="sm"
                  variant="secondary"
                  className="gap-1"
                >
                  編集
                </Button>
                <Button
                  type="button"
                  onClick={() => handleDelete(index)}
                  size="sm"
                  variant="destructive"
                  className="gap-1"
                >
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>

              {/* Caption */}
              {media.caption && (
                <div className="absolute bottom-0 left-0 right-0 bg-black/70 text-white text-xs p-2 truncate">
                  {media.caption}
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      {mediaList.length === 0 && !showForm && (
        <div className="text-center py-8 text-gray-500 text-sm">
          メディアがまだありません
        </div>
      )}
    </div>
  );
}