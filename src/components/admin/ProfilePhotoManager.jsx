import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Upload, GripVertical, Eye, EyeOff, Image as ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { base44 } from '@/api/base44Client';

export default function ProfilePhotoManager({ currentPhotos = [], onChange }) {
  const [photos, setPhotos] = useState(
    currentPhotos.map((photo, index) => ({
      ...photo,
      order: photo.order ?? index,
      is_public: photo.is_public ?? true,
    })).sort((a, b) => a.order - b.order)
  );
  const [uploading, setUploading] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState(null);

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    setUploading(true);
    try {
      const uploadPromises = files.map(file => 
        base44.integrations.Core.UploadFile({ file })
      );
      
      const results = await Promise.all(uploadPromises);
      
      const newPhotos = results.map((result, index) => ({
        url: result.file_url,
        caption: '',
        order: photos.length + index,
        is_public: true,
      }));

      const updated = [...photos, ...newPhotos];
      setPhotos(updated);
      onChange(updated);
    } catch (error) {
      alert('アップロードに失敗しました: ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = (index) => {
    const updated = photos.filter((_, i) => i !== index)
      .map((photo, i) => ({ ...photo, order: i }));
    setPhotos(updated);
    onChange(updated);
  };

  const handleTogglePublic = (index) => {
    const updated = [...photos];
    updated[index] = { ...updated[index], is_public: !updated[index].is_public };
    setPhotos(updated);
    onChange(updated);
  };

  const handleCaptionChange = (index, caption) => {
    const updated = [...photos];
    updated[index] = { ...updated[index], caption };
    setPhotos(updated);
    onChange(updated);
  };

  const handleDragStart = (index) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;

    const updated = [...photos];
    const draggedItem = updated[draggedIndex];
    updated.splice(draggedIndex, 1);
    updated.splice(index, 0, draggedItem);

    // 順序を再計算
    updated.forEach((photo, i) => {
      photo.order = i;
    });

    setPhotos(updated);
    setDraggedIndex(index);
    onChange(updated);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label className="text-gray-700 font-medium">プロフィール画像（複数可）</Label>
        <div className="flex gap-2">
          <label className="cursor-pointer">
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
              disabled={uploading}
            />
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="gap-2"
              disabled={uploading}
              asChild
            >
              <span>
                <Upload className="w-4 h-4" />
                {uploading ? 'アップロード中...' : '画像アップロード'}
              </span>
            </Button>
          </label>
        </div>
      </div>

      <p className="text-xs text-gray-500">
        ドラッグ&ドロップで並び替え可能。目のアイコンで公開/非公開を切り替えられます。
      </p>

      {/* Photo Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <AnimatePresence>
          {photos.map((photo, index) => (
            <motion.div
              key={index}
              draggable
              onDragStart={() => handleDragStart(index)}
              onDragOver={(e) => handleDragOver(e, index)}
              onDragEnd={handleDragEnd}
              className={`relative group rounded-lg overflow-hidden border-2 ${
                photo.is_public ? 'border-gray-200' : 'border-red-300 bg-red-50'
              } hover:border-blue-400 transition-all cursor-move ${
                draggedIndex === index ? 'opacity-50' : ''
              }`}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
            >
              {/* Drag Handle */}
              <div className="absolute top-2 left-2 z-20 bg-white/80 rounded p-1 cursor-grab active:cursor-grabbing">
                <GripVertical className="w-4 h-4 text-gray-600" />
              </div>

              {/* Order Badge */}
              <div className="absolute top-2 right-2 z-20 bg-blue-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">
                {index + 1}
              </div>

              {/* Public/Private Badge */}
              {!photo.is_public && (
                <div className="absolute top-10 right-2 z-20 bg-red-600 text-white text-xs px-2 py-1 rounded">
                  非公開
                </div>
              )}

              {/* Image */}
              <div className="aspect-square bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center relative overflow-hidden">
                {photo.url ? (
                  <img
                    src={photo.url}
                    alt={photo.caption || `Photo ${index + 1}`}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100"%3E%3Crect width="100" height="100" fill="%23ddd"/%3E%3Ctext x="50%25" y="50%25" text-anchor="middle" dy=".3em" fill="%23999"%3E画像エラー%3C/text%3E%3C/svg%3E';
                    }}
                  />
                ) : (
                  <ImageIcon className="w-12 h-12 text-gray-400" />
                )}
              </div>

              {/* Controls Overlay */}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/60 transition-all flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
                <Button
                  type="button"
                  onClick={() => handleTogglePublic(index)}
                  size="sm"
                  variant="secondary"
                  className="gap-1"
                  title={photo.is_public ? '非公開にする' : '公開する'}
                >
                  {photo.is_public ? (
                    <Eye className="w-4 h-4" />
                  ) : (
                    <EyeOff className="w-4 h-4" />
                  )}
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

              {/* Caption Input */}
              <div className="absolute bottom-0 left-0 right-0 bg-white/95 p-2">
                <Input
                  placeholder="キャプション（任意）"
                  value={photo.caption || ''}
                  onChange={(e) => handleCaptionChange(index, e.target.value)}
                  className="text-xs h-7"
                  onClick={(e) => e.stopPropagation()}
                />
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {photos.length === 0 && (
        <div className="text-center py-12 border-2 border-dashed border-gray-300 rounded-lg">
          <ImageIcon className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-500 text-sm">画像をアップロードしてください</p>
        </div>
      )}
    </div>
  );
}