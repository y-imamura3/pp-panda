import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { X, Plus } from 'lucide-react';

const SKILL_SUGGESTIONS = [
  { name: '聞き上手', level: 'advanced' },
  { name: '心理学知識', level: 'intermediate' },
  { name: 'カウンセリング', level: 'advanced' },
  { name: '恋愛相談', level: 'intermediate' },
  { name: '人生相談', level: 'intermediate' },
  { name: 'ストレス軽減', level: 'advanced' },
  { name: 'ユーモア', level: 'intermediate' },
  { name: '共感力', level: 'advanced' },
  { name: '話題豊富', level: 'intermediate' },
  { name: 'アドバイス', level: 'beginner' },
];

const levelLabels = {
  beginner: '初級',
  intermediate: '中級',
  advanced: '上級',
};

export default function SkillsManager({ currentSkills = [], onChange }) {
  const [newSkill, setNewSkill] = useState({ name: '', description: '', level: 'intermediate' });
  const [showForm, setShowForm] = useState(false);

  const addSkill = () => {
    if (newSkill.name.trim()) {
      onChange([...currentSkills, newSkill]);
      setNewSkill({ name: '', description: '', level: 'intermediate' });
      setShowForm(false);
    }
  };

  const removeSkill = (idx) => {
    onChange(currentSkills.filter((_, i) => i !== idx));
  };

  const addSuggestedSkill = (skill) => {
    if (!currentSkills.find(s => s.name === skill.name)) {
      onChange([...currentSkills, skill]);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="text-gray-300 text-sm mb-3 block font-medium">スキル・得意な話題</label>

        {/* Current Skills */}
        {currentSkills.length > 0 && (
          <div className="mb-4 p-4 bg-gray-700 rounded-lg space-y-2">
            {currentSkills.map((skill, idx) => (
              <div key={idx} className="bg-gray-800 rounded p-3 flex items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-white font-medium">{skill.name}</span>
                    <span className={`text-xs px-2 py-0.5 rounded ${
                      skill.level === 'advanced' ? 'bg-red-900 text-red-200' :
                      skill.level === 'intermediate' ? 'bg-yellow-900 text-yellow-200' :
                      'bg-green-900 text-green-200'
                    }`}>
                      {levelLabels[skill.level]}
                    </span>
                  </div>
                  {skill.description && (
                    <p className="text-gray-400 text-xs">{skill.description}</p>
                  )}
                </div>
                <button
                  onClick={() => removeSkill(idx)}
                  className="text-gray-400 hover:text-red-400 transition-colors flex-shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Add Skill Form */}
        {showForm ? (
          <div className="bg-gray-700 rounded-lg p-4 space-y-3 mb-4">
            <div>
              <label className="text-gray-300 text-xs mb-1 block">スキル名 *</label>
              <Input
                value={newSkill.name}
                onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })}
                placeholder="例：聞き上手"
                className="bg-gray-800 border-gray-600 text-white"
              />
            </div>
            <div>
              <label className="text-gray-300 text-xs mb-1 block">説明（任意）</label>
              <Textarea
                value={newSkill.description}
                onChange={(e) => setNewSkill({ ...newSkill, description: e.target.value })}
                placeholder="このスキルについての説明"
                className="bg-gray-800 border-gray-600 text-white"
                rows={2}
              />
            </div>
            <div>
              <label className="text-gray-300 text-xs mb-1 block">レベル</label>
              <select
                value={newSkill.level}
                onChange={(e) => setNewSkill({ ...newSkill, level: e.target.value })}
                className="w-full bg-gray-800 border border-gray-600 text-white rounded px-3 py-2 text-sm"
              >
                <option value="beginner">初級</option>
                <option value="intermediate">中級</option>
                <option value="advanced">上級</option>
              </select>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={addSkill}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-sm"
              >
                <Plus className="w-4 h-4 mr-1" /> 追加
              </Button>
              <Button
                onClick={() => setShowForm(false)}
                variant="outline"
                className="flex-1 text-sm"
              >
                キャンセル
              </Button>
            </div>
          </div>
        ) : (
          <Button
            onClick={() => setShowForm(true)}
            className="w-full bg-blue-600 hover:bg-blue-700 mb-4"
          >
            <Plus className="w-4 h-4 mr-2" /> スキルを追加
          </Button>
        )}

        {/* Suggested Skills */}
        <div>
          <p className="text-gray-400 text-xs mb-2">よく使われるスキル：</p>
          <div className="flex flex-wrap gap-2">
            {SKILL_SUGGESTIONS.map((skill) => (
              <button
                key={skill.name}
                onClick={() => addSuggestedSkill(skill)}
                disabled={currentSkills.find(s => s.name === skill.name)}
                className={`px-3 py-1.5 rounded text-xs transition-all ${
                  currentSkills.find(s => s.name === skill.name)
                    ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                + {skill.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}