'use client';

import { useState } from 'react';
import { ReelFeed } from '@/components/reel-feed';
import { UploadModal } from '@/components/upload-modal';
import { Button } from '@/components/ui/button';

export default function Page() {
  const [uploadOpen, setUploadOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleUploadSuccess = () => {
    setRefreshKey((prev) => prev + 1);
  };

  return (
    <div className="relative h-screen w-full bg-black">
      {/* Reel Feed */}
      <ReelFeed key={refreshKey} />

      {/* Upload Button */}
      <div className="absolute top-4 right-4 z-10">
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

      {/* Branding */}
      <div className="absolute top-4 left-4 z-10">
        <h1 className="text-white text-2xl font-bold">Championbandwagon</h1>
      </div>
    </div>
  );
}
