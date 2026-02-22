import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, ChevronDown, ChevronUp } from 'lucide-react';

export default function AboutSection({ cast }) {
  const [expandedCards, setExpandedCards] = useState({});

  const sections = [
    {
      title: '❤️ はじめての方へ',
      content: cast.first_time_message,
      icon: '💖',
    },
    {
      title: '💝 大切にしていること',
      content: cast.cast_commitment,
      icon: '✨',
    },
    {
      title: '🐼 パンダとしての特徴',
      content: cast.panda_characteristics,
      icon: '🎋',
    },
  ];

  const filledSections = sections.filter(s => s.content);

  if (filledSections.length === 0) {
    return null;
  }

  const toggleCard = (idx) => {
    setExpandedCards(prev => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <motion.div
      className="bg-gradient-to-br from-white to-pink-50 rounded-2xl p-6 md:p-8 border-2 border-pink-200 mb-8"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
    >
      <div className="flex items-center gap-3 mb-6">
        <Heart className="w-6 h-6 text-pink-500 fill-pink-500" />
        <h2 className="text-2xl font-bold text-gray-800">わたしについて</h2>
      </div>

      <div className="space-y-4">
        {filledSections.map((section, idx) => {
          const isLong = section.content && section.content.length > 100;
          const isExpanded = expandedCards[idx];
          const displayContent = isLong && !isExpanded 
            ? section.content.substring(0, 100) + '...' 
            : section.content;

          return (
            <motion.div
              key={idx}
              className="bg-white rounded-xl p-5 border border-pink-100/50 hover:shadow-md transition-shadow"
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
            >
              <h3 className="text-sm font-semibold text-pink-700 mb-2">{section.title}</h3>
              <p className="text-gray-700 leading-relaxed text-sm whitespace-pre-line italic">
                "{displayContent}"
              </p>
              {isLong && (
                <button
                  onClick={() => toggleCard(idx)}
                  className="text-pink-600 text-xs mt-2 hover:text-pink-700 flex items-center gap-1"
                >
                  {isExpanded ? (
                    <>閉じる <ChevronUp className="w-3 h-3" /></>
                  ) : (
                    <>続きを読む <ChevronDown className="w-3 h-3" /></>
                  )}
                </button>
              )}
            </motion.div>
          );
        })}
      </div>
      <div className="h-6"></div>
    </motion.div>
  );
}