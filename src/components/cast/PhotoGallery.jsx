import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

export default function PhotoGallery({ photos }) {
  const [selectedIndex, setSelectedIndex] = useState(null);

  if (!photos || photos.length === 0) {
    return null;
  }

  const handlePrev = () => {
    setSelectedIndex((prev) => (prev === 0 ? photos.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setSelectedIndex((prev) => (prev === photos.length - 1 ? 0 : prev + 1));
  };

  return (
    <>
      {/* Thumbnail Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 md:gap-4">
        {photos.map((photo, idx) => (
          <motion.button
            key={idx}
            onClick={() => setSelectedIndex(idx)}
            className="relative aspect-square rounded-xl overflow-hidden bg-gray-200 hover:opacity-80 transition-opacity group"
            whileHover={{ scale: 1.02 }}
          >
            <img
              src={photo.url}
              alt={photo.caption || `Gallery photo ${idx + 1}`}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-2">
              <span className="text-white text-xs">{idx + 1}/{photos.length}</span>
            </div>
          </motion.button>
        ))}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {selectedIndex !== null && (
          <motion.div
            className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedIndex(null)}
          >
            <motion.div
              className="relative w-full max-w-4xl"
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close Button */}
              <button
                onClick={() => setSelectedIndex(null)}
                className="absolute -top-12 right-0 text-white hover:text-pink-400 transition-colors"
              >
                <X className="w-8 h-8" />
              </button>

              {/* Main Image */}
              <div className="bg-black rounded-lg overflow-hidden">
                <img
                  src={photos[selectedIndex].url}
                  alt={photos[selectedIndex].caption || `Photo ${selectedIndex + 1}`}
                  className="w-full h-auto max-h-[70vh] object-contain"
                />
              </div>

              {/* Caption */}
              {photos[selectedIndex].caption && (
                <p className="text-white text-center mt-4 text-sm">
                  {photos[selectedIndex].caption}
                </p>
              )}

              {/* Navigation */}
              <div className="flex items-center justify-between mt-6">
                <button
                  onClick={handlePrev}
                  className="text-white hover:text-pink-400 transition-colors disabled:opacity-50"
                  aria-label="Previous photo"
                >
                  <ChevronLeft className="w-8 h-8" />
                </button>

                <span className="text-white text-sm">
                  {selectedIndex + 1} / {photos.length}
                </span>

                <button
                  onClick={handleNext}
                  className="text-white hover:text-pink-400 transition-colors disabled:opacity-50"
                  aria-label="Next photo"
                >
                  <ChevronRight className="w-8 h-8" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}