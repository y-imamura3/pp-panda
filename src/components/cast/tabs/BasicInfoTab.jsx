import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, Zap } from 'lucide-react';

export default function BasicInfoTab({ cast }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="space-y-6"
    >
      {/* Main Message */}
      {cast.message && (
        <div className="bg-white rounded-2xl p-8 border border-pink-100 shadow-lg">
          <h3 className="text-lg font-bold text-gray-800 mb-4">自己紹介</h3>
          <p className="text-gray-700 leading-relaxed">{cast.message}</p>
        </div>
      )}

      {/* Time Together - HIGH PRIORITY */}
      {cast.time_together && (
        <div className="bg-gradient-to-br from-red-50 via-pink-50 to-white rounded-2xl p-8 border-2 border-pink-300 shadow-lg">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-2xl">⏰</span>
            <h3 className="text-lg font-bold text-gray-800">そばにいると、こんな感じ</h3>
          </div>
          <p className="text-gray-700 leading-relaxed text-lg whitespace-pre-line italic">
            "{cast.time_together}"
          </p>
          <div className="mt-6 pt-4 border-t border-pink-200">
            <p className="text-pink-600 text-center font-medium">心ほどける、まるい時間。</p>
          </div>
        </div>
      )}

      {/* Distance Type */}
      {cast.distance_type && (
        <div className="bg-white rounded-2xl p-8 border border-pink-100 shadow-lg">
          <h3 className="text-lg font-bold text-gray-800 mb-4">一緒にいるときの距離感</h3>
          <p className="text-gray-700 font-medium mb-3">
            {cast.distance_type === 'slowly' && 'ゆっくり近づくタイプ'}
            {cast.distance_type === 'natural' && '自然と距離が縮まるタイプ'}
            {cast.distance_type === 'friendly' && '最初からフレンドリー'}
          </p>
          {cast.distance_notes && (
            <p className="text-gray-600 leading-relaxed italic">"{cast.distance_notes}"</p>
          )}
        </div>
      )}

      {/* Favorites */}
      <div className="bg-gradient-to-br from-pink-50 to-white rounded-2xl p-8 border border-pink-100">
        <div className="flex items-center gap-2 mb-6">
          <span className="text-2xl">💖</span>
          <h3 className="text-lg font-bold text-gray-800">好きなもの</h3>
        </div>
        <div className="space-y-4">
          {cast.favorite_time && (
            <div className="flex items-start gap-3">
              <span className="text-2xl">🌙</span>
              <div className="flex-1">
                <p className="text-xs text-gray-500 mb-1">好きな時間</p>
                <p className="text-gray-800 font-medium">{cast.favorite_time}</p>
              </div>
            </div>
          )}
          {cast.favorite_food && (
            <div className="flex items-start gap-3">
              <span className="text-2xl">🍴</span>
              <div className="flex-1">
                <p className="text-xs text-gray-500 mb-1">食べ物</p>
                <p className="text-gray-800 font-medium">{cast.favorite_food}</p>
              </div>
            </div>
          )}
          {cast.favorite_season && (
            <div className="flex items-start gap-3">
              <span className="text-2xl">🌸</span>
              <div className="flex-1">
                <p className="text-xs text-gray-500 mb-1">季節</p>
                <p className="text-gray-800 font-medium">{cast.favorite_season}</p>
              </div>
            </div>
          )}
          {cast.favorite_activity && (
            <div className="flex items-start gap-3">
              <span className="text-2xl">💐</span>
              <div className="flex-1">
                <p className="text-xs text-gray-500 mb-1">好きなこと</p>
                <p className="text-gray-800 font-medium">{cast.favorite_activity}</p>
              </div>
            </div>
          )}
          {cast.calming_moment && (
            <div className="flex items-start gap-3">
              <span className="text-2xl">🤍</span>
              <div className="flex-1">
                <p className="text-xs text-gray-500 mb-1">落ち着く瞬間</p>
                <p className="text-gray-800 font-medium">{cast.calming_moment}</p>
              </div>
            </div>
          )}
          {cast.hobby && (
            <div className="flex items-start gap-3">
              <span className="text-2xl">🎨</span>
              <div className="flex-1">
                <p className="text-xs text-gray-500 mb-1">趣味</p>
                <p className="text-gray-800 font-medium">{cast.hobby}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Schedule & Commitment */}
      <div className="grid md:grid-cols-2 gap-6">
        {cast.schedule && (
          <div className="bg-white rounded-2xl p-8 border border-pink-100 shadow-lg">
            <div className="flex items-center gap-2 mb-4">
              <Calendar className="w-6 h-6 text-pink-500" />
              <h3 className="text-lg font-bold text-gray-800">出勤予定</h3>
            </div>
            <p className="text-gray-700 leading-relaxed">{cast.schedule}</p>
          </div>
        )}

        {cast.cast_commitment && (
          <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-8 border border-purple-200">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-2xl">✨</span>
              <h3 className="text-lg font-bold text-gray-800">大切にしていること</h3>
            </div>
            <p className="text-gray-700 leading-relaxed whitespace-pre-line">{cast.cast_commitment}</p>
          </div>
        )}
      </div>

      {/* Panda Characteristics */}
      {cast.panda_characteristics && (
        <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl p-8 border border-amber-200">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-2xl">🐼</span>
            <h3 className="text-lg font-bold text-gray-800">{cast.nickname}の特徴</h3>
          </div>
          <p className="text-gray-700 leading-relaxed whitespace-pre-line">{cast.panda_characteristics}</p>
        </div>
      )}

      {/* First Time Message */}
      {cast.first_time_message && (
        <div className="bg-gradient-to-br from-pink-100 to-rose-50 rounded-2xl p-8 border-2 border-pink-300">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-2xl">💝</span>
            <h3 className="text-lg font-bold text-gray-800">はじめての方へ</h3>
          </div>
          <p className="text-gray-700 leading-relaxed text-lg whitespace-pre-line italic">
            "{cast.first_time_message}"
          </p>
        </div>
      )}
    </motion.div>
  );
}