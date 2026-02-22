import React from 'react';
import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import TagsSection from '../TagsSection';
import SpecialSkills from '../SpecialSkills';

export default function SkillsTab({ cast, castId }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="space-y-8"
    >
      {/* Tags */}
      {cast.tags && cast.tags.length > 0 && (
        <div>
          <h3 className="text-lg font-bold text-gray-800 mb-4">タグ</h3>
          <div className="flex flex-wrap gap-2">
            {cast.tags.map((tag, idx) => (
              <Badge key={idx} variant="outline" className="bg-pink-50 border-pink-200 text-pink-700">
                {tag}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Special Skills */}
      <SpecialSkills castId={castId} castName={cast.name} cast={cast} />

      {/* Info Grid */}
      {(cast.age || cast.height || cast.charm_point) && (
        <div className="grid md:grid-cols-3 gap-4">
          {cast.age && (
            <div className="bg-white rounded-2xl p-6 border border-pink-100 shadow-sm text-center">
              <p className="text-xs text-gray-500 mb-2 uppercase tracking-wider">年齢</p>
              <p className="text-3xl font-bold text-gray-800">{cast.age}</p>
              <p className="text-sm text-gray-500 mt-1">歳</p>
            </div>
          )}
          {cast.height && (
            <div className="bg-white rounded-2xl p-6 border border-pink-100 shadow-sm text-center">
              <p className="text-xs text-gray-500 mb-2 uppercase tracking-wider">身長</p>
              <p className="text-3xl font-bold text-gray-800">{cast.height}</p>
              <p className="text-sm text-pink-600 mt-1">（ぎゅっと安心サイズ）</p>
            </div>
          )}
          {cast.charm_point && (
            <div className="bg-gradient-to-br from-orange-50 to-amber-50 rounded-2xl p-6 border border-pink-100 shadow-sm text-center">
              <p className="text-xs text-gray-500 mb-2 uppercase tracking-wider">チャーム</p>
              <p className="font-medium text-gray-800 text-sm">{cast.charm_point}</p>
            </div>
          )}
        </div>
      )}

      {/* Personality & Distance */}
      <div className="grid md:grid-cols-2 gap-6">
        {cast.personality && (
          <div className="bg-white rounded-2xl p-6 border border-pink-100">
            <p className="text-xs text-gray-500 mb-2 uppercase tracking-wider">性格</p>
            <p className="text-gray-800 font-medium">{cast.personality}</p>
          </div>
        )}
        {cast.personality_detail && (
          <div className="bg-white rounded-2xl p-6 border border-pink-100">
            <p className="text-xs text-gray-500 mb-2 uppercase tracking-wider">詳細</p>
            <p className="text-gray-700 text-sm">{cast.personality_detail}</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}