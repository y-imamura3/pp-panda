import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, MapPin, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

const COURSES = [
  { value: '60', label: '60分', duration: 60 },
  { value: '90', label: '90分', duration: 90 },
  { value: '120', label: '120分', duration: 120 },
];

export default function GachaModal({ onDraw, onClose, isLoading, hasDrawnToday }) {
  const [selectedArea, setSelectedArea] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState('60');

  const { data: gachaAreas = [], isLoading: areasLoading } = useQuery({
    queryKey: ['gacha-areas'],
    queryFn: async () => {
      const areas = await base44.entities.GachaArea.filter({ is_active: true });
      return areas.sort((a, b) => a.sort_order - b.sort_order);
    },
  });

  React.useEffect(() => {
    if (gachaAreas.length > 0 && !selectedArea) {
      const defaultArea = gachaAreas.find(a => a.is_default);
      if (defaultArea) {
        setSelectedArea(defaultArea.id);
      }
    }
  }, [gachaAreas, selectedArea]);

  const areaColors = [
    'from-purple-100 to-pink-100',
    'from-blue-100 to-blue-50',
    'from-green-100 to-green-50',
    'from-yellow-100 to-yellow-50',
    'from-orange-100 to-orange-50',
  ];

  const handleDraw = () => {
    if (!selectedArea) {
      return;
    }
    onDraw(selectedArea, selectedCourse);
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="bg-white rounded-3xl p-8 max-w-md mx-4 shadow-2xl"
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-2xl font-bold text-gray-900 mb-2">ガチャの準備</h2>
        <p className="text-gray-600 text-sm mb-6">希望の条件を選んでね</p>

        {/* Area Selection */}
        <div className="mb-6">
          <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
            <MapPin className="w-4 h-4" />
            どのエリアで会いたい？
          </label>
          {areasLoading ? (
            <div className="text-center py-4 text-gray-500">読み込み中...</div>
          ) : gachaAreas.length === 0 ? (
            <div className="text-center py-4 text-gray-500">エリアが登録されていません</div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3">
                {gachaAreas.map((area, index) => (
                  <button
                    key={area.id}
                    onClick={() => setSelectedArea(area.id)}
                    className={`p-3 rounded-xl font-semibold transition-all ${
                      selectedArea === area.id
                        ? `bg-gradient-to-br ${areaColors[index % areaColors.length]} border-2 border-gray-900 shadow-lg`
                        : `bg-gradient-to-br ${areaColors[index % areaColors.length]} border-2 border-transparent hover:border-gray-300`
                    }`}
                  >
                    <div>{area.name}</div>
                    {area.subtitle && (
                      <div className="text-xs text-gray-600 mt-1">{area.subtitle}</div>
                    )}
                  </button>
                ))}
              </div>
              {gachaAreas.find(a => a.id === selectedArea)?.service_notes && (
                <div className="mt-3 text-xs text-gray-600 bg-blue-50 p-2 rounded-lg">
                  {gachaAreas.find(a => a.id === selectedArea).service_notes}
                </div>
              )}
            </>
          )}
        </div>

        {/* Course Selection */}
        <div className="mb-8">
          <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
            <Clock className="w-4 h-4" />
            何分のコース？（任意）
          </label>
          <div className="grid grid-cols-3 gap-2">
            {COURSES.map((course) => (
              <button
                key={course.value}
                onClick={() => setSelectedCourse(course.value)}
                className={`p-3 rounded-lg font-semibold transition-all text-sm ${
                  selectedCourse === course.value
                    ? 'bg-gradient-to-br from-purple-500 to-pink-500 text-white shadow-lg'
                    : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                }`}
              >
                {course.label}
              </button>
            ))}
          </div>
          <p className="text-xs text-gray-500 mt-2">※今から3時間以内に出勤中のパンダを抽選</p>
        </div>

        {/* Note */}
        {hasDrawnToday && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-6">
            <p className="text-xs text-blue-800">
              本当にもう1回引きたい場合は、このモーダルで再度選択してください。（救済機能）
            </p>
          </div>
        )}

        {/* Buttons */}
        <div className="space-y-3">
          <button
            onClick={handleDraw}
            disabled={!selectedArea || isLoading}
            className={`w-full py-3 rounded-xl font-bold transition-all ${
              selectedArea && !isLoading
                ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:shadow-lg'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            {isLoading ? '抽選中...' : 'ガチャを引く'}
          </button>
          <button
            onClick={onClose}
            className="w-full py-3 rounded-xl font-bold border-2 border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors"
          >
            キャンセル
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}