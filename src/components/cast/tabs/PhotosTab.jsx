import React from 'react';
import { motion } from 'framer-motion';
import PhotoGallery from '../PhotoGallery';
import BehindTheScenesGallery from '../BehindTheScenesGallery';
import VideoIntroduction from '../VideoIntroduction';

export default function PhotosTab({ cast }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="space-y-8"
    >
      {/* Video Introduction */}
      {cast.video_url && (
        <VideoIntroduction videoUrl={cast.video_url} castName={cast.name} />
      )}

      {/* Photo Gallery */}
      {cast.gallery_photos && cast.gallery_photos.length > 0 && (
        <div className="bg-gradient-to-br from-white to-pink-50 rounded-3xl p-6 md:p-10 border border-pink-100 shadow-lg">
          <div className="flex items-center gap-2 mb-6">
            <span className="text-2xl">📸</span>
            <h2 className="text-2xl font-bold text-gray-800">フォトギャラリー</h2>
          </div>
          <PhotoGallery photos={cast.gallery_photos} />
        </div>
      )}

      {/* Behind the Scenes */}
      {cast.behind_the_scenes_media && cast.behind_the_scenes_media.length > 0 && (
        <BehindTheScenesGallery 
          media={cast.behind_the_scenes_media} 
          castName={cast.name} 
        />
      )}
    </motion.div>
  );
}