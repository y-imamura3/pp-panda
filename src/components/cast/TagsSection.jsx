import React from 'react';
import { motion } from 'framer-motion';
import { Tag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';

const TAG_COLORS = [
  'from-purple-100 to-pink-100 text-purple-700 border-purple-200',
  'from-blue-100 to-cyan-100 text-blue-700 border-blue-200',
  'from-pink-100 to-rose-100 text-pink-700 border-pink-200',
  'from-amber-100 to-orange-100 text-amber-700 border-amber-200',
  'from-green-100 to-emerald-100 text-green-700 border-green-200',
  'from-indigo-100 to-blue-100 text-indigo-700 border-indigo-200',
];

export default function TagsSection({ tags, castName }) {
  if (!tags || tags.length === 0) return null;

  return (
    <motion.div
      className="mb-12"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
    >
      <div className="bg-white rounded-2xl p-8 border border-pink-100 shadow-lg shadow-pink-100/30">
        <div className="flex items-center gap-2 mb-6">
          <Tag className="w-6 h-6 text-pink-500" />
          <h3 className="text-lg font-bold text-gray-800">{castName}の特徴</h3>
        </div>
        
        <div className="flex flex-wrap gap-3">
          {tags.map((tag, idx) => (
            <Link
              key={idx}
              to={`${createPageUrl('Home')}#cast`}
              onClick={() => {
                setTimeout(() => {
                  const event = new CustomEvent('filterByTag', { detail: tag });
                  window.dispatchEvent(event);
                }, 100);
              }}
            >
              <motion.span
                className={`bg-gradient-to-r ${TAG_COLORS[idx % TAG_COLORS.length]} px-4 py-2.5 rounded-full text-sm font-semibold border transition-all hover:shadow-lg cursor-pointer`}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.05 }}
                whileHover={{ scale: 1.05 }}
              >
                #{tag}
              </motion.span>
            </Link>
          ))}
        </div>
        <p className="text-xs text-gray-500 mt-4 text-center">
          タップでこの特徴のパンダを探せます
        </p>
      </div>
    </motion.div>
  );
}