import React from 'react';
import { motion } from 'framer-motion';
import { Lightbulb } from 'lucide-react';

const templates = {
  today: {
    title: 'きょうのパンダ',
    tips: [
      '「今日、〇〇があった」という短い出来事',
      '今の気分をひとことで',
      '何か嬉しかったことや、ほっとした瞬間',
      '朝・昼・晩の「今」を綴る',
    ],
    example: '会いに来てくれた方、ありがとう。ゆっくり眠れますように。',
  },
  warm: {
    title: 'ほっとする話',
    tips: [
      'あなたが経験した温かい出来事',
      '누군가から受けた優しさ',
      '心が軽くなった瞬間',
      '読んだ人も一緒にほっとするような話',
    ],
    example: 'お客さんの「ありがとう」って言葉で、今日一日頑張れた気がした。',
  },
  favorite: {
    title: '好きなもの',
    tips: [
      'あなたの好きな食べ物・飲み物',
      '好きな季節や天気',
      'いつも側にあるお気に入り',
      'なぜ好きなのか、理由も一緒に',
    ],
    example: 'この季節の朝日が好き。寝起きの一杯の珈琲。そういう時間が大切。',
  },
  beginner: {
    title: 'はじめての方へ',
    tips: [
      'これからの不安をそっと消す言葉',
      'あなたが仕事で大切にしていることを',
      '初めての人に向けて、優しく呼びかける',
      'あたたかさが伝わる言葉選び',
    ],
    example: '初めての方へ。ここは無理をしなくていい場所です。あなたのままで大丈夫。',
  },
};

export default function DiaryTemplate({ category }) {
  const template = templates[category];

  if (!template) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-r from-orange-50 to-pink-50 rounded-xl p-4 border border-orange-100"
    >
      <div className="flex gap-3 mb-3">
        <Lightbulb className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold text-gray-900 text-sm mb-2">
            {template.title} のコツ
          </p>
          <ul className="space-y-1">
            {template.tips.map((tip, idx) => (
              <li key={idx} className="text-xs text-gray-700 flex items-start gap-2">
                <span className="text-orange-500 flex-shrink-0">・</span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
          <p className="text-xs text-gray-600 italic mt-3 pl-4 border-l-2 border-orange-200">
            「{template.example}」
          </p>
        </div>
      </div>
    </motion.div>
  );
}