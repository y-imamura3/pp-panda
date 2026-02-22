import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Edit3, Save, X } from 'lucide-react';
import CastFormEnhanced from '../admin/CastFormEnhanced';

export default function ProfileSection({ cast, onUpdate }) {
  const [isEditing, setIsEditing] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">{cast.name}</h1>
          <p className="text-gray-600 mt-1">{cast.personality}</p>
        </div>
        <Button
          onClick={() => setIsEditing(true)}
          className="gap-2 bg-gradient-to-r from-pink-400 to-pink-500"
        >
          <Edit3 className="w-4 h-4" />
          プロフィール編集
        </Button>
      </div>

      {/* Profile Overview Cards */}
      <div className="grid md:grid-cols-3 gap-4">
        <Card className="p-6 border-pink-100">
          <p className="text-sm text-gray-600 mb-2">年齢</p>
          <p className="text-3xl font-bold text-gray-800">{cast.age || '-'}</p>
        </Card>
        <Card className="p-6 border-pink-100">
          <p className="text-sm text-gray-600 mb-2">身長</p>
          <p className="text-3xl font-bold text-gray-800">{cast.height ? `${cast.height}cm` : '-'}</p>
        </Card>
        <Card className="p-6 border-pink-100">
          <p className="text-sm text-gray-600 mb-2">バスト</p>
          <p className="text-3xl font-bold text-gray-800">{cast.bust || '-'}</p>
        </Card>
      </div>

      {/* Detailed Info */}
      <Card className="p-8 border-pink-100">
        <h2 className="text-xl font-bold text-gray-800 mb-6">プロフィール詳細</h2>
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <Label className="font-semibold text-gray-700 mb-2 block">自己紹介</Label>
            <p className="text-gray-700 leading-relaxed text-sm">{cast.message || '未設定'}</p>
          </div>
          <div>
            <Label className="font-semibold text-gray-700 mb-2 block">得意な話題</Label>
            <div className="flex flex-wrap gap-2">
              {cast.tags?.length > 0 ? (
                cast.tags.map((tag, idx) => (
                  <span key={idx} className="bg-pink-100 text-pink-700 px-3 py-1 rounded-full text-xs font-medium">
                    {tag}
                  </span>
                ))
              ) : (
                <span className="text-gray-500 text-sm">未設定</span>
              )}
            </div>
          </div>
          {cast.time_together && (
            <div className="md:col-span-2">
              <Label className="font-semibold text-gray-700 mb-2 block">一緒にいるときの時間感</Label>
              <p className="text-gray-700 leading-relaxed text-sm italic">"{cast.time_together}"</p>
            </div>
          )}
          {cast.cast_commitment && (
            <div className="md:col-span-2">
              <Label className="font-semibold text-gray-700 mb-2 block">大切にしていること</Label>
              <p className="text-gray-700 leading-relaxed text-sm">{cast.cast_commitment}</p>
            </div>
          )}
        </div>
      </Card>

      {/* Photos & Media */}
      {cast.photo_url && (
        <Card className="p-8 border-pink-100">
          <h2 className="text-xl font-bold text-gray-800 mb-4">プロフィール写真</h2>
          <div className="relative w-full max-w-xs h-64 rounded-xl overflow-hidden bg-gradient-to-br from-pink-100 to-pink-50">
            <img src={cast.photo_url} alt={cast.name} className="w-full h-full object-cover" />
          </div>
        </Card>
      )}

      {cast.gallery_photos?.length > 0 && (
        <Card className="p-8 border-pink-100">
          <h2 className="text-xl font-bold text-gray-800 mb-4">ギャラリー ({cast.gallery_photos.length})</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {cast.gallery_photos.map((photo, idx) => (
              <div key={idx} className="aspect-square rounded-lg overflow-hidden bg-gray-200">
                <img src={photo.url} alt={`gallery-${idx}`} className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Edit Modal */}
      {isEditing && (
        <CastFormEnhanced
          cast={cast}
          onClose={() => setIsEditing(false)}
          onSuccess={() => {
            setIsEditing(false);
            onUpdate();
          }}
        />
      )}
    </motion.div>
  );
}