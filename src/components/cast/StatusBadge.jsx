import React from 'react';
import { motion } from 'framer-motion';
import { Radio } from 'lucide-react';

const STATUS_CONFIG = {
  'Available': {
    label: '出勤中',
    icon: '🟢',
    color: 'from-green-400 to-green-500',
    bgColor: 'bg-green-50',
    textColor: 'text-green-700',
    borderColor: 'border-green-200',
    pulse: true,
  },
  'Busy': {
    label: '対応中',
    icon: '🟡',
    color: 'from-yellow-400 to-yellow-500',
    bgColor: 'bg-yellow-50',
    textColor: 'text-yellow-700',
    borderColor: 'border-yellow-200',
    pulse: false,
  },
  'On Break': {
    label: 'お休み中',
    icon: '🔴',
    color: 'from-red-400 to-red-500',
    bgColor: 'bg-red-50',
    textColor: 'text-red-700',
    borderColor: 'border-red-200',
    pulse: false,
  },
};

export default function StatusBadge({ status = 'Available', size = 'md', showLabel = true }) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG['Available'];

  const sizeClasses = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1.5 text-sm',
    lg: 'px-4 py-2 text-base',
  };

  const iconSizes = {
    sm: 'w-3 h-3',
    md: 'w-4 h-4',
    lg: 'w-5 h-5',
  };

  return (
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className={`inline-flex items-center gap-2 rounded-full border font-semibold ${sizeClasses[size]} ${config.bgColor} ${config.textColor} ${config.borderColor} ${
        config.pulse ? 'relative' : ''
      }`}
    >
      {config.pulse && (
        <motion.div
          className="absolute inset-0 rounded-full bg-gradient-to-r from-green-400 to-green-500 opacity-20"
          animate={{ scale: [1, 1.1], opacity: [0.3, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      )}
      <span className="relative">{config.icon}</span>
      {showLabel && <span className="relative">{config.label}</span>}
    </motion.div>
  );
}