import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { X, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import CastProfileTemplateGuide from './CastProfileTemplateGuide';
import CastTagManager from './CastTagManager';
import SkillsManager from '../cast/SkillsManager';
import ScheduleManager from '../cast/ScheduleManager';
import MediaGalleryManager from '../cast/MediaGalleryManager';
import ProfilePhotoManager from './ProfilePhotoManager';

const distanceTypeLabels = {
  slowly: 'ゆっくり近づくタイプ',
  natural: '自然と距離が縮まるタイプ',
  friendly: '最初からフレンドリー',
};

export default function CastFormEnhanced({ cast, onClose, onSuccess }) {
  const [formData, setFormData] = useState(cast || {
    name: '',
    nickname: '',
    age: '',
    height: '',
    bust: '',
    bust_texture: '',
    personality: '',
    personality_detail: '',
    message: '',
    time_together: '',
    distance_type: 'slowly',
    distance_notes: '',
    cast_commitment: '',
    panda_characteristics: '',
    first_time_message: '',
    video_url: '',
    photo_url: '',
    gallery_photos: [],
    tags: [],
    skills: [],
    schedule_entries: [],
    booking_personal_message: '',
    status: 'Available',
    is_public: true,
    join_date: '',
  });
  const [error, setError] = useState(null);
  const [showTemplate, setShowTemplate] = useState(false);

  const createMutation = useMutation({
    mutationFn: () => base44.entities.Cast.create(formData),
    onSuccess: onSuccess,
    onError: (err) => setError(err.message),
  });

  const updateMutation = useMutation({
    mutationFn: () => base44.entities.Cast.update(cast.id, formData),
    onSuccess: onSuccess,
    onError: (err) => setError(err.message),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setError(null);
    if (cast) {
      updateMutation.mutate();
    } else {
      createMutation.mutate();
    }
  };

  return (
    <motion.div
      className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      onClick={onClose}
    >
      <motion.div
        className="bg-white rounded-2xl max-w-4xl w-full max-h-[95vh] overflow-y-auto shadow-2xl"
        initial={{ scale: 0.9 }}
        animate={{ scale: 1 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-pink-500 to-pink-600 px-8 py-6 flex items-center justify-between shadow-lg">
          <h2 className="text-white font-bold text-2xl">
            {cast ? `${cast.name}を編集` : 'キャスト登録'}
          </h2>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-0">
          {/* Left: Template Guide */}
          <div className="lg:col-span-1 bg-gray-50 border-r border-gray-200 p-6 max-h-[calc(95vh-100px)] overflow-y-auto">
            <div className="mb-6 pb-6 border-b border-gray-200">
              <Button
                onClick={() => setShowTemplate(!showTemplate)}
                variant={showTemplate ? 'default' : 'outline'}
                className="w-full gap-2"
              >
                {showTemplate ? '入力フォーム表示' : 'テンプレ表示'}
              </Button>
            </div>
            {showTemplate && <CastProfileTemplateGuide />}
          </div>

          {/* Right: Form */}
          <form onSubmit={handleSubmit} className="lg:col-span-2 p-8 space-y-6">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-start gap-3">
                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                {error}
              </div>
            )}

            {/* Section A: 基本情報 */}
            <section>
              <h3 className="text-lg font-bold text-gray-800 mb-4 pb-3 border-b border-pink-200">
                基本情報
              </h3>

              <div className="mt-4 mb-4">
                <Label className="text-gray-700 font-medium flex items-center gap-2">
                  公開設定
                </Label>
                <div className="flex items-center gap-4 mt-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="is_public"
                      checked={formData.is_public === true}
                      onChange={() => setFormData({ ...formData, is_public: true })}
                      className="w-4 h-4"
                    />
                    <span className="text-gray-700">公開</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="is_public"
                      checked={formData.is_public === false}
                      onChange={() => setFormData({ ...formData, is_public: false })}
                      className="w-4 h-4"
                    />
                    <span className="text-gray-700">非公開</span>
                  </label>
                </div>
                <p className="text-xs text-gray-500 mt-1">非公開にするとキャスト一覧に表示されません</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-gray-700 font-medium">名前 *</Label>
                  <Input
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="border-gray-300"
                  />
                </div>
                <div>
                  <Label className="text-gray-700 font-medium">ニックネーム（パンダ名） *</Label>
                  <Input
                    required
                    value={formData.nickname}
                    onChange={(e) => setFormData({ ...formData, nickname: e.target.value })}
                    placeholder="例：ぷにぷにパンダ"
                    className="border-gray-300"
                  />
                </div>
                <div>
                  <Label className="text-gray-700 font-medium">年齢</Label>
                  <Input
                    type="number"
                    value={formData.age}
                    onChange={(e) => setFormData({ ...formData, age: parseInt(e.target.value) })}
                    className="border-gray-300"
                  />
                </div>
                <div>
                  <Label className="text-gray-700 font-medium">身長 (cm)</Label>
                  <Input
                    type="number"
                    value={formData.height}
                    onChange={(e) => setFormData({ ...formData, height: parseInt(e.target.value) })}
                    className="border-gray-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mt-4">
                <div>
                  <Label className="text-gray-700 font-medium">バスト</Label>
                  <Input
                    value={formData.bust}
                    onChange={(e) => setFormData({ ...formData, bust: e.target.value })}
                    placeholder="例：Fカップ"
                    className="border-gray-300"
                  />
                </div>
                <div>
                  <Label className="text-gray-700 font-medium">バストの質感</Label>
                  <Input
                    value={formData.bust_texture}
                    onChange={(e) => setFormData({ ...formData, bust_texture: e.target.value })}
                    placeholder="例：もちもち弾力系"
                    className="border-gray-300"
                  />
                </div>
              </div>
            </section>

            {/* Section B: 世界観を作る必須項目 */}
            <section>
              <h3 className="text-lg font-bold text-gray-800 mb-4 pb-3 border-b-2 border-red-300 flex items-center gap-2">
                ⭐️ 世界観を作る必須項目
              </h3>

              <div className="space-y-4">
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <Label className="text-gray-800 font-bold block mb-2">
                    ① 一緒に過ごすときの時間感 ⭐️【超重要】
                  </Label>
                  <p className="text-xs text-gray-600 mb-2">
                    👉 ここで男性の不安が消えます。会った時から別れるまでの時間の流れ・空気感を書いてください。
                  </p>
                  <Textarea
                    value={formData.time_together}
                    onChange={(e) => setFormData({ ...formData, time_together: e.target.value })}
                    placeholder="最初はゆっくり話しながら、気づいたら安心して距離が近くなっている感じ。"
                    className="border-gray-300"
                    rows={4}
                  />
                </div>

                <div>
                  <Label className="text-gray-800 font-bold block mb-2">
                    ② 距離感のタイプ
                  </Label>
                  <div className="space-y-2">
                    {Object.entries(distanceTypeLabels).map(([key, label]) => (
                      <label key={key} className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="radio"
                          name="distance_type"
                          value={key}
                          checked={formData.distance_type === key}
                          onChange={(e) => setFormData({ ...formData, distance_type: e.target.value })}
                          className="w-4 h-4"
                        />
                        <span className="text-gray-700">{label}</span>
                      </label>
                    ))}
                  </div>
                  <Textarea
                    value={formData.distance_notes}
                    onChange={(e) => setFormData({ ...formData, distance_notes: e.target.value })}
                    placeholder="自分なりの距離感があれば書いてください（任意）"
                    className="border-gray-300 mt-3"
                    rows={2}
                  />
                </div>
              </div>
            </section>

            {/* Section C: キャストならではを出す */}
            <section>
              <h3 className="text-lg font-bold text-gray-800 mb-4 pb-3 border-b border-purple-200">
                キャスト"ならでは"を出す
              </h3>

              <div className="space-y-4">
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                  <Label className="text-gray-800 font-bold block mb-2">
                    ③ この子のこだわり・大切にしていること
                  </Label>
                  <p className="text-xs text-gray-600 mb-2">👉 ここが他キャストとの差別化ポイント</p>
                  <Textarea
                    value={formData.cast_commitment}
                    onChange={(e) => setFormData({ ...formData, cast_commitment: e.target.value })}
                    placeholder="無理をしないこと / 相手を急かさないこと / ゆっくり触れること など"
                    className="border-gray-300"
                    rows={3}
                  />
                </div>

                <div>
                  <Label className="text-gray-800 font-bold block mb-2">
                    ④ 性格・雰囲気（単語＋一言説明）
                  </Label>
                  <Input
                    value={formData.personality}
                    onChange={(e) => setFormData({ ...formData, personality: e.target.value })}
                    placeholder="例：癒し系（ゆっくりタイプ）"
                    className="border-gray-300 mb-3"
                  />
                  <Textarea
                    value={formData.personality_detail}
                    onChange={(e) => setFormData({ ...formData, personality_detail: e.target.value })}
                    placeholder="詳しく説明する場合（任意）"
                    className="border-gray-300"
                    rows={2}
                  />
                </div>
              </div>
            </section>

            {/* Section D: キャラIP化ゾーン */}
            <section>
              <h3 className="text-lg font-bold text-gray-800 mb-4 pb-3 border-b border-amber-200">
                🐼 キャラクター設定
              </h3>
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <Label className="text-gray-800 font-bold block mb-2">
                  ⑤ {formData.nickname}の特徴（任意・超おすすめ）
                </Label>
                <p className="text-xs text-gray-600 mb-2">
                  👉 これで一気に"愛されキャラ"になります。
                </p>
                <Textarea
                  value={formData.panda_characteristics}
                  onChange={(e) => setFormData({ ...formData, panda_characteristics: e.target.value })}
                  placeholder="抱きしめられると落ち着く。優しくされると長居する。寒いとくっつく。"
                  className="border-gray-300"
                  rows={3}
                />
              </div>
            </section>

            {/* Section E: 感情で刺す最後の決め手 */}
            <section>
              <h3 className="text-lg font-bold text-gray-800 mb-4 pb-3 border-b-2 border-pink-300">
                💝 はじめての方へ
              </h3>
              <div className="bg-pink-50 border border-pink-200 rounded-lg p-4">
                <Label className="text-gray-800 font-bold block mb-2">
                  ⑥ はじめての方へ一言メッセージ
                </Label>
                <p className="text-xs text-gray-600 mb-2">
                  👉 ここで「この子なら大丈夫」が完成します。
                </p>
                <Textarea
                  value={formData.first_time_message}
                  onChange={(e) => setFormData({ ...formData, first_time_message: e.target.value })}
                  placeholder="緊張しなくて大丈夫です。そのままで来てくれたら嬉しいです。"
                  className="border-gray-300"
                  rows={3}
                />
              </div>
            </section>

            {/* Section F: その他 */}
            <section>
              <h3 className="text-lg font-bold text-gray-800 mb-4 pb-3 border-b border-gray-200">
                その他
              </h3>
              <div>
                <Label className="text-gray-700 font-medium">自己紹介メッセージ</Label>
                <Textarea
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="border-gray-300"
                  rows={3}
                />
              </div>

              <div className="mt-4">
                <Label className="text-gray-700 font-medium">メイン写真URL（旧形式）</Label>
                <Input
                  value={formData.photo_url}
                  onChange={(e) => setFormData({ ...formData, photo_url: e.target.value })}
                  className="border-gray-300"
                  placeholder="※下の画像アップロード機能推奨"
                />
                <p className="text-xs text-gray-500 mt-1">URLを直接入力する場合のみ使用。通常は下の画像アップロード機能をご利用ください。</p>
              </div>

              <div className="mt-6 pt-4 border-t border-gray-200">
                <ProfilePhotoManager 
                  currentPhotos={formData.gallery_photos || []}
                  onChange={(gallery_photos) => setFormData({ ...formData, gallery_photos })}
                />
              </div>

              <div className="mt-4">
                <Label className="text-gray-700 font-medium">動画紹介URL</Label>
                <Input
                  value={formData.video_url}
                  onChange={(e) => setFormData({ ...formData, video_url: e.target.value })}
                  placeholder="YouTubeやVimeoの動画URL"
                  className="border-gray-300"
                />
                <p className="text-xs text-gray-500 mt-1">YouTubeまたはVimeoの動画URLを入力してください</p>
              </div>

              <div className="mt-6 pt-4 border-t border-gray-200">
                <Label className="text-gray-700 font-medium mb-2 block">舞台裏メディア（旧形式）</Label>
                <p className="text-xs text-gray-500 mb-3">※こちらは動画専用として残しています。写真は上の「プロフィール画像」をご利用ください。</p>
                <MediaGalleryManager 
                  currentMedia={formData.behind_the_scenes_media || []}
                  onChange={(behind_the_scenes_media) => setFormData({ ...formData, behind_the_scenes_media })}
                />
              </div>

              <div className="mt-4">
                <CastTagManager 
                  currentTags={formData.tags || []}
                  onChange={(tags) => setFormData({ ...formData, tags })}
                />
              </div>

              <div className="mt-4">
                <SkillsManager 
                  currentSkills={formData.skills || []}
                  onChange={(skills) => setFormData({ ...formData, skills })}
                />
              </div>

              <div className="mt-4">
                <ScheduleManager 
                  currentSchedule={formData.schedule_entries || []}
                  onChange={(schedule_entries) => setFormData({ ...formData, schedule_entries })}
                />
              </div>

              <div className="mt-4">
                <Label className="text-gray-700 font-medium">予約確定時パーソナルメッセージ</Label>
                <Textarea
                  value={formData.booking_personal_message || ''}
                  onChange={(e) => setFormData({ ...formData, booking_personal_message: e.target.value })}
                  placeholder="予約確定時に顧客に送るメッセージを記入してください（例：お会いするのを楽しみにしています）"
                  className="border-gray-300"
                  rows={2}
                />
                <p className="text-xs text-gray-500 mt-1">このメッセージは予約確認画面に表示されます</p>
              </div>

              <div className="mt-4">
                <Label className="text-gray-700 font-medium">入店日</Label>
                <Input
                  type="date"
                  value={formData.join_date || ''}
                  onChange={(e) => setFormData({ ...formData, join_date: e.target.value })}
                  className="border-gray-300"
                />
              </div>

            </section>

            {/* Actions */}
            <div className="flex gap-3 pt-6 border-t border-gray-200 sticky bottom-0 bg-white">
              <Button
                type="button"
                onClick={onClose}
                variant="outline"
                className="flex-1"
              >
                キャンセル
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white"
                disabled={createMutation.isPending || updateMutation.isPending}
              >
                {createMutation.isPending || updateMutation.isPending ? '保存中...' : '保存'}
              </Button>
            </div>
          </form>
        </div>
      </motion.div>
    </motion.div>
  );
}