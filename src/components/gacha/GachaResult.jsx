import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';
import { Button } from '@/components/ui/button';
import { ArrowRight, Heart } from 'lucide-react';

export default function GachaResult({ result, onRescue, isLoading, onDraw }) {
  if (!result.success) {
    return (
      <motion.div
        className="max-w-2xl mx-auto text-center"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="mb-8">
          <motion.div 
            className="text-7xl mb-6"
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            🐼
          </motion.div>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            今日はご縁がすれ違いだったみたい。
          </h2>
          <p className="text-gray-600 text-lg mb-2">
            いま会えるパンダが見つからなかったみたい。
          </p>
          <p className="text-sm text-gray-500 mb-2">
            ※今から3時間以内にご案内できる子がいませんでした🐼
          </p>
          <p className="text-gray-600">また来てくれて、ありがとう。</p>
        </div>

        {/* Alternative Actions */}
        <div className="space-y-3">
          {!result.isRescue && (
            <Button 
              onClick={onRescue}
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-4 rounded-xl font-bold text-lg hover:shadow-lg shadow-lg"
            >
              {isLoading ? '抽選中...' : '条件を変えてもう一回引く'}
            </Button>
          )}
          <Link 
            to={`${createPageUrl('Booking')}`}
            className="block bg-white border-2 border-pink-300 text-pink-600 px-6 py-3 rounded-xl font-semibold hover:bg-pink-50 transition-colors text-center"
          >
            別日の予約をする
          </Link>
          <Link 
            to={`${createPageUrl('Home')}#cast`}
            className="block bg-gradient-to-r from-purple-100 to-pink-100 text-gray-800 px-6 py-3 rounded-xl font-semibold hover:shadow-md transition-all text-center"
          >
            パンダ一覧を見る
          </Link>
          <Link 
            to={createPageUrl('Home')}
            className="block text-gray-600 hover:text-pink-600 transition-colors py-2 text-center"
          >
            ← トップに戻る
          </Link>
        </div>
      </motion.div>
    );
  }

  // Success - Show the cast
  const { cast, course, area } = result;
  const courseLabel = { '60': '60分', '90': '90分', '120': '120分' }[course];

  return (
    <motion.div
      className="max-w-2xl mx-auto"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
    >
      {/* Confetti Effect */}
      <motion.div className="text-center mb-8">
        <motion.div 
          className="text-7xl mb-6"
          animate={{ rotate: [0, 360], scale: [1, 1.2, 1] }}
          transition={{ duration: 0.8 }}
        >
          ✨
        </motion.div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">今日のご縁のパンダ</h2>
        <p className="text-gray-600 text-sm">心がほどける、やさしいご縁をご紹介💚</p>
      </motion.div>

      {/* Cast Card */}
      <motion.div
        className="bg-white rounded-3xl overflow-hidden shadow-2xl mb-8"
        initial={{ scale: 0.9 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.2 }}
      >
        {/* Photo */}
        <div className="relative h-80 bg-gradient-to-br from-pink-200 to-pink-300">
          {cast.photo_url ? (
            <img src={cast.photo_url} alt={cast.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-8xl">🐼</div>
          )}
          <div className="absolute top-4 right-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-2 rounded-full text-xs font-semibold">
            🎲 ガチャより
          </div>
        </div>

        {/* Info */}
        <div className="p-8">
          <div className="mb-6">
            <h3 className="text-4xl font-bold text-gray-900 mb-2">
              {cast.name}
              {cast.nickname && <span className="text-2xl text-pink-600 font-normal">（{cast.nickname}）</span>}
            </h3>
            <p className="text-sm text-gray-600">
              {cast.personality && `✦ ${cast.personality}`}
            </p>
          </div>

          {/* Today's Message */}
          {cast.mood_message && (
            <div className="bg-gradient-to-br from-pink-50 to-white rounded-2xl p-4 border border-pink-200 mb-6">
              <p className="text-sm text-gray-600 mb-2">今日のひとこと</p>
              <p className="text-lg font-semibold text-gray-800 italic">"{cast.mood_message}"</p>
            </div>
          )}

          {/* Availability */}
          <div className="flex items-center gap-4 mb-8 pb-6 border-b border-gray-200">
            <div className="flex-1">
              <p className="text-xs text-gray-600 mb-1">ステータス</p>
              <div className="inline-block bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-semibold">
                ✓ 出勤中
              </div>
            </div>
            <div>
              <p className="text-xs text-gray-600 mb-1">3時間以内</p>
              <p className="font-bold text-gray-900">OK</p>
            </div>
          </div>

          {/* CTA */}
          <Link
            to={`${createPageUrl('Booking')}?cast=${cast.id}&gachaMode=true&course=${course}`}
            className="block w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-4 rounded-2xl font-bold text-lg hover:shadow-lg transition-all flex items-center justify-center gap-2 mb-3"
          >
            <Heart className="w-5 h-5" />
            {cast.name}に会いにいく
          </Link>

          <p className="text-xs text-center text-gray-600">
            ※指名料はこのガチャから無料です
          </p>
        </div>
      </motion.div>

      {/* Alternative Actions */}
      <motion.div 
        className="space-y-3"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <Link 
          to={`${createPageUrl('Home')}#cast`}
          className="block bg-white border-2 border-gray-300 text-gray-800 px-6 py-3 rounded-xl font-semibold hover:bg-gray-50 transition-colors text-center"
        >
          他のパンダも見る
        </Link>
        <Link 
          to={createPageUrl('Home')}
          className="block text-gray-600 hover:text-pink-600 transition-colors py-2 text-center"
        >
          ← トップに戻る
        </Link>
      </motion.div>
    </motion.div>
  );
}