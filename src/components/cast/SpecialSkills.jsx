import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Award, Loader2, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function SpecialSkills({ castId, castName, cast }) {
  const [selectedSkill, setSelectedSkill] = useState(null);
  const [suggestedSkills, setSuggestedSkills] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const skills = cast?.skills || [];

  const generateSkillSuggestions = async () => {
    setIsGenerating(true);
    try {
      const profileData = {
        name: cast.name,
        personality: cast.personality,
        message: cast.message,
        hobby: cast.hobby,
        tags: cast.tags,
        panda_characteristics: cast.panda_characteristics,
      };

      const prompt = `
        以下のキャストプロフィールから、このキャストに適した「特技」や「シグネチャームーブ」を3つ提案してください。
        
        プロフィール:
        名前: ${profileData.name}
        性格: ${profileData.personality || '未設定'}
        自己紹介: ${profileData.message || '未設定'}
        趣味: ${profileData.hobby || '未設定'}
        タグ: ${profileData.tags?.join(', ') || '未設定'}
        特徴: ${profileData.panda_characteristics || '未設定'}

        各提案は以下のJSON形式で出力してください:
        {
          "name": "スキル名（15文字以内）",
          "description": "スキルの説明（50文字以内、魅力的に）"
        }

        魅力的で、このキャストらしい特技を提案してください。
      `;

      const result = await base44.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: {
          type: "object",
          properties: {
            skills: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  description: { type: "string" }
                }
              }
            }
          }
        }
      });

      setSuggestedSkills(result.skills || []);
    } catch (error) {
      console.error('Failed to generate skill suggestions:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const levelBadgeColor = {
    beginner: 'bg-blue-100 text-blue-800 border-blue-200',
    intermediate: 'bg-purple-100 text-purple-800 border-purple-200',
    advanced: 'bg-pink-100 text-pink-800 border-pink-200',
  };

  const levelLabel = {
    beginner: '初級',
    intermediate: '中級',
    advanced: '上級',
  };

  if (skills.length === 0 && suggestedSkills.length === 0) {
    return (
      <motion.div
        className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-3xl p-8 border border-purple-200"
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
      >
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="w-6 h-6 text-purple-500" />
            <h3 className="text-xl md:text-2xl font-bold text-gray-800">特技・シグネチャー</h3>
          </div>
          <div className="flex items-center gap-1.5 text-sm text-gray-600">
            <Award className="w-4 h-4 text-purple-400" />
            <span>{castName}の決め技</span>
          </div>
        </div>
        <p className="text-gray-600 mb-4">まだ特技が登録されていません</p>
        <Button
          onClick={generateSkillSuggestions}
          disabled={isGenerating}
          className="bg-gradient-to-r from-purple-400 to-pink-500 hover:from-purple-500 hover:to-pink-600"
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              提案中...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 mr-2" />
              おすすめの楽しみ方を見る
            </>
          )}
        </Button>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-3xl p-6 md:p-10 border border-purple-200"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
    >
      <div className="mb-6">
        <div className="flex items-start justify-between gap-4 mb-2">
          <div className="flex items-center gap-2 flex-shrink-0">
            <Award className="w-6 h-6 text-purple-500" />
            <h3 className="text-xl md:text-2xl font-bold text-gray-800 whitespace-nowrap">特技・シグネチャー</h3>
          </div>
          <Button
            onClick={generateSkillSuggestions}
            disabled={isGenerating}
            variant="outline"
            size="sm"
            className="text-purple-600 border-purple-300 hover:bg-purple-50 text-xs px-3 py-1.5 h-auto flex-shrink-0"
          >
            {isGenerating ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <>
                <Sparkles className="w-3 h-3 mr-1" />
                おすすめの楽しみ方
              </>
            )}
          </Button>
        </div>
        <div className="flex items-center gap-1.5 text-sm text-gray-600">
          <Award className="w-4 h-4 text-purple-400" />
          <span>{castName}の決め技</span>
        </div>
      </div>

      {/* AI提案についての説明 */}
      {suggestedSkills.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-4 flex gap-3">
          <span className="text-xl flex-shrink-0">🤖</span>
          <div className="text-sm text-blue-800">
            <p className="font-bold mb-1">AI提案について</p>
            <p className="leading-relaxed text-xs">
              表示されている「特技」は、AIがプロフィールや雰囲気から提案した内容です。<br/>
              <span className="font-semibold">実際の特技とは限りません。</span><br/>
              あくまで「こんな時間が合いそう」という参考情報です。
            </p>
          </div>
        </div>
      )}

      {/* AI Suggested Skills */}
      {suggestedSkills.length > 0 && (
        <div className="mb-6 p-4 bg-white/60 rounded-2xl border border-purple-200">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-purple-500" />
            <p className="text-sm font-medium text-purple-800">AI提案の特技</p>
          </div>
          <div className="space-y-2">
            {suggestedSkills.map((skill, idx) => (
              <div key={idx} className="bg-white rounded-lg p-3 border border-purple-100">
                <p className="font-semibold text-gray-800 text-sm mb-1">{skill.name}</p>
                <p className="text-xs text-gray-600">{skill.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Skills Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {skills.map((skill, idx) => (
          <motion.div
            key={idx}
            className="group cursor-pointer"
            onClick={() => setSelectedSkill(selectedSkill?.name === skill.name ? null : skill)}
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: idx * 0.1 }}
            whileHover={{ y: -4 }}
          >
            <div className={`bg-white rounded-2xl overflow-hidden border-2 transition-all ${
              selectedSkill?.name === skill.name
                ? 'border-purple-400 shadow-lg shadow-purple-200'
                : 'border-purple-100 hover:border-purple-300'
            }`}>
              {/* Skill Image/Video */}
              {(skill.image_url || skill.video_url) && (
                <div className="relative h-40 bg-gradient-to-br from-purple-100 to-pink-100 overflow-hidden">
                  {skill.video_url ? (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/10">
                      <Play className="w-12 h-12 text-white drop-shadow-lg" />
                      {skill.image_url && (
                        <img
                          src={skill.image_url}
                          alt={skill.name}
                          className="absolute inset-0 w-full h-full object-cover -z-10"
                        />
                      )}
                    </div>
                  ) : (
                    <img
                      src={skill.image_url}
                      alt={skill.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                  )}
                </div>
              )}

              {/* Skill Content */}
              <div className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-bold text-gray-800 text-lg">{skill.name}</h4>
                  {skill.level && (
                    <span className={`text-xs px-2 py-1 rounded-full border ${levelBadgeColor[skill.level]}`}>
                      {levelLabel[skill.level]}
                    </span>
                  )}
                </div>
                {skill.description && (
                  <p className="text-gray-600 text-sm leading-relaxed line-clamp-3">
                    {skill.description}
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Expanded Skill Detail */}
      <AnimatePresence>
        {selectedSkill && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedSkill(null)}
          >
            <motion.div
              className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Video Player */}
              {selectedSkill.video_url && (
                <div className="aspect-video bg-black">
                  <iframe
                    src={selectedSkill.video_url}
                    className="w-full h-full"
                    allowFullScreen
                  />
                </div>
              )}

              {/* Image */}
              {!selectedSkill.video_url && selectedSkill.image_url && (
                <img
                  src={selectedSkill.image_url}
                  alt={selectedSkill.name}
                  className="w-full h-64 object-cover"
                />
              )}

              <div className="p-8">
                <div className="flex items-start justify-between mb-4">
                  <h3 className="text-3xl font-bold text-gray-800">{selectedSkill.name}</h3>
                  {selectedSkill.level && (
                    <span className={`text-sm px-3 py-1.5 rounded-full border font-medium ${levelBadgeColor[selectedSkill.level]}`}>
                      {levelLabel[selectedSkill.level]}
                    </span>
                  )}
                </div>
                {selectedSkill.description && (
                  <p className="text-gray-700 leading-relaxed text-lg whitespace-pre-line">
                    {selectedSkill.description}
                  </p>
                )}
                <Button
                  onClick={() => setSelectedSkill(null)}
                  className="w-full mt-6 bg-gradient-to-r from-purple-400 to-pink-500"
                >
                  閉じる
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}