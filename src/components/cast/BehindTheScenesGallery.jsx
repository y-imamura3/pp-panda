import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Play, ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function BehindTheScenesGallery({ media = [], castName }) {
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);

  if (!media || media.length === 0) return null;

  const handleClose = () => {
    setSelectedIndex(null);
    setIsPlaying(false);
  };

  const handlePrev = () => {
    setSelectedIndex((prev) => (prev > 0 ? prev - 1 : media.length - 1));
    setIsPlaying(false);
  };

  const handleNext = () => {
    setSelectedIndex((prev) => (prev < media.length - 1 ? prev + 1 : 0));
    setIsPlaying(false);
  };

  const selectedMedia = selectedIndex !== null ? media[selectedIndex] : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="mb-12"
    >
      <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-3xl p-8 border border-purple-100">
        <div className="flex items-center gap-2 mb-6">
          <span className="text-2xl">🎬</span>
          <h2 className="text-2xl font-bold text-gray-800">舞台裏</h2>
        </div>
        <p className="text-gray-600 mb-6">{castName}の日常や素顔をのぞいてみよう</p>

        {/* Gallery Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {media.map((item, idx) => (
            <motion.button
              key={idx}
              onClick={() => setSelectedIndex(idx)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="relative aspect-square rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-shadow group"
            >
              {item.type === 'video' ? (
                <>
                  <img
                    src={item.thumbnail_url || item.url}
                    alt={item.caption || `舞台裏 ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                    <div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center">
                      <Play className="w-6 h-6 text-pink-500 ml-1" />
                    </div>
                  </div>
                </>
              ) : (
                <img
                  src={item.url}
                  alt={item.caption || `舞台裏 ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
              )}
              {item.date && (
                <div className="absolute bottom-2 right-2 bg-black/60 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {new Date(item.date).toLocaleDateString('ja-JP', { month: 'short', day: 'numeric' })}
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            </motion.button>
          ))}
        </div>
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {selectedIndex !== null && selectedMedia && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
            onClick={handleClose}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="relative max-w-5xl w-full max-h-[90vh]"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close Button */}
              <button
                onClick={handleClose}
                className="absolute -top-12 right-0 text-white hover:text-pink-400 transition-colors"
              >
                <X className="w-8 h-8" />
              </button>

              {/* Media Content */}
              <div className="bg-black rounded-2xl overflow-hidden">
                {selectedMedia.type === 'video' ? (
                  <video
                    src={selectedMedia.url}
                    controls
                    autoPlay={isPlaying}
                    className="w-full max-h-[70vh] object-contain"
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                  />
                ) : (
                  <img
                    src={selectedMedia.url}
                    alt={selectedMedia.caption || '舞台裏'}
                    className="w-full max-h-[70vh] object-contain"
                  />
                )}
              </div>

              {/* Caption */}
              {selectedMedia.caption && (
                <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 mt-4">
                  <p className="text-white text-center">{selectedMedia.caption}</p>
                  {selectedMedia.date && (
                    <p className="text-white/60 text-sm text-center mt-2">
                      {new Date(selectedMedia.date).toLocaleDateString('ja-JP', { year: 'numeric', month: 'long', day: 'numeric' })}
                    </p>
                  )}
                </div>
              )}

              {/* Navigation */}
              <div className="absolute top-1/2 -translate-y-1/2 left-4">
                <Button
                  onClick={handlePrev}
                  variant="ghost"
                  size="icon"
                  className="bg-white/10 backdrop-blur-md text-white hover:bg-white/20 h-12 w-12 rounded-full"
                >
                  <ChevronLeft className="w-6 h-6" />
                </Button>
              </div>
              <div className="absolute top-1/2 -translate-y-1/2 right-4">
                <Button
                  onClick={handleNext}
                  variant="ghost"
                  size="icon"
                  className="bg-white/10 backdrop-blur-md text-white hover:bg-white/20 h-12 w-12 rounded-full"
                >
                  <ChevronRight className="w-6 h-6" />
                </Button>
              </div>

              {/* Counter */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-white/10 backdrop-blur-md text-white px-4 py-2 rounded-full text-sm">
                {selectedIndex + 1} / {media.length}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}