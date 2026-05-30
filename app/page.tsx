'use client';

import { useState } from 'react';
import { ReelFeed } from '@/components/reel-feed';
import { UploadModal } from '@/components/upload-modal';
import { MusicPlayer } from '@/components/music-player';
import { Button } from '@/components/ui/button';

export default function Page() {
  const [uploadOpen, setUploadOpen] = useState(false);
  const [musicOpen, setMusicOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleUploadSuccess = () => {
    setRefreshKey((prev) => prev + 1);
  };

  return (
    <div className="relative h-screen w-full bg-black">
      {/* Reel Feed */}
      <ReelFeed key={refreshKey} />

      {/* Top Right Buttons */}
      <div className="absolute top-4 right-4 z-10 flex gap-2">
        {/* Music Player Button */}
        <Button
          onClick={() => setMusicOpen(!musicOpen)}
          className={`${musicOpen ? 'bg-blue-600 hover:bg-blue-700' : 'bg-gray-700 hover:bg-gray-600'} text-white rounded-full p-3`}
          title="Music Player"
        >
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" />
          </svg>
        </Button>

        {/* Upload Button */}
        <Button
          onClick={() => setUploadOpen(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white rounded-full px-6 py-2"
        >
          Upload
        </Button>
      </div>

      {/* Upload Modal */}
      <UploadModal
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        onUploadSuccess={handleUploadSuccess}
      />

      {/* Music Player */}
      <MusicPlayer 
        isVisible={musicOpen} 
        onClose={() => setMusicOpen(false)} 
      />

      {/* Branding */}
      <div className="absolute top-4 left-4 z-10">
        <h1 className="text-white text-2xl font-bold">Championbandwagon</h1>
      </div>
    </div>
  );
}
