'use client';

import { useState } from 'react';
import { ReelFeed } from '@/components/reel-feed';
import { UploadModal } from '@/components/upload-modal';
import { SpeechPlayer } from '@/components/speech-player';
import { Button } from '@/components/ui/button';

export default function Page() {
  const [uploadOpen, setUploadOpen] = useState(false);
  const [speechOpen, setSpeechOpen] = useState(false);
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
        {/* Audio/Speech Button */}
        <Button
          onClick={() => setSpeechOpen(!speechOpen)}
          className={`${speechOpen ? 'bg-purple-600 hover:bg-purple-700' : 'bg-gray-700 hover:bg-gray-600'} text-white rounded-full p-3`}
          title="Audio & Speech"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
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

      {/* Speech Player */}
      <SpeechPlayer 
        isVisible={speechOpen} 
        onClose={() => setSpeechOpen(false)} 
      />

      {/* Branding */}
      <div className="absolute top-4 left-4 z-10">
        <h1 className="text-white text-2xl font-bold">Championbandwagon</h1>
      </div>
    </div>
  );
}
