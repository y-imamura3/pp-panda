import React from 'react';

export default function BustDisplay({ bust, bustTexture }) {
  if (!bust) return null;

  return (
    <div className="flex flex-col gap-1 md:gap-2 flex-shrink-0">
      {/* 肉球デザインのカップ表示 */}
      <div className="relative w-20 h-20 md:w-28 md:h-28">
        <svg viewBox="0 0 120 140" className="w-full h-full drop-shadow-lg">
          {/* 中央の大きい肉球 */}
          <defs>
            <radialGradient id="mainPaw" cx="35%" cy="35%">
              <stop offset="0%" stopColor="#f896d3" />
              <stop offset="100%" stopColor="#ec4899" />
            </radialGradient>
            <radialGradient id="subPaw" cx="35%" cy="35%">
              <stop offset="0%" stopColor="#fbcfe8" />
              <stop offset="100%" stopColor="#f472b6" />
            </radialGradient>
          </defs>
          
          {/* 中央の大きい肉球 */}
          <circle cx="60" cy="80" r="38" fill="url(#mainPaw)" opacity="0.95" />
          <circle cx="60" cy="80" r="35" fill="url(#mainPaw)" />
          
          {/* 光沢エフェクト */}
          <ellipse cx="48" cy="65" rx="12" ry="14" fill="white" opacity="0.4" />
          
          {/* テキスト背景（白い楕円） */}
          <ellipse cx="60" cy="82" rx="18" ry="15" fill="white" opacity="0.9" />
          
          {/* 上左の肉球 */}
          <circle cx="30" cy="28" r="16" fill="url(#subPaw)" />
          <circle cx="30" cy="28" r="14" fill="url(#subPaw)" />
          <ellipse cx="26" cy="23" rx="5" ry="6" fill="white" opacity="0.3" />
          
          {/* 上右の肉球 */}
          <circle cx="90" cy="28" r="16" fill="url(#subPaw)" />
          <circle cx="90" cy="28" r="14" fill="url(#subPaw)" />
          <ellipse cx="86" cy="23" rx="5" ry="6" fill="white" opacity="0.3" />
          
          {/* 下左の肉球 */}
          <circle cx="25" cy="115" r="14" fill="url(#subPaw)" />
          <circle cx="25" cy="115" r="12" fill="url(#subPaw)" />
          <ellipse cx="21" cy="111" rx="4" ry="5" fill="white" opacity="0.3" />
          
          {/* 下右の肉球 */}
          <circle cx="95" cy="115" r="14" fill="url(#subPaw)" />
          <circle cx="95" cy="115" r="12" fill="url(#subPaw)" />
          <ellipse cx="91" cy="111" rx="4" ry="5" fill="white" opacity="0.3" />
        </svg>
        
        {/* テキスト */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-white font-bold text-xs md:text-sm text-center leading-tight drop-shadow-md">
            {bust}
          </span>
        </div>
      </div>

      {/* バスト質感表示 */}
      {bustTexture && (
        <div className="text-center">
          <p className="text-white/90 text-[10px] md:text-xs bg-black/20 px-2 md:px-3 py-1 md:py-1.5 rounded-full inline-block">
            {bustTexture}
          </p>
        </div>
      )}
    </div>
  );
}