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

  // Success - Show the casts
  const { casts, course, area } = result;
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

      {/* Cast Cards - Show all selected casts */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {casts.map((c, index) => (
          <motion.div
            key={c.id}
            className="bg-white rounded-2xl overflow-hidden shadow-lg"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2 + index * 0.1 }}
          >
            {/* Photo */}
            <div className="relative h-64 bg-gradient-to-br from-pink-200 to-pink-300">
              {(c.gallery_photos?.[0]?.url || c.photo_url) ? (
                <img src={c.gallery_photos?.[0]?.url || c.photo_url} alt={c.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-6xl">🐼</div>
              )}
              <div className="absolute top-3 right-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white px-3 py-1 rounded-full text-xs font-semibold">
                🎲 ガチャより
              </div>
            </div>

            {/* Info */}
            <div className="p-4">
              <h3 className="text-xl font-bold text-gray-900 mb-1">
                {c.name}
              </h3>
              {c.nickname && (
                <p className="text-sm text-pink-600 mb-2">（{c.nickname}）</p>
              )}
              {c.personality && (
                <p className="text-xs text-gray-600 mb-3">✦ {c.personality}</p>
              )}
              
              {/* Status */}
              <div className="mb-3">
                <div className="inline-block bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-semibold">
                  ✓ 出勤中
                </div>
              </div>

              {/* CTA */}
              <Link
                to={`${createPageUrl('Booking')}?cast=${c.id}&gachaMode=true&course=${course}`}
                className="block w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-2 rounded-lg font-semibold text-sm hover:shadow-lg transition-all text-center"
              >
                <Heart className="w-4 h-4 inline mr-1" />
                会いにいく
              </Link>
            </div>
          </motion.div>
        ))}
      </div>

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