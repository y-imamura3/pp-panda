import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useMutation, useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { ChevronLeft, Save, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import SkillsManager from '../components/cast/SkillsManager';
import ScheduleManager from '../components/cast/ScheduleManager';

export default function CastProfileEdit() {
  const [user, setUser] = useState(null);
  const [castInfo, setCastInfo] = useState(null);
  const [formData, setFormData] = useState({});
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  useEffect(() => {
    base44.auth.me().then(u => {
      setUser(u);
    }).catch(() => {
      base44.auth.redirectToLogin();
    });
  }, []);

  const { data: casts = [] } = useQuery({
    queryKey: ['casts'],
    queryFn: () => base44.entities.Cast.list(),
    enabled: !!user,
  });

  useEffect(() => {
    if (casts.length > 0) {
      // In a real app, match cast by owner_email or user role
      const cast = casts[0];
      setCastInfo(cast);
      setFormData(cast);
    }
  }, [casts]);

  const updateMutation = useMutation({
    mutationFn: (data) => base44.entities.Cast.update(castInfo.id, data),
    onSuccess: () => {
      setSuccessMessage('プロフィールを更新しました！');
      setTimeout(() => setSuccessMessage(null), 3000);
    },
    onError: (err) => setError(err.message),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setError(null);
    updateMutation.mutate(formData);
  };

  if (!castInfo) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-900 to-black flex items-center justify-center">
        <p className="text-white">読み込み中...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-800 to-black">
      {/* Header */}
      <div className="bg-black/50 border-b border-gray-700 sticky top-0 z-10 backdrop-blur-md">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <Link
              to={createPageUrl('CastAnalytics')}
              className="text-gray-400 hover:text-white transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-white font-bold text-xl">プロフィール編集</h1>
              <p className="text-gray-400 text-sm">{castInfo.name}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-3xl mx-auto">
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Messages */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-red-900/20 border border-red-700 rounded-lg p-4 flex items-start gap-3"
              >
                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                <p className="text-red-200 text-sm">{error}</p>
              </motion.div>
            )}

            {successMessage && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-green-900/20 border border-green-700 rounded-lg p-4 flex items-start gap-3"
              >
                <p className="text-green-200 text-sm">✅ {successMessage}</p>
              </motion.div>
            )}

            {/* Basic Info Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-8 border border-gray-700"
            >
              <h2 className="text-2xl font-bold text-white mb-6">基本情報</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="text-gray-300 text-sm mb-2 block">自己紹介メッセージ</label>
                  <Textarea
                    value={formData.message || ''}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    rows={4}
                    className="bg-gray-700 border-gray-600 text-white"
                    placeholder="あなたについて自由に書いてください"
                  />
                </div>

                <div>
                  <label className="text-gray-300 text-sm mb-2 block">今日の気分・メッセージ</label>
                  <Input
                    value={formData.mood_message || ''}
                    onChange={(e) => setFormData({ ...formData, mood_message: e.target.value })}
                    className="bg-gray-700 border-gray-600 text-white"
                    placeholder="今日の気分をお知らせください"
                  />
                  <p className="text-gray-400 text-xs mt-1">毎日更新できます</p>
                </div>

                <div>
                  <label className="text-gray-300 text-sm mb-2 block">出勤予定</label>
                  <Textarea
                    value={formData.schedule || ''}
                    onChange={(e) => setFormData({ ...formData, schedule: e.target.value })}
                    rows={2}
                    className="bg-gray-700 border-gray-600 text-white"
                    placeholder="今週の出勤予定を記入してください"
                  />
                </div>
              </div>
            </motion.div>

            {/* Skills Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-8 border border-gray-700"
            >
              <h2 className="text-2xl font-bold text-white mb-6">スキル・得意な話題</h2>
              <SkillsManager
                currentSkills={formData.skills || []}
                onChange={(skills) => setFormData({ ...formData, skills })}
              />
            </motion.div>

            {/* Schedule Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-8 border border-gray-700"
            >
              <h2 className="text-2xl font-bold text-white mb-6">週間スケジュール</h2>
              <ScheduleManager
                currentSchedule={formData.schedule_entries || []}
                onChange={(schedule_entries) => setFormData({ ...formData, schedule_entries })}
              />
            </motion.div>

            {/* Submit Button */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex gap-4 pt-6"
            >
              <Link
                to={createPageUrl('CastAnalytics')}
                className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-3 rounded-lg font-medium text-center transition-colors"
              >
                戻る
              </Link>
              <Button
                type="submit"
                className="flex-1 bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white py-3 text-base"
                disabled={updateMutation.isPending}
              >
                <Save className="w-5 h-5 mr-2" />
                {updateMutation.isPending ? '保存中...' : '保存する'}
              </Button>
            </motion.div>
          </form>
        </div>
      </div>
    </div>
  );
}