import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Info, Star, Image, MessageSquare, Book } from 'lucide-react';
import BasicInfoTab from './tabs/BasicInfoTab';
import SkillsTab from './tabs/SkillsTab';
import PhotosTab from './tabs/PhotosTab';
import ReviewsQATab from './tabs/ReviewsQATab';

const tabs = [
  { id: 'basic', label: '基本情報', icon: Info },
  { id: 'skills', label: 'スキル・特徴', icon: Star },
  { id: 'photos', label: 'フォト', icon: Image },
  { id: 'reviews', label: 'レビュー・Q&A', icon: MessageSquare },
];

export default function CastProfileTabs({ cast, castId }) {
  const [activeTab, setActiveTab] = useState('basic');

  return (
    <div className="w-full">
      {/* Tab Navigation */}
      <div className="flex gap-2 md:gap-4 mb-8 overflow-x-auto pb-4 border-b border-gray-200">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 font-medium whitespace-nowrap transition-all relative ${
                activeTab === tab.id
                  ? 'text-pink-600'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="hidden sm:inline">{tab.label}</span>
              <span className="sm:hidden text-xs">{tab.label.substring(0, 3)}</span>
              {activeTab === tab.id && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute bottom-0 left-0 right-0 h-1 bg-pink-600"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        {activeTab === 'basic' && (
          <BasicInfoTab key="basic" cast={cast} />
        )}
        {activeTab === 'skills' && (
          <SkillsTab key="skills" cast={cast} castId={castId} />
        )}
        {activeTab === 'photos' && (
          <PhotosTab key="photos" cast={cast} />
        )}
        {activeTab === 'reviews' && (
          <ReviewsQATab key="reviews" cast={cast} castId={castId} />
        )}
      </AnimatePresence>
    </div>
  );
}