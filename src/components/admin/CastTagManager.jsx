import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { X, Plus } from 'lucide-react';

const SUGGESTED_TAGS = [
  '優しい',
  '明るい',
  '落ち着き',
  '大人っぽい',
  '可愛い系',
  '癒し系',
  '聞き上手',
  'フレンドリー',
  'おっとり',
  'きゃぴきゃぴ',
  'エレガント',
  'ナチュラル',
  '敏感肌',
  'ほんわか',
  'クール',
  'セクシー',
];

export default function CastTagManager({ currentTags = [], onChange }) {
  const [inputValue, setInputValue] = useState('');

  const addTag = (tag) => {
    const trimmedTag = tag.trim();
    if (trimmedTag && !currentTags.includes(trimmedTag)) {
      onChange([...currentTags, trimmedTag]);
      setInputValue('');
    }
  };

  const removeTag = (tag) => {
    onChange(currentTags.filter(t => t !== tag));
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTag(inputValue);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="text-gray-300 text-sm mb-2 block">タグ管理</label>
        <div className="flex gap-2 mb-3">
          <Input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="タグを入力"
            className="bg-gray-700 border-gray-600 text-white flex-1"
          />
          <Button
            onClick={() => addTag(inputValue)}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <Plus className="w-4 h-4" />
          </Button>
        </div>

        {/* Current Tags */}
        {currentTags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4 p-3 bg-gray-700 rounded-lg">
            {currentTags.map((tag) => (
              <span
                key={tag}
                className="bg-blue-600 text-white px-3 py-1 rounded-full text-sm flex items-center gap-2"
              >
                {tag}
                <button
                  onClick={() => removeTag(tag)}
                  className="hover:bg-blue-700 p-0.5 rounded transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        )}

        {/* Suggested Tags */}
        <div>
          <p className="text-gray-400 text-xs mb-2">よく使うタグ：</p>
          <div className="flex flex-wrap gap-2">
            {SUGGESTED_TAGS.map((tag) => (
              <button
                key={tag}
                onClick={() => addTag(tag)}
                className={`px-3 py-1 rounded-full text-xs transition-all ${
                  currentTags.includes(tag)
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                + {tag}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}