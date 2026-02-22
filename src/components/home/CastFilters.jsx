import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Filter, X, Search, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function CastFilters({ sortBy, onSortChange, onSearchChange, onTagFilter, onFavoritesOnly, searchQuery, selectedTags, showFavoritesOnly }) {
  const [showFilters, setShowFilters] = useState(false);

  const sortOptions = [
    { value: 'newest', label: '新着順', icon: '✨' },
    { value: 'rating', label: '評価が高い', icon: '⭐' },
    { value: 'popularity', label: '人気順', icon: '💖' },
  ];

  const tagOptions = [
    '優しい', '明るい', '癒し系', '聞き上手', 
    '大人っぽい', '可愛い系', '元気', '落ち着き',
    '笑顔', '包容力'
  ];

  return (
    <motion.div
      className="mb-8 md:mb-12"
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      {/* Search Bar */}
      <div className="mb-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            type="text"
            placeholder="名前、性格、特徴で検索..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-10 pr-3 py-2.5 text-sm md:text-base rounded-xl md:rounded-2xl border-2 border-pink-200 focus:border-pink-400"
          />
        </div>
      </div>

      {/* Sort & Filter Toggle */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-gray-600" />
          <span className="text-xs md:text-base font-semibold text-gray-700">並び順</span>
        </div>
        <Button
          onClick={() => setShowFilters(!showFilters)}
          variant="outline"
          size="sm"
          className="text-xs h-7"
        >
          {showFilters ? '閉じる' : 'タグで絞込'}
        </Button>
      </div>

      {/* Sort Options */}
      <div className="flex flex-wrap gap-1.5 md:gap-3 mb-3">
        {sortOptions.map((option) => (
          <Button
            key={option.value}
            onClick={() => onSortChange(option.value)}
            variant={sortBy === option.value ? 'default' : 'outline'}
            className={`text-[10px] md:text-sm px-2.5 md:px-4 py-1.5 md:py-2.5 rounded-full font-medium transition-all ${
              sortBy === option.value
                ? 'bg-gradient-to-r from-rose-500 to-pink-600 text-white border-0 shadow-md'
                : 'border border-gray-300 text-gray-700 hover:border-rose-300'
            }`}
          >
            <span className="mr-1">{option.icon}</span>
            {option.label}
          </Button>
        ))}
        <Button
          onClick={() => onFavoritesOnly(!showFavoritesOnly)}
          variant={showFavoritesOnly ? 'default' : 'outline'}
          className={`text-[10px] md:text-sm px-2.5 md:px-4 py-1.5 md:py-2.5 rounded-full font-medium transition-all ${
            showFavoritesOnly
              ? 'bg-gradient-to-r from-pink-500 to-pink-600 text-white border-0 shadow-md'
              : 'border border-gray-300 text-gray-700 hover:border-pink-300'
          }`}
        >
          <Heart className={`w-3 h-3 md:w-4 md:h-4 mr-1 ${showFavoritesOnly ? 'fill-current' : ''}`} />
          <span className="hidden sm:inline">お気に入り</span>
          <span className="sm:hidden">♥</span>
        </Button>
      </div>

      {/* Advanced Filters */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="bg-gradient-to-br from-pink-50 to-white rounded-2xl p-6 border border-pink-200">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-semibold text-gray-800">タグで絞り込み</h4>
                {selectedTags.length > 0 && (
                  <button
                    onClick={() => onTagFilter([])}
                    className="text-xs text-pink-600 hover:text-pink-700 flex items-center gap-1"
                  >
                    <X className="w-3 h-3" />
                    クリア
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {tagOptions.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => {
                      if (selectedTags.includes(tag)) {
                        onTagFilter(selectedTags.filter(t => t !== tag));
                      } else {
                        onTagFilter([...selectedTags, tag]);
                      }
                    }}
                    className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                      selectedTags.includes(tag)
                        ? 'bg-gradient-to-r from-pink-400 to-pink-500 text-white shadow-md'
                        : 'bg-white text-gray-700 border border-pink-200 hover:border-pink-300'
                    }`}
                  >
                    {selectedTags.includes(tag) && '✓ '}
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}