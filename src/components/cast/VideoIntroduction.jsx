import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Play, X } from 'lucide-react';

export default function VideoIntroduction({ videoUrl, castName }) {
  const [isPlaying, setIsPlaying] = useState(false);

  if (!videoUrl) return null;

  const getEmbedUrl = (url) => {
    if (url.includes('youtube.com') || url.includes('youtu.be')) {
      const videoId = url.includes('youtu.be') 
        ? url.split('youtu.be/')[1]
        : url.split('v=')[1]?.split('&')[0];
      return `https://www.youtube.com/embed/${videoId}`;
    }
    if (url.includes('vimeo.com')) {
      const videoId = url.split('vimeo.com/')[1];
      return `https://player.vimeo.com/video/${videoId}`;
    }
    return url;
  };

  return (
    <motion.div
      className="mb-12"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
    >
      <div className="rounded-2xl overflow-hidden shadow-xl shadow-pink-200/40 bg-gray-900">
        {/* Video Container */}
        <div className="relative w-full bg-black">
          <div className="aspect-video relative">
            <iframe
              src={getEmbedUrl(videoUrl)}
              className="w-full h-full"
              allowFullScreen
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            />
          </div>
        </div>

        {/* Info Bar */}
        <div className="bg-gradient-to-r from-gray-900 to-black p-6 flex items-center gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-2xl">🎬</span>
              <h3 className="text-white font-bold text-lg">動画自己紹介</h3>
            </div>
            <p className="text-gray-400 text-sm">{castName}の魅力をもっと知ろう</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}